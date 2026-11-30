/**
 * HR Elegant — Main Application Controller
 * Wires state, bilingual rendering, event delegation, modals, drawers & Firebase actions.
 */

import { store, can } from "./store.js";
import { t, setLang, getLang } from "./i18n.js";
import { saveRuntimeFirebaseConfig, clearRuntimeFirebaseConfig } from "./firebase-config.js";
import { renderAuthScreen, renderAppShell, getExpiringItems } from "./views.js";
import { renderDrawer, renderModal } from "./modals.js";
import { exportToCsv, generateRefNumber, printDocumentSlip } from "./utils.js";

const ui = {
  activeView: "overview",
  mobileNavOpen: false,
  authTab: "",
  authRegisterMode: false,
  authError: "",
  globalSearch: "",
  hrTab: "directory",
  hrSearch: "",
  hrDeptFilter: "all",
  corrDirFilter: "all",
  corrStatusFilter: "all",
  corrSearch: "",
  approvalsTab: "pending",
  approvalSearch: "",
  expiryFilter: "all",
  policyCatFilter: "all",
  policySearch: "",
  drawer: null, // { type: 'staff'|'review', id, collection? }
  modal: null   // { type: 'staff'|'hrdoc'|'correspondence'|'renew'|'policy', ... }
};

let lastSnap = store.getSnapshot();

/* ---------------- Toast Notification Helper ---------------- */

function showToast(message, variant = "default") {
  const root = document.getElementById("toast-root");
  if (!root) return;
  const el = document.createElement("div");
  el.className = `toast ${variant}`;
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity 200ms ease";
    setTimeout(() => el.remove(), 220);
  }, 3000);
}

/* ---------------- Render Pipeline ---------------- */

function renderAll() {
  document.documentElement.lang = getLang();
  const appRoot = document.getElementById("app-root");
  const drawerRoot = document.getElementById("drawer-root");
  const modalRoot = document.getElementById("modal-root");

  if (!lastSnap.user) {
    appRoot.innerHTML = renderAuthScreen(lastSnap, ui);
    drawerRoot.innerHTML = "";
    modalRoot.innerHTML = "";
    return;
  }

  appRoot.innerHTML = renderAppShell(lastSnap, ui);
  drawerRoot.innerHTML = renderDrawer(lastSnap, ui.drawer);
  modalRoot.innerHTML = renderModal(lastSnap, ui.modal);
}

/* ---------------- Event Delegation ---------------- */

