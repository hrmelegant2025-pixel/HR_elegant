# HR Elegant — Private School Admin & HR Document Control System
**ប្រព័ន្ធគ្រប់គ្រងឯកសាររដ្ឋបាល និងធនធានមនុស្ស សម្រាប់សាលាឯកជន (English & ខ្មែរ)**

A bilingual (English + Khmer) web-based Admin & HR Document Control System built specifically for private schools. Hosted free on **GitHub Pages** and powered by **Firebase** (Authentication, Cloud Firestore, and Firebase Storage), with a built-in **Demo Mode** so your school team can test every module immediately without configuration.

---

## Core Modules Included

1. **HR Staff Files & Contracts (`HR Staff Files`)**
   - Bilingual staff directory (English & Khmer names), department & employment type filters (Full-Time, Part-Time, Foreign Teacher/Expat, Fixed-Term).
   - Interactive **Staff Dossier Drawer** attaching Employment Contracts, Teaching Licenses, National IDs/Passports, Work Permits/Visas, Medical & Background Checks.
   - UTF-8 BOM CSV export (opens cleanly in Microsoft Excel without breaking Khmer Unicode).
2. **Admin Correspondence Registry (`Admin Correspondence`)**
   - Incoming letters, outgoing letters, MoEYS circulars, and internal memos.
   - Automatic sequential Reference Numbers (`EIS-IN-2026-001`, `EIS-OUT-2026-001`, `EIS-MEM-2026-001`).
   - Priority tagging (`Normal`, `Urgent`, `Confidential`) and **Printable Official Routing / Cover Slips**.
3. **Approval Workflow & Audit Trail (`Approvals & Audit`)**
   - Document lifecycle: `Draft → Pending Approval → Approved / Revision Requested / Rejected`.
   - Slide-over Review Drawer with approval comments and an immutable chronological **Audit Trail**.
4. **Expiry & Renewal Alerts (`Expiry Alerts`)**
   - Tracks expiring contracts, teaching licenses, foreign teacher work permits/visas, and campus safety certificates.
   - Automatic categorization: **Expired**, **≤ 30 Days**, **31–90 Days**, **Valid**.
   - One-click **Renew / Update** modal that bumps document version (`v1.0 → v1.1`), updates expiry dates, syncs staff contract end dates, and logs the renewal.
5. **Policies, SOPs & Templates Library (`Policies & Templates`)**
   - School handbooks, Child Safeguarding policies, Admin SOPs, and standard forms with version control and review dates.
6. **Role-Based Access Control (RBAC)**
   - **Principal / Director**: Full access, final approvals, school settings, user roles.
   - **HR Manager**: Full HR staff dossiers, contracts, policies, expiry renewals, approvals.
   - **Admin Officer**: Correspondence registry, policies, submit documents for approval.
   - **Teacher / Staff**: Read-only access to approved school policies, templates, and own staff file.

---

## Step 1: Publish Online with GitHub Pages (Free)

1. Open your repository on GitHub: `https://github.com/hrmelegant2025-pixel/HR_elegant`
2. Go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The included [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) workflow will automatically publish your site at:
   `https://hrmelegant2025-pixel.github.io/HR_elegant/`

---

## Step 2: Connect Your Live Firebase Backend

The app works immediately in **Demo Mode** (saved locally in the browser). To enable live online multi-user sync and cloud PDF storage across your entire school:

1. Go to [Firebase Console](https://console.firebase.google.com) and click **Create a project**.
2. Enable three Firebase services:
   - **Authentication** → Sign-in method → Enable **Email/Password**.
   - **Cloud Firestore** → Create database (choose a region near Southeast Asia, e.g., `asia-southeast1`).
   - **Storage** → Get started (for uploading PDF/DOCX/image scans).
3. Copy the security rules from this repo into Firebase Console:
   - Paste [`firebase/firestore.rules`](firebase/firestore.rules) into **Firestore → Rules → Publish**.
   - Paste [`firebase/storage.rules`](firebase/storage.rules) into **Storage → Rules → Publish**.
4. In Firebase **Project Settings → Your apps → Add Web App (`</>`)**, copy your `firebaseConfig` values.
5. Connect using either option:
   - **Option A (Permanent for all school staff)**: Paste your values into [`js/firebase-config.js`](js/firebase-config.js) and commit/push to GitHub.
   - **Option B (Quick browser test)**: Open the web app → **Settings & Firebase** → paste your keys → click **Save & Connect Firebase**.
6. Register the first user account (the first user automatically receives the **Principal / Director** role).
7. Optional: Click **Seed Sample School Data to Firestore** in **Settings** to populate starter records.

---

## ការណែនាំសង្ខេបជាភាសាខ្មែរ (Khmer Quick Start)

1. **បើកដំណើរការលើ GitHub Pages**: ចូលទៅកាន់ GitHub Repository → **Settings → Pages** → ជ្រើសរើស **GitHub Actions** ជាប្រភព (Source)។ ប្រព័ន្ធនឹងបើកដំណើរការតាមអនឡាញដោយស្វ័យប្រវត្តិ។
2. **សាកល្បងប្រើភ្លាមៗ (Demo Mode)**: បើកគេហទំព័រ រួចជ្រើសរើសតួនាទីណាមួយ (នាយកសាលា / ប្រធាន HR / មន្ត្រីរដ្ឋបាល / គ្រូបង្រៀន) ហើយអាចប្តូរភាសា **EN / ខ្មែរ** នៅផ្នែកខាងលើស្តាំ។
3. **ភ្ជាប់ Firebase ផ្ទាល់**: បង្កើតគម្រោងនៅ Firebase Console បើក **Authentication (Email/Password)**, **Firestore**, និង **Storage** រួចបញ្ចូលកូដ Security Rules ពីថត `firebase/` និងបំពេញ `firebaseConfig` ក្នុងឯកសារ `js/firebase-config.js`។

---

## Local Development

Run any static HTTP server from the repository root:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.
