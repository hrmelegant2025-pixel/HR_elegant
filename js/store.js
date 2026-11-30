/**
 * HR Elegant — Unified Data & Authentication Store
 * Seamlessly bridges Firebase v10 (Auth + Firestore + Storage) and Local Demo Mode.
 */

import { getActiveFirebaseConfig } from "./firebase-config.js";
import { createSeedData } from "./seed-data.js";
import { generateId } from "./utils.js";

const DEMO_DATA_KEY = "hr_elegant_demo_data_v1";
const DEMO_USER_KEY = "hr_elegant_demo_user_v1";

export const DEMO_USERS = {
  principal: {
    uid: "demo_principal",
    name: "Dr. Rithy Chea",
    email: "principal@elegantschool.edu.kh",
    role: "principal"
  },
  hr_manager: {
    uid: "demo_hr",
    name: "Bopha Meas",
    email: "hr@elegantschool.edu.kh",
    role: "hr_manager"
  },
  admin_officer: {
    uid: "demo_admin",
    name: "Sovannary Lim",
    email: "admin@elegantschool.edu.kh",
    role: "admin_officer"
  },
  staff: {
    uid: "demo_staff",
    name: "Sokha Chan",
    email: "sokha.chan@elegantschool.edu.kh",
    role: "staff",
    linkedStaffId: "stf_01"
  }
};

export const ROLE_PERMISSIONS = {
  principal: {
    manageStaff: true,
    manageHrDocs: true,
    manageCorrespondence: true,
    approveDocs: true,
    managePolicies: true,
    manageSettings: true,
    deleteRecords: true
  },
  hr_manager: {
    manageStaff: true,
    manageHrDocs: true,
    manageCorrespondence: true,
    approveDocs: true,
    managePolicies: true,
    manageSettings: false,
    deleteRecords: true
  },
  admin_officer: {
    manageStaff: false,
    manageHrDocs: false,
    manageCorrespondence: true,
    approveDocs: false,
    managePolicies: true,
    manageSettings: false,
    deleteRecords: false
  },
  staff: {
    manageStaff: false,
    manageHrDocs: false,
    manageCorrespondence: false,
    approveDocs: false,
    managePolicies: false,
    manageSettings: false,
    deleteRecords: false
  }
};

export function can(user, perm) {
  if (!user || !user.role) return false;
  return Boolean(ROLE_PERMISSIONS[user.role]?.[perm]);
}

class DocumentControlStore {
  constructor() {
    this.mode = "demo"; // 'demo' | 'firebase'
    this.firebaseReady = false;
    this.firebaseConfigSource = "none";
    this.projectId = "";
    this.user = null;
    this.state = { ...createSeedData(), users: [] };
    this.listeners = new Set();

    // Firebase SDK handles (loaded lazily only when configured)
    this.fb = null;
    this._pendingDisplayName = "";
    this.unsubscribes = [];
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    for (const fn of this.listeners) {
      try {
        fn(this.getSnapshot());
      } catch (err) {
        console.error("Store listener error:", err);
      }
    }
  }

  getSnapshot() {
    return {
      mode: this.mode,
      firebaseReady: this.firebaseReady,
      projectId: this.projectId,
      firebaseConfigSource: this.firebaseConfigSource,
      user: this.user,
      ...this.state
    };
  }

  async init() {
    const { config, source } = getActiveFirebaseConfig();
    this.firebaseConfigSource = source;

    if (config) {
      try {
        this.projectId = config.projectId;
        await this._initFirebase(config);
        this.firebaseReady = true;
        this.mode = "firebase";
        this.emit();
        return;
      } catch (err) {
        console.error("Firebase initialization failed, falling back to Demo Mode:", err);
      }
    }

    this._initDemo(true);
    this.emit();
  }