document.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;

  // Backdrop click checks (only close when clicking directly on backdrop)
  if (action === "close-modal-backdrop") {
    if (e.target === btn) {
      ui.modal = null;
      renderAll();
    }
    return;
  }
  if (action === "close-drawer-backdrop") {
    if (e.target === btn) {
      ui.drawer = null;
      renderAll();
    }
    return;
  }

  switch (action) {
    case "set-lang":
      setLang(btn.dataset.lang);
      renderAll();
      break;

    case "auth-tab":
      ui.authTab = btn.dataset.tab;
      ui.authError = "";
      renderAll();
      break;

    case "toggle-auth-register":
      ui.authRegisterMode = !ui.authRegisterMode;
      ui.authError = "";
      renderAll();
      break;

    case "demo-login":
      store.signInDemo(btn.dataset.role);
      ui.activeView = "overview";
      showToast(`${t("role_" + btn.dataset.role)}`, "success");
      break;

    case "sign-out":
      ui.drawer = null;
      ui.modal = null;
      await store.signOut();
      break;

    case "navigate":
      ui.activeView = btn.dataset.view;
      ui.mobileNavOpen = false;
      renderAll();
      break;

    case "toggle-mobile-nav":
      ui.mobileNavOpen = !ui.mobileNavOpen;
      renderAll();
      break;

    case "close-mobile-nav":
      ui.mobileNavOpen = false;
      renderAll();
      break;

    /* Tabs */
    case "hr-tab":
      ui.hrTab = btn.dataset.tab;
      renderAll();
      break;

    case "corr-dir-tab":
      ui.corrDirFilter = btn.dataset.dir;
      renderAll();
      break;

    case "approvals-tab":
      ui.approvalsTab = btn.dataset.tab;
      renderAll();
      break;

    case "expiry-tab":
      ui.expiryFilter = btn.dataset.bucket;
      renderAll();
      break;

    case "policy-cat-tab":
      ui.policyCatFilter = btn.dataset.cat;
      renderAll();
      break;

    /* Drawers & Modals */
    case "open-staff-drawer":
      ui.drawer = { type: "staff", id: btn.dataset.id };
      renderAll();
      break;

    case "open-review-drawer":
      ui.drawer = { type: "review", collection: btn.dataset.collection, id: btn.dataset.id };
      renderAll();
      break;

    case "close-drawer":
      ui.drawer = null;
      renderAll();
      break;

    case "open-staff-modal":
      ui.modal = { type: "staff", id: btn.dataset.id || null };
      renderAll();
      break;

    case "open-hrdoc-modal":
      ui.modal = { type: "hrdoc", id: btn.dataset.id || null, staffId: btn.dataset.staffId || null };
      renderAll();
      break;

    case "open-corr-modal":
      ui.modal = { type: "correspondence", id: btn.dataset.id || null };
      renderAll();
      break;

    case "open-renew-modal":
      ui.modal = { type: "renew", collection: btn.dataset.collection, id: btn.dataset.id };
      renderAll();
      break;

    case "open-policy-modal":
      ui.modal = { type: "policy", id: btn.dataset.id || null, bump: btn.dataset.bump === "1" };
      renderAll();
      break;

    case "close-modal":
      ui.modal = null;
      renderAll();
      break;

    /* Approval Decision */
    case "decide-doc": {
      if (!can(lastSnap.user, "approveDocs")) return;
      const col = btn.dataset.collection;
      const id = btn.dataset.id;
      const decision = btn.dataset.decision;
      const existing = (lastSnap[col] || []).find((d) => d.id === id);
      if (!existing) return;
      const noteInput = document.getElementById("review-note");
      const note = noteInput ? noteInput.value.trim() : "";

      const actionLabel =
        decision === "approved"
          ? "Approved"
          : decision === "rejected"
          ? "Rejected"
          : "Requested Revision";

      await store.upsert(
        col,
        { ...existing, status: decision },
        { action: actionLabel, note }
      );
      showToast(t("toastUpdated"), "success");
      break;
    }

    /* Delete Record */
    case "delete-record": {
      if (!can(lastSnap.user, "deleteRecords")) return;
      if (!window.confirm(t("confirmDelete"))) return;
      const col = btn.dataset.collection;
      const id = btn.dataset.id;
      const existing = (lastSnap[col] || []).find((d) => d.id === id);
      await store.remove(col, id, {
        ref: existing?.refNumber || existing?.docCode || id,
        title: existing?.titleEn || existing?.nameEn || "Record"
      });
      ui.drawer = null;
      renderAll();
      showToast(t("toastDeleted"), "success");
      break;
    }

    /* Print Cover Slip */
    case "print-doc": {
      const col = btn.dataset.collection;
      const id = btn.dataset.id;
      const doc = (lastSnap[col] || []).find((d) => d.id === id);
      if (!doc) return;
      const ref = doc.refNumber || doc.docCode || doc.id;
      const trail = (lastSnap.auditLogs || []).filter((a) => a.targetId === doc.id || a.targetRef === ref);
      printDocumentSlip(doc, lastSnap.settings, trail);
      break;
    }

    /* CSV Exports */
    case "export-hr-csv": {
      const rows = (lastSnap.staff || []).map((s) => [
        s.staffId,
        s.nameEn,
        s.nameKm,
        s.position,
        t(`dept_${s.department}`),
        t(`emp_${s.employmentType}`),
        s.joinDate,
        s.contractEnd,
        t(`status_${s.status}`),
        s.email,
        s.phone
      ]);
      exportToCsv(
        "school_hr_staff_registry.csv",
        ["Staff ID", "Name (EN)", "Name (KM)", "Position", "Department", "Type", "Join Date", "Contract End", "Status", "Email", "Phone"],
        rows
      );
      showToast(t("toastExported"), "success");
      break;
    }

    case "export-corr-csv": {
      const rows = (lastSnap.correspondence || []).map((c) => [
        c.refNumber,
        t(`dir_${c.direction}`),
        c.titleEn,
        c.titleKm,
        c.counterparty,
        c.date,
        c.priority,
        t(`status_${c.status}`),
        c.fileName || ""
      ]);
      exportToCsv(
        "school_admin_correspondence.csv",
        ["Ref No.", "Type", "Subject (EN)", "Subject (KM)", "Counterparty", "Date", "Priority", "Status", "Attachment"],
        rows
      );
      showToast(t("toastExported"), "success");
      break;
    }

    case "export-expiry-csv": {
      const items = getExpiringItems(lastSnap);
      const rows = items.map((i) => [
        i.refNumber,
        i.titleEn,
        i.titleKm || "",
        i.ownerLabel,
        i.expiryDate,
        i.expiryInfo.label,
        i.version || "v1.0"
      ]);
      exportToCsv(
        "school_expiry_compliance_report.csv",
        ["Ref No.", "Document (EN)", "Document (KM)", "Owner", "Expiry Date", "Compliance Status", "Version"],
        rows
      );
      showToast(t("toastExported"), "success");
      break;
    }

    case "export-audit-csv": {
      const rows = (lastSnap.auditLogs || []).map((a) => [
        a.timestamp,
        a.actorName,
        a.actorRole,
        a.action,
        a.targetRef,
        a.targetTitle,
        a.note
      ]);
      exportToCsv(
        "school_document_audit_trail.csv",
        ["Timestamp", "User", "Role", "Action", "Ref No.", "Document", "Remarks"],
        rows
      );
      showToast(t("toastExported"), "success");
      break;
    }

    /* Settings & Firebase Actions */
    case "copy-fb-snippet": {
      const pre = document.getElementById("fb-config-snippet");
      if (pre && navigator.clipboard) {
        await navigator.clipboard.writeText(pre.textContent || "");
        showToast(t("toastCopied"), "success");
      }
      break;
    }

    case "reset-demo":
      store.resetDemoData();
      showToast(t("toastUpdated"), "success");
      break;

    case "disconnect-firebase":
      clearRuntimeFirebaseConfig();
      window.location.reload();
      break;

    case "seed-firestore":
      try {
        await store.seedSampleDataToFirestore();
        showToast(t("toastSaved"), "success");
      } catch (err) {
        showToast(err.message || "Error seeding Firestore", "error");
      }
      break;
  }
});

/* ---------------- Filter & Search Inputs ---------------- */

document.addEventListener("input", (e) => {
  const target = e.target;
  if (target.id === "global-search-input") {
    ui.globalSearch = target.value;
    renderAll();
    const reFocus = document.getElementById("global-search-input");
    if (reFocus) {
      reFocus.focus();
      reFocus.setSelectionRange(reFocus.value.length, reFocus.value.length);
    }
    return;
  }
  if (target.dataset.filter) {
    const key = target.dataset.filter;
    ui[key] = target.value;
    renderAll();
    const reFocus = document.querySelector(`[data-filter="${key}"]`);
    if (reFocus && reFocus.tagName === "INPUT") {
      reFocus.focus();
      reFocus.setSelectionRange(reFocus.value.length, reFocus.value.length);
    }
  }
});

document.addEventListener("change", async (e) => {
  const target = e.target;
  if (target.dataset.action === "change-user-role") {
    const uid = target.dataset.uid;
    if (uid && can(lastSnap.user, "manageSettings")) {
      try {
        await store.updateUserRole(uid, target.value);
        showToast(t("toastUpdated"), "success");
      } catch (err) {
        showToast(err.message || "Failed to update role", "error");
      }
    }
    return;
  }
  if (target.dataset.filter) {
    ui[target.dataset.filter] = target.value;
    renderAll();
    return;
  }
  // Auto-update Correspondence reference number prefix when direction changes on new record
  if (target.id === "corr-direction-select") {
    const form = target.closest("form");
    const refInput = document.getElementById("corr-ref-input");
    if (form && !form.dataset.id && refInput) {
      const codeMap = { incoming: "IN", outgoing: "OUT", memo: "MEM", circular: "CIR" };
      const prefix = lastSnap.settings?.prefix || "EIS";
      refInput.value = generateRefNumber(prefix, codeMap[target.value] || "ADM", lastSnap.correspondence);
    }
  }
});

/* ---------------- Form Submissions ---------------- */