  _initDemo(restoreSavedUser = false) {
    this.mode = "demo";
    try {
      const raw = localStorage.getItem(DEMO_DATA_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.staff)) {
          this.state = { ...createSeedData(), ...parsed, users: [] };
        }
      } else {
        this.state = { ...createSeedData(), users: [] };
        this._persistDemo();
      }
      if (restoreSavedUser) {
        const savedUser = localStorage.getItem(DEMO_USER_KEY);
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          if (parsedUser && parsedUser.role) {
            this.user = parsedUser;
          }
        }
      }
    } catch {
      this.state = { ...createSeedData(), users: [] };
    }
  }

  _persistDemo() {
    try {
      localStorage.setItem(DEMO_DATA_KEY, JSON.stringify(this.state));
    } catch (err) {
      console.warn("LocalStorage quota warning:", err);
    }
  }

  async _initFirebase(config) {
    const VERSION = "10.14.1";
    const [appMod, authMod, fsMod, storageMod] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${VERSION}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${VERSION}/firebase-auth.js`),
      import(`https://www.gstatic.com/firebasejs/${VERSION}/firebase-firestore.js`),
      import(`https://www.gstatic.com/firebasejs/${VERSION}/firebase-storage.js`)
    ]);

    const existingApps = appMod.getApps();
    const app = existingApps.length ? existingApps[0] : appMod.initializeApp(config);
    const auth = authMod.getAuth(app);
    const db = fsMod.getFirestore(app);
    const storage = storageMod.getStorage(app);

    this.fb = { auth, db, storage, authMod, fsMod, storageMod };

    await new Promise((resolve) => {
      let resolved = false;
      authMod.onAuthStateChanged(auth, async (fbUser) => {
        this._clearRealtimeListeners();
        if (fbUser) {
          this.mode = "firebase";
          this.user = await this._resolveFirebaseUserProfile(fbUser);
          this._attachFirestoreListeners();
        } else if (this.mode === "firebase") {
          this.user = null;
        }
        this.emit();
        if (!resolved) {
          resolved = true;
          resolve();
        }
      });
    });
  }

  async _resolveFirebaseUserProfile(fbUser) {
    const { db, fsMod } = this.fb;
    const userRef = fsMod.doc(db, "users", fbUser.uid);
    const snap = await fsMod.getDoc(userRef);
    const preferredName = this._pendingDisplayName || fbUser.displayName || fbUser.email?.split("@")[0] || "School User";
    this._pendingDisplayName = "";

    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: fbUser.uid,
        email: fbUser.email || data.email || "",
        name: data.name || preferredName,
        role: data.role || "staff"
      };
    }

    // First user in a brand-new project automatically becomes Principal so setup isn't blocked
    const existingUsers = await fsMod.getDocs(fsMod.query(fsMod.collection(db, "users"), fsMod.limit(1)));
    const assignedRole = existingUsers.empty ? "principal" : "staff";
    const profile = {
      uid: fbUser.uid,
      email: fbUser.email || "",
      name: preferredName,
      role: assignedRole,
      createdAt: new Date().toISOString()
    };
    await fsMod.setDoc(userRef, profile);
    return profile;
  }

  _clearRealtimeListeners() {
    for (const unsub of this.unsubscribes) {
      try {
        unsub();
      } catch {
        // Ignore cleanup errors
      }
    }
    this.unsubscribes = [];
  }

  _attachFirestoreListeners() {
    const { db, fsMod } = this.fb;
    const collections = ["staff", "hrDocuments", "correspondence", "policies", "auditLogs", "users"];

    for (const colName of collections) {
      const q = colName === "auditLogs"
        ? fsMod.query(fsMod.collection(db, colName), fsMod.orderBy("timestamp", "desc"), fsMod.limit(150))
        : fsMod.collection(db, colName);

      const unsub = fsMod.onSnapshot(
        q,
        (snapshot) => {
          this.state[colName] = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          // Keep current user's role synchronized if Principal updates it
          if (colName === "users" && this.user) {
            const selfProfile = this.state.users.find((u) => u.uid === this.user.uid || u.id === this.user.uid);
            if (selfProfile && selfProfile.role !== this.user.role) {
              this.user = { ...this.user, role: selfProfile.role, name: selfProfile.name || this.user.name };
            }
          }
          this.emit();
        },
        (err) => {
          console.error(`Firestore listener error on ${colName}:`, err);
        }
      );
      this.unsubscribes.push(unsub);
    }

    const settingsUnsub = fsMod.onSnapshot(
      fsMod.doc(db, "meta", "schoolSettings"),
      (snap) => {
        if (snap.exists()) {
          this.state.settings = { ...this.state.settings, ...snap.data() };
          this.emit();
        }
      },
      (err) => console.error("Settings snapshot error:", err)
    );
    this.unsubscribes.push(settingsUnsub);
  }

  /* ---------------- Auth Actions ---------------- */

  signInDemo(roleKey = "principal") {
    this._clearRealtimeListeners();
    this._initDemo(false);
    const demoUser = DEMO_USERS[roleKey] || DEMO_USERS.principal;
    this.user = { ...demoUser };
    try {
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(this.user));
    } catch {
      // Ignore storage error
    }
    this.emit();
  }

  async signInFirebase(email, password) {
    if (!this.firebaseReady || !this.fb) {
      throw new Error("Firebase is not connected.");
    }
    this.mode = "firebase";
    const { auth, authMod } = this.fb;
    await authMod.signInWithEmailAndPassword(auth, email, password);
  }

  async registerFirebase(fullName, email, password) {
    if (!this.firebaseReady || !this.fb) {
      throw new Error("Firebase is not connected.");
    }
    this.mode = "firebase";
    this._pendingDisplayName = fullName || "";
    const { auth, authMod } = this.fb;
    const cred = await authMod.createUserWithEmailAndPassword(auth, email, password);
    if (fullName) {
      await authMod.updateProfile(cred.user, { displayName: fullName });
    }
  }

  async updateUserRole(uid, role) {
    if (this.mode !== "firebase" || !this.fb) return;
    const { db, fsMod } = this.fb;
    await fsMod.setDoc(fsMod.doc(db, "users", uid), { role }, { merge: true });
    await this.logAudit({
      targetId: uid,
      targetType: "users",
      targetRef: uid.slice(0, 8),
      targetTitle: `User Role → ${role}`,
      action: "Updated User Role",
      note: `Assigned role: ${role}`
    });
  }

  async signOut() {
    if (this.mode === "firebase" && this.fb) {
      this._clearRealtimeListeners();
      await this.fb.authMod.signOut(this.fb.auth);
    }
    this.user = null;
    if (this.firebaseReady) {
      this.mode = "firebase";
    }
    try {
      localStorage.removeItem(DEMO_USER_KEY);
    } catch {
      // Ignore
    }
    this.emit();
  }

  /* ---------------- File Upload Helper ---------------- */

  async uploadFile(file, folder = "general") {
    if (!file) return null;
    const maxBytes = 15 * 1024 * 1024;
    if (file.size > maxBytes) {
      throw new Error("FILE_TOO_LARGE");
    }

    if (this.mode === "firebase" && this.fb) {
      const { storage, storageMod } = this.fb;
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storageRef = storageMod.ref(storage, `documents/${folder}/${Date.now()}_${safeName}`);
      await storageMod.uploadBytes(storageRef, file);
      const url = await storageMod.getDownloadURL(storageRef);
      return {
        fileName: file.name,
        fileUrl: url,
        fileSize: file.size,
        fileType: file.type
      };
    }

    // Demo Mode: convert smaller files (≤ 1.5MB) to DataURL so real preview/download works locally
    let dataUrl = "";
    if (file.size <= 1.5 * 1024 * 1024) {
      dataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => resolve("");
        reader.readAsDataURL(file);
      });
    }
    return {
      fileName: file.name,
      fileUrl: dataUrl,
      fileSize: file.size,
      fileType: file.type
    };
  }

  /* ---------------- CRUD Operations ---------------- */

  async upsert(collectionName, record, auditMeta = null) {
    const id = record.id || generateId(collectionName.slice(0, 3));
    const payload = {
      ...record,
      id,
      updatedAt: new Date().toISOString()
    };

    if (this.mode === "firebase" && this.fb) {
      const { db, fsMod } = this.fb;
      await fsMod.setDoc(fsMod.doc(db, collectionName, id), payload, { merge: true });
    } else {
      const list = Array.isArray(this.state[collectionName]) ? [...this.state[collectionName]] : [];
      const idx = list.findIndex((item) => item.id === id);
      if (idx >= 0) {
        list[idx] = { ...list[idx], ...payload };
      } else {
        list.unshift(payload);
      }
      this.state[collectionName] = list;
      this._persistDemo();
      this.emit();
    }

    if (auditMeta) {
      await this.logAudit({
        targetId: id,
        targetType: collectionName,
        targetRef: payload.refNumber || payload.docCode || payload.staffId || id,
        targetTitle: payload.titleEn || payload.nameEn || payload.titleKm || "Record",
        action: auditMeta.action,
        note: auditMeta.note || ""
      });
    }

    return payload;
  }

  async remove(collectionName, id, auditMeta = null) {
    if (this.mode === "firebase" && this.fb) {
      const { db, fsMod } = this.fb;
      await fsMod.deleteDoc(fsMod.doc(db, collectionName, id));
    } else {
      this.state[collectionName] = (this.state[collectionName] || []).filter((item) => item.id !== id);
      this._persistDemo();
      this.emit();
    }

    if (auditMeta) {
      await this.logAudit({
        targetId: id,
        targetType: collectionName,
        targetRef: auditMeta.ref || id,
        targetTitle: auditMeta.title || "Deleted Record",
        action: "Deleted",
        note: auditMeta.note || ""
      });
    }
  }

  async logAudit(entry) {
    const id = generateId("aud");
    const logItem = {
      id,
      targetId: entry.targetId || "",
      targetType: entry.targetType || "system",
      targetRef: entry.targetRef || "SYS",
      targetTitle: entry.targetTitle || "",
      action: entry.action || "Updated",
      actorName: this.user ? `${this.user.name}` : "System",
      actorRole: this.user?.role || "system",
      note: entry.note || "",
      timestamp: new Date().toISOString()
    };

    if (this.mode === "firebase" && this.fb) {
      const { db, fsMod } = this.fb;
      await fsMod.setDoc(fsMod.doc(db, "auditLogs", id), logItem);
    } else {
      this.state.auditLogs = [logItem, ...(this.state.auditLogs || [])].slice(0, 200);
      this._persistDemo();
      this.emit();
    }
  }

  async saveSettings(newSettings) {
    const merged = { ...this.state.settings, ...newSettings };
    if (this.mode === "firebase" && this.fb) {
      const { db, fsMod } = this.fb;
      await fsMod.setDoc(fsMod.doc(db, "meta", "schoolSettings"), merged, { merge: true });
    } else {
      this.state.settings = merged;
      this._persistDemo();
      this.emit();
    }
    await this.logAudit({
      targetId: "schoolSettings",
      targetType: "settings",
      targetRef: merged.prefix || "SYS",
      targetTitle: merged.schoolNameEn || "School Profile",
      action: "Updated School Settings",
      note: `Prefix: ${merged.prefix}, Academic Year: ${merged.academicYear}`
    });
  }

  async seedSampleDataToFirestore() {
    if (this.mode !== "firebase" || !this.fb) {
      throw new Error("Only available when connected to Firebase.");
    }
    const { db, fsMod } = this.fb;
    const seed = createSeedData();
    const batch = fsMod.writeBatch(db);

    batch.set(fsMod.doc(db, "meta", "schoolSettings"), seed.settings);
    for (const col of ["staff", "hrDocuments", "correspondence", "policies", "auditLogs"]) {
      for (const item of seed[col]) {
        batch.set(fsMod.doc(db, col, item.id), item);
      }
    }
    await batch.commit();
  }

  resetDemoData() {
    this.state = createSeedData();
    this._persistDemo();
    this.emit();
  }
}

export const store = new DocumentControlStore();