document.addEventListener("submit", async (e) => {
  const form = e.target;
  if (!(form instanceof HTMLFormElement)) return;
  e.preventDefault();

  const fd = new FormData(form);

  try {
    if (form.id === "firebase-auth-form") {
      const email = String(fd.get("email") || "").trim();
      const password = String(fd.get("password") || "");
      const fullName = String(fd.get("fullName") || "").trim();
      ui.authError = "";
      if (ui.authRegisterMode) {
        await store.registerFirebase(fullName, email, password);
      } else {
        await store.signInFirebase(email, password);
      }
      return;
    }

    if (form.id === "staff-form") {
      const id = form.dataset.id || undefined;
      const record = {
        id,
        staffId: String(fd.get("staffId") || "").trim(),
        nameEn: String(fd.get("nameEn") || "").trim(),
        nameKm: String(fd.get("nameKm") || "").trim(),
        department: String(fd.get("department") || "primary"),
        employmentType: String(fd.get("employmentType") || "full_time"),
        position: String(fd.get("position") || "").trim(),
        email: String(fd.get("email") || "").trim(),
        phone: String(fd.get("phone") || "").trim(),
        nationality: String(fd.get("nationality") || "").trim(),
        joinDate: String(fd.get("joinDate") || ""),
        contractEnd: String(fd.get("contractEnd") || ""),
        status: String(fd.get("status") || "active")
      };
      await store.upsert("staff", record, {
        action: id ? "Updated Staff Profile" : "Created Staff File",
        note: `${record.nameEn} (${record.position})`
      });
      ui.modal = null;
      renderAll();
      showToast(t("toastSaved"), "success");
      return;
    }

    if (form.id === "hrdoc-form") {
      const id = form.dataset.id || undefined;
      const existing = id ? (lastSnap.hrDocuments || []).find((d) => d.id === id) : null;
      const file = fd.get("file");
      let uploaded = null;
      if (file instanceof File && file.size > 0) {
        uploaded = await store.uploadFile(file, "hr");
      }
      const submitApproval = fd.get("submitForApproval") === "on";
      const record = {
        ...(existing || {}),
        id,
        refNumber: String(fd.get("refNumber") || "").trim(),
        staffId: String(fd.get("staffId") || ""),
        category: String(fd.get("category") || "contract"),
        version: String(fd.get("version") || "v1.0").trim(),
        titleEn: String(fd.get("titleEn") || "").trim(),
        titleKm: String(fd.get("titleKm") || "").trim(),
        issueDate: String(fd.get("issueDate") || ""),
        expiryDate: String(fd.get("expiryDate") || ""),
        remarks: String(fd.get("remarks") || "").trim(),
        status: submitApproval ? "pending" : (existing?.status || "draft"),
        fileName: uploaded?.fileName || existing?.fileName || "",
        fileUrl: uploaded?.fileUrl || existing?.fileUrl || "",
        createdBy: existing?.createdBy || lastSnap.user?.name || "HR"
      };
      await store.upsert("hrDocuments", record, {
        action: submitApproval ? "Submitted HR Document" : id ? "Updated HR Document" : "Drafted HR Document",
        note: record.remarks
      });
      ui.modal = null;
      renderAll();
      showToast(t("toastSaved"), "success");
      return;
    }

    if (form.id === "corr-form") {
      const id = form.dataset.id || undefined;
      const existing = id ? (lastSnap.correspondence || []).find((c) => c.id === id) : null;
      const file = fd.get("file");
      let uploaded = null;
      if (file instanceof File && file.size > 0) {
        uploaded = await store.uploadFile(file, "correspondence");
      }
      const submitApproval = fd.get("submitForApproval") === "on";
      const record = {
        ...(existing || {}),
        id,
        direction: String(fd.get("direction") || "incoming"),
        refNumber: String(fd.get("refNumber") || "").trim(),
        priority: String(fd.get("priority") || "normal"),
        department: String(fd.get("department") || "admin"),
        counterparty: String(fd.get("counterparty") || "").trim(),
        titleEn: String(fd.get("titleEn") || "").trim(),
        titleKm: String(fd.get("titleKm") || "").trim(),
        date: String(fd.get("date") || ""),
        expiryDate: String(fd.get("expiryDate") || ""),
        remarks: String(fd.get("remarks") || "").trim(),
        version: existing?.version || "v1.0",
        status: submitApproval ? "pending" : (existing?.status || "draft"),
        fileName: uploaded?.fileName || existing?.fileName || "",
        fileUrl: uploaded?.fileUrl || existing?.fileUrl || "",
        createdBy: existing?.createdBy || lastSnap.user?.name || "Admin"
      };
      await store.upsert("correspondence", record, {
        action: submitApproval ? "Registered & Submitted" : id ? "Updated Correspondence" : "Registered Draft",
        note: `${record.counterparty}`
      });
      ui.modal = null;
      renderAll();
      showToast(t("toastSaved"), "success");
      return;
    }

    if (form.id === "renew-form") {
      const col = form.dataset.collection;
      const id = form.dataset.id;
      const existing = (lastSnap[col] || []).find((d) => d.id === id);
      if (!existing) return;
      const file = fd.get("file");
      let uploaded = null;
      if (file instanceof File && file.size > 0) {
        uploaded = await store.uploadFile(file, "renewals");
      }
      const newExpiry = String(fd.get("expiryDate") || "");
      const newVersion = String(fd.get("version") || "v2.0").trim();
      const note = String(fd.get("note") || "").trim();

      const updated = {
        ...existing,
        version: newVersion,
        ...(col === "policies" ? { nextReviewDate: newExpiry } : { expiryDate: newExpiry }),
        fileName: uploaded?.fileName || existing.fileName || "",
        fileUrl: uploaded?.fileUrl || existing.fileUrl || "",
        status: can(lastSnap.user, "approveDocs") ? "approved" : "pending"
      };

      await store.upsert(col, updated, {
        action: `Renewed (${newVersion})`,
        note: `${note ? note + " • " : ""}New expiry: ${newExpiry}`
      });

      // Keep linked staff contractEnd in sync when renewing an employment contract
      if (col === "hrDocuments" && existing.category === "contract" && existing.staffId) {
        const st = (lastSnap.staff || []).find((s) => s.id === existing.staffId);
        if (st) {
          await store.upsert("staff", { ...st, contractEnd: newExpiry });
        }
      }

      ui.modal = null;
      renderAll();
      showToast(t("toastUpdated"), "success");
      return;
    }

    if (form.id === "policy-form") {
      const id = form.dataset.id || undefined;
      const existing = id ? (lastSnap.policies || []).find((p) => p.id === id) : null;
      const file = fd.get("file");
      let uploaded = null;
      if (file instanceof File && file.size > 0) {
        uploaded = await store.uploadFile(file, "policies");
      }
      const submitApproval = fd.get("submitForApproval") === "on";
      const record = {
        ...(existing || {}),
        id,
        docCode: String(fd.get("docCode") || "").trim(),
        version: String(fd.get("version") || "v1.0").trim(),
        category: String(fd.get("category") || "hr"),
        department: String(fd.get("department") || "hr"),
        titleEn: String(fd.get("titleEn") || "").trim(),
        titleKm: String(fd.get("titleKm") || "").trim(),
        effectiveDate: String(fd.get("effectiveDate") || ""),
        nextReviewDate: String(fd.get("nextReviewDate") || ""),
        summary: String(fd.get("summary") || "").trim(),
        status: submitApproval ? "pending" : "approved",
        fileName: uploaded?.fileName || existing?.fileName || "",
        fileUrl: uploaded?.fileUrl || existing?.fileUrl || ""
      };
      await store.upsert("policies", record, {
        action: existing ? `Released ${record.version}` : `Published ${record.version}`,
        note: record.summary
      });
      ui.modal = null;
      renderAll();
      showToast(t("toastSaved"), "success");
      return;
    }

    if (form.id === "school-settings-form") {
      await store.saveSettings({
        schoolNameEn: String(fd.get("schoolNameEn") || "").trim(),
        schoolNameKm: String(fd.get("schoolNameKm") || "").trim(),
        prefix: String(fd.get("prefix") || "EIS").trim().toUpperCase(),
        academicYear: String(fd.get("academicYear") || "").trim()
      });
      showToast(t("toastSaved"), "success");
      return;
    }

    if (form.id === "firebase-config-form") {
      saveRuntimeFirebaseConfig({
        apiKey: fd.get("apiKey"),
        authDomain: fd.get("authDomain"),
        projectId: fd.get("projectId"),
        storageBucket: fd.get("storageBucket"),
        messagingSenderId: fd.get("messagingSenderId"),
        appId: fd.get("appId")
      });
      showToast("Connecting to Firebase...", "success");
      setTimeout(() => window.location.reload(), 500);
    }
  } catch (err) {
    console.error("Form action failed:", err);
    if (err.message === "FILE_TOO_LARGE") {
      showToast(t("toastFileTooLarge"), "error");
    } else if (form.id === "firebase-auth-form") {
      ui.authError = err.message || "Authentication failed";
      renderAll();
    } else {
      showToast(err.message || "Action failed", "error");
    }
  }
});

/* Close modal/drawer with Escape key */
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (ui.modal) {
      ui.modal = null;
      renderAll();
    } else if (ui.drawer) {
      ui.drawer = null;
      renderAll();
    }
  }
});

/* ---------------- Bootstrap ---------------- */

store.subscribe((snap) => {
  lastSnap = snap;
  renderAll();
});

store.init();
