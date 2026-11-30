/**
 * HR Elegant — View Renderers (Auth + All 6 Document Control Modules)
 */

import { t, bi, getLang } from "./i18n.js";
import { can, DEMO_USERS } from "./store.js";
import { getActiveFirebaseConfig } from "./firebase-config.js";
import {
  escapeHtml,
  formatDate,
  formatDateTime,
  getExpiryInfo,
  statusBadgeClass,
  priorityBadgeClass,
  getInitials
} from "./utils.js";

/* ---------------- Inline Crisp SVG Icons ---------------- */
const ICONS = {
  overview: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>`,
  hr: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  correspondence: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`,
  approvals: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
  expiry: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`,
  policies: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`
};

/* ---------------- Helpers for Aggregated Documents ---------------- */

export function getAllWorkflowDocs(snap) {
  const staffMap = new Map((snap.staff || []).map((s) => [s.id, s]));
  const hrList = (snap.hrDocuments || []).map((d) => {
    const st = staffMap.get(d.staffId);
    return {
      ...d,
      sourceCollection: "hrDocuments",
      moduleLabel: t("navHR"),
      ownerLabel: st ? `${bi(st, "name")} (${st.staffId})` : t("navHR"),
      date: d.issueDate
    };
  });
  const corrList = (snap.correspondence || []).map((c) => ({
    ...c,
    sourceCollection: "correspondence",
    moduleLabel: t(`dir_${c.direction}`),
    ownerLabel: c.counterparty || t(`dept_${c.department}`)
  }));
  const polList = (snap.policies || []).map((p) => ({
    ...p,
    refNumber: p.docCode,
    sourceCollection: "policies",
    moduleLabel: t(`pol_${p.category}`),
    ownerLabel: t(`dept_${p.department}`),
    date: p.effectiveDate,
    expiryDate: p.nextReviewDate
  }));
  return [...hrList, ...corrList, ...polList].sort((a, b) =>
    String(b.updatedAt || b.date || "").localeCompare(String(a.updatedAt || a.date || ""))
  );
}

export function getExpiringItems(snap) {
  const all = getAllWorkflowDocs(snap).filter((d) => Boolean(d.expiryDate));
  return all
    .map((doc) => ({ ...doc, expiryInfo: getExpiryInfo(doc.expiryDate) }))
    .sort((a, b) => (a.expiryInfo.days ?? 99999) - (b.expiryInfo.days ?? 99999));
}

function renderLangToggle() {
  const lang = getLang();
  return `
    <div class="lang-toggle" role="group" aria-label="Language switch">
      <button type="button" class="lang-btn ${lang === "en" ? "active" : ""}" data-action="set-lang" data-lang="en">EN</button>
      <button type="button" class="lang-btn ${lang === "km" ? "active" : ""}" data-action="set-lang" data-lang="km">ខ្មែរ</button>
    </div>
  `;
}

/* ==========================================================================
   1. AUTHENTICATION SCREEN
   ========================================================================== */

export function renderAuthScreen(snap, ui) {
  const authTab = ui.authTab || (snap.firebaseReady ? "firebase" : "demo");
  const isRegister = Boolean(ui.authRegisterMode);

  return `
    <div class="auth-screen">
      <section class="auth-hero">
        <div class="auth-brand">
          <img src="./assets/school-crest.svg" alt="School Crest" />
          <div>
            <div class="auth-brand-title">${escapeHtml(snap.settings?.schoolNameEn || t("appName"))}</div>
            <div class="auth-brand-sub">${escapeHtml(snap.settings?.schoolNameKm || t("appTagline"))}</div>
          </div>
        </div>

        <div class="auth-hero-copy">
          <h1>${escapeHtml(t("authHeroTitle"))}</h1>
          <p>${escapeHtml(t("authHeroDesc"))}</p>
          <ul class="auth-feature-list">
            <li><span class="auth-feature-dot">✓</span><span>${escapeHtml(t("authFeat1"))}</span></li>
            <li><span class="auth-feature-dot">✓</span><span>${escapeHtml(t("authFeat2"))}</span></li>
            <li><span class="auth-feature-dot">✓</span><span>${escapeHtml(t("authFeat3"))}</span></li>
            <li><span class="auth-feature-dot">✓</span><span>${escapeHtml(t("authFeat4"))}</span></li>
          </ul>
        </div>

        <div class="auth-hero-footer">
          <span>GitHub Pages + Firebase Ready</span>
          <span>EN / ខ្មែរ Bilingual System</span>
        </div>
      </section>

      <section class="auth-panel">
        <div class="auth-topbar">${renderLangToggle()}</div>

        <div class="auth-card">
          <h2>${escapeHtml(t("authSignInTitle"))}</h2>
          <p class="auth-card-subtitle">${escapeHtml(t("authSignInSub"))}</p>

          <div class="auth-mode-tabs">
            <button type="button" class="auth-mode-tab ${authTab === "firebase" ? "active" : ""}" data-action="auth-tab" data-tab="firebase">
              ${escapeHtml(t("tabFirebaseAuth"))}
            </button>
            <button type="button" class="auth-mode-tab ${authTab === "demo" ? "active" : ""}" data-action="auth-tab" data-tab="demo">
              ${escapeHtml(t("tabDemoMode"))}
            </button>
          </div>

          ${
            authTab === "demo"
              ? `
                <p class="form-hint" style="margin-bottom:0.85rem;">${escapeHtml(t("demoRoleHint"))}</p>
                <div class="demo-role-grid">
                  ${Object.keys(DEMO_USERS)
                    .map(
                      (roleKey) => `
                        <button type="button" class="demo-role-btn" data-action="demo-login" data-role="${roleKey}">
                          <div>
                            <strong>${escapeHtml(t(`role_${roleKey}`))} — ${escapeHtml(DEMO_USERS[roleKey].name)}</strong>
                            <span>${escapeHtml(t(`role_${roleKey}_desc`))}</span>
                          </div>
                          <span class="demo-role-arrow">→</span>
                        </button>
                      `
                    )
                    .join("")}
                </div>
              `
              : !snap.firebaseReady
              ? `
                <div class="info-banner warn">
                  <div>${escapeHtml(t("firebaseNotConnectedNote"))}</div>
                </div>
                <button type="button" class="btn btn-primary" style="width:100%;" data-action="demo-login" data-role="principal">
                  ${escapeHtml(t("openDemoAsPrincipal"))}
                </button>
              `
              : `
                <form id="firebase-auth-form" style="display:flex; flex-direction:column; gap:0.85rem;">
                  ${
                    isRegister
                      ? `
                        <div class="form-field">
                          <label for="auth-fullname">${escapeHtml(t("fullNameLabel"))}</label>
                          <input id="auth-fullname" name="fullName" type="text" required placeholder="e.g. Sokha Chan" />
                        </div>
                      `
                      : ""
                  }
                  <div class="form-field">
                    <label for="auth-email">${escapeHtml(t("emailLabel"))}</label>
                    <input id="auth-email" name="email" type="email" required placeholder="name@school.edu.kh" />
                  </div>
                  <div class="form-field">
                    <label for="auth-password">${escapeHtml(t("passwordLabel"))}</label>
                    <input id="auth-password" name="password" type="password" required minlength="6" placeholder="••••••••" />
                  </div>
                  ${ui.authError ? `<div class="info-banner warn" style="margin:0;">${escapeHtml(ui.authError)}</div>` : ""}
                  <button type="submit" class="btn btn-primary" style="width:100%;">
                    ${escapeHtml(isRegister ? t("createAccountBtn") : t("signInBtn"))}
                  </button>
                  <button type="button" class="btn btn-ghost btn-sm" data-action="toggle-auth-register">
                    ${escapeHtml(isRegister ? t("switchToLogin") : t("switchToRegister"))}
                  </button>
                </form>
              `
          }
        </div>
      </section>
    </div>
  `;
}

/* ==========================================================================
   2. MAIN WORKSPACE SHELL
   ========================================================================== */

export function renderAppShell(snap, ui) {
  const allDocs = getAllWorkflowDocs(snap);
  const pendingCount = allDocs.filter((d) => d.status === "pending").length;
  const expiringCount = getExpiringItems(snap).filter(
    (d) => d.expiryInfo.state === "expired" || d.expiryInfo.state === "critical"
  ).length;

  const schoolTitle = getLang() === "km"
    ? (snap.settings?.schoolNameKm || snap.settings?.schoolNameEn)
    : (snap.settings?.schoolNameEn || snap.settings?.schoolNameKm);

  const viewMeta = {
    overview: { title: t("navOverview"), sub: t("overviewSub") },
    hr: { title: t("navHR"), sub: t("hrSub") },
    correspondence: { title: t("navCorrespondence"), sub: t("corrSub") },
    approvals: { title: t("navApprovals"), sub: t("approvalsSub") },
    expiry: { title: t("navExpiry"), sub: t("expirySub") },
    policies: { title: t("navPolicies"), sub: t("policiesSub") },
    settings: { title: t("navSettings"), sub: t("settingsSub") }
  }[ui.activeView] || { title: t("navOverview"), sub: t("overviewSub") };

  let pageBody = "";
  if (ui.activeView === "overview") pageBody = renderOverviewView(snap, allDocs, ui);
  else if (ui.activeView === "hr") pageBody = renderHrView(snap, ui);
  else if (ui.activeView === "correspondence") pageBody = renderCorrespondenceView(snap, ui);
  else if (ui.activeView === "approvals") pageBody = renderApprovalsView(snap, allDocs, ui);
  else if (ui.activeView === "expiry") pageBody = renderExpiryView(snap, ui);
  else if (ui.activeView === "policies") pageBody = renderPoliciesView(snap, ui);
  else if (ui.activeView === "settings") pageBody = renderSettingsView(snap);

  return `
    <div class="app-shell">
      <div class="sidebar-backdrop ${ui.mobileNavOpen ? "open" : ""}" data-action="close-mobile-nav"></div>
      <aside class="sidebar ${ui.mobileNavOpen ? "open" : ""}" aria-label="Main navigation">
        <div class="sidebar-header">
          <img src="./assets/school-crest.svg" alt="School Crest" />
          <div style="min-width:0;">
            <div class="sidebar-school-name truncate">${escapeHtml(schoolTitle)}</div>
            <div class="sidebar-school-sub truncate">${escapeHtml(snap.settings?.academicYear || "2026–2027")} • ${escapeHtml(snap.settings?.prefix || "EIS")}</div>
          </div>
        </div>

        <nav class="sidebar-nav">
          <div class="nav-section-label">${escapeHtml(t("navGroupCore"))}</div>
          <button type="button" class="nav-item ${ui.activeView === "overview" ? "active" : ""}" data-action="navigate" data-view="overview">
            ${ICONS.overview} <span>${escapeHtml(t("navOverview"))}</span>
          </button>
          <button type="button" class="nav-item ${ui.activeView === "hr" ? "active" : ""}" data-action="navigate" data-view="hr">
            ${ICONS.hr} <span>${escapeHtml(t("navHR"))}</span>
          </button>
          <button type="button" class="nav-item ${ui.activeView === "correspondence" ? "active" : ""}" data-action="navigate" data-view="correspondence">
            ${ICONS.correspondence} <span>${escapeHtml(t("navCorrespondence"))}</span>
          </button>

          <div class="nav-section-label">${escapeHtml(t("navGroupCompliance"))}</div>
          <button type="button" class="nav-item ${ui.activeView === "approvals" ? "active" : ""}" data-action="navigate" data-view="approvals">
            ${ICONS.approvals} <span>${escapeHtml(t("navApprovals"))}</span>
            ${pendingCount > 0 ? `<span class="nav-badge">${pendingCount}</span>` : ""}
          </button>
          <button type="button" class="nav-item ${ui.activeView === "expiry" ? "active" : ""}" data-action="navigate" data-view="expiry">
            ${ICONS.expiry} <span>${escapeHtml(t("navExpiry"))}</span>
            ${expiringCount > 0 ? `<span class="nav-badge danger">${expiringCount}</span>` : ""}
          </button>
          <button type="button" class="nav-item ${ui.activeView === "policies" ? "active" : ""}" data-action="navigate" data-view="policies">
            ${ICONS.policies} <span>${escapeHtml(t("navPolicies"))}</span>
          </button>

          <div class="nav-section-label">${escapeHtml(t("navGroupSystem"))}</div>
          <button type="button" class="nav-item ${ui.activeView === "settings" ? "active" : ""}" data-action="navigate" data-view="settings">
            ${ICONS.settings} <span>${escapeHtml(t("navSettings"))}</span>
          </button>
        </nav>

        <div class="sidebar-footer">
          <div class="connection-pill">
            <span class="status-dot ${snap.mode === "firebase" ? "live" : "demo"}"></span>
            <span class="truncate">${escapeHtml(snap.mode === "firebase" ? `${t("modeLive")} (${snap.projectId})` : t("modeDemo"))}</span>
          </div>
          <div class="sidebar-user">
            <div class="user-avatar">${escapeHtml(getInitials(snap.user?.name))}</div>
            <div class="sidebar-user-meta">
              <div class="sidebar-user-name truncate">${escapeHtml(snap.user?.name || "")}</div>
              <div class="sidebar-user-role truncate">${escapeHtml(t(`role_${snap.user?.role || "staff"}`))}</div>
            </div>
            <button type="button" class="btn btn-ghost btn-icon" style="color:rgba(255,255,255,0.72);" title="${escapeHtml(t("signOut"))}" data-action="sign-out">
              ${ICONS.logout}
            </button>
          </div>
        </div>
      </aside>

      <div class="main-column">
        <header class="topbar">
          <div class="topbar-left">
            <button type="button" class="mobile-menu-btn" aria-label="Open Menu" data-action="toggle-mobile-nav">
              ${ICONS.menu}
            </button>
            <div class="topbar-title-wrap">
              <h1>${escapeHtml(viewMeta.title)}</h1>
              <div class="topbar-subtitle">${escapeHtml(viewMeta.sub)}</div>
            </div>
          </div>

          <div class="topbar-actions">
            <div class="global-search">
              ${ICONS.search}
              <input id="global-search-input" type="search" value="${escapeHtml(ui.globalSearch || "")}" placeholder="${escapeHtml(t("searchPlaceholder"))}" />
            </div>
            ${renderLangToggle()}
          </div>
        </header>

        <main class="page-content">
          ${pageBody}
        </main>
      </div>
    </div>
  `;
}

/* ==========================================================================
   3. OVERVIEW VIEW
   ========================================================================== */

function renderOverviewView(snap, allDocs) {
  const pendingDocs = allDocs.filter((d) => d.status === "pending");
  const expiringUrgent = getExpiringItems(snap).filter(
    (d) => d.expiryInfo.state === "expired" || d.expiryInfo.state === "critical"
  );
  const activeStaffCount = (snap.staff || []).filter((s) => s.status !== "inactive").length;
  const recentAudit = (snap.auditLogs || []).slice(0, 6);

  return `
    <div class="quick-bar">
      <div class="quick-bar-actions">
        ${can(snap.user, "manageCorrespondence") ? `<button type="button" class="btn btn-primary" data-action="open-corr-modal">${escapeHtml(t("quickAddLetter"))}</button>` : ""}
        ${can(snap.user, "manageHrDocs") ? `<button type="button" class="btn btn-accent" data-action="open-hrdoc-modal">${escapeHtml(t("quickAddHrDoc"))}</button>` : ""}
        ${can(snap.user, "manageStaff") ? `<button type="button" class="btn btn-secondary" data-action="open-staff-modal">${escapeHtml(t("quickAddStaff"))}</button>` : ""}
        ${can(snap.user, "managePolicies") ? `<button type="button" class="btn btn-secondary" data-action="open-policy-modal">${escapeHtml(t("quickAddPolicy"))}</button>` : ""}
      </div>
    </div>

    <section class="kpi-grid">
      <button type="button" class="kpi-card" data-action="navigate" data-view="approvals">
        <div class="kpi-label"><span>${escapeHtml(t("kpiTotalDocs"))}</span></div>
        <div class="kpi-value">${allDocs.length}</div>
        <div class="kpi-meta">${escapeHtml(t("kpiTotalDocsSub"))}</div>
      </button>

      <button type="button" class="kpi-card" data-action="navigate" data-view="approvals">
        <div class="kpi-label"><span>${escapeHtml(t("kpiPendingApprovals"))}</span></div>
        <div class="kpi-value">${pendingDocs.length}</div>
        <div class="kpi-meta ${pendingDocs.length > 0 ? "warn" : ""}">${escapeHtml(t("kpiPendingApprovalsSub"))}</div>
      </button>

      <button type="button" class="kpi-card" data-action="navigate" data-view="expiry">
        <div class="kpi-label"><span>${escapeHtml(t("kpiExpiringSoon"))}</span></div>
        <div class="kpi-value">${expiringUrgent.length}</div>
        <div class="kpi-meta ${expiringUrgent.length > 0 ? "danger" : ""}">${escapeHtml(t("kpiExpiringSoonSub"))}</div>
      </button>

      <button type="button" class="kpi-card" data-action="navigate" data-view="hr">
        <div class="kpi-label"><span>${escapeHtml(t("kpiActiveStaff"))}</span></div>
        <div class="kpi-value">${activeStaffCount}</div>
        <div class="kpi-meta">${escapeHtml(t("kpiActiveStaffSub"))}</div>
      </button>
    </section>

    <section class="overview-grid">
      <div style="display:flex; flex-direction:column; gap:1.25rem;">
        <div class="surface-card">
          <div class="card-header">
            <div>
              <div class="card-title">${escapeHtml(t("queueApprovalsTitle"))}</div>
              <div class="card-subtitle">${escapeHtml(t("queueApprovalsSub"))}</div>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-action="navigate" data-view="approvals">${escapeHtml(t("viewAll"))} →</button>
          </div>
          <div class="compact-list">
            ${
              pendingDocs.length === 0
                ? `<div class="empty-state"><p>${escapeHtml(t("nothingPending"))}</p></div>`
                : pendingDocs
                    .slice(0, 5)
                    .map(
                      (doc) => `
                      <div class="compact-item">
                        <div style="min-width:0;">
                          <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.2rem;">
                            <span class="mono text-muted">${escapeHtml(doc.refNumber)}</span>
                            <span class="badge badge-info">${escapeHtml(doc.moduleLabel)}</span>
                          </div>
                          <div class="cell-primary">${escapeHtml(bi(doc, "title"))}</div>
                          <div class="cell-secondary">${escapeHtml(doc.ownerLabel)} • ${escapeHtml(formatDate(doc.date))}</div>
                        </div>
                        <button type="button" class="btn btn-secondary btn-sm" data-action="open-review-drawer" data-collection="${doc.sourceCollection}" data-id="${doc.id}">
                          ${escapeHtml(t("reviewDoc"))}
                        </button>
                      </div>
                    `
                    )
                    .join("")
            }
          </div>
        </div>

        <div class="surface-card">
          <div class="card-header">
            <div>
              <div class="card-title">${escapeHtml(t("queueExpiryTitle"))}</div>
              <div class="card-subtitle">${escapeHtml(t("queueExpirySub"))}</div>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-action="navigate" data-view="expiry">${escapeHtml(t("viewAll"))} →</button>
          </div>
          <div class="compact-list">
            ${
              expiringUrgent.length === 0
                ? `<div class="empty-state"><p>${escapeHtml(t("nothingPending"))}</p></div>`
                : expiringUrgent
                    .slice(0, 5)
                    .map(
                      (doc) => `
                      <div class="compact-item">
                        <div style="min-width:0;">
                          <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.2rem;">
                            <span class="mono text-muted">${escapeHtml(doc.refNumber)}</span>
                            <span class="badge ${doc.expiryInfo.badgeClass}">${escapeHtml(doc.expiryInfo.label)}</span>
                          </div>
                          <div class="cell-primary">${escapeHtml(bi(doc, "title"))}</div>
                          <div class="cell-secondary">${escapeHtml(doc.ownerLabel)} • ${escapeHtml(formatDate(doc.expiryDate))}</div>
                        </div>
                        ${
                          can(snap.user, "manageHrDocs") || can(snap.user, "manageCorrespondence")
                            ? `<button type="button" class="btn btn-secondary btn-sm" data-action="open-renew-modal" data-collection="${doc.sourceCollection}" data-id="${doc.id}">${escapeHtml(t("renewBtn"))}</button>`
                            : ""
                        }
                      </div>
                    `
                    )
                    .join("")
            }
          </div>
        </div>
      </div>

      <div class="surface-card">
        <div class="card-header">
          <div>
            <div class="card-title">${escapeHtml(t("recentAuditTitle"))}</div>
            <div class="card-subtitle">${escapeHtml(t("recentAuditSub"))}</div>
          </div>
        </div>
        <div class="card-body">
          ${
            recentAudit.length === 0
              ? `<div class="empty-state"><p>${escapeHtml(t("nothingPending"))}</p></div>`
              : `
                <div class="timeline">
                  ${recentAudit
                    .map(
                      (a) => `
                      <div class="timeline-item">
                        <div class="timeline-title">${escapeHtml(a.action)} — <span class="mono">${escapeHtml(a.targetRef)}</span></div>
                        <div class="timeline-meta">${escapeHtml(a.actorName)} • ${escapeHtml(formatDateTime(a.timestamp))}</div>
                        ${a.targetTitle ? `<div class="cell-secondary">${escapeHtml(a.targetTitle)}</div>` : ""}
                        ${a.note ? `<div class="timeline-note">${escapeHtml(a.note)}</div>` : ""}
                      </div>
                    `
                    )
                    .join("")}
                </div>
              `
          }
        </div>
      </div>
    </section>
  `;
}

/* ==========================================================================
   4. MODULE 1: HR STAFF FILES & CONTRACTS
   ========================================================================== */

function renderHrView(snap, ui) {
  const subTab = ui.hrTab || "directory";
  const query = (ui.globalSearch || ui.hrSearch || "").trim().toLowerCase();
  const deptFilter = ui.hrDeptFilter || "all";

  let staffList = [...(snap.staff || [])];
  if (snap.user?.role === "staff" && snap.user.linkedStaffId) {
    staffList = staffList.filter((s) => s.id === snap.user.linkedStaffId);
  }
  if (deptFilter !== "all") {
    staffList = staffList.filter((s) => s.department === deptFilter);
  }
  if (query) {
    staffList = staffList.filter((s) =>
      `${s.staffId} ${s.nameEn} ${s.nameKm} ${s.position} ${s.email}`.toLowerCase().includes(query)
    );
  }

  const staffMap = new Map((snap.staff || []).map((s) => [s.id, s]));
  let hrDocs = [...(snap.hrDocuments || [])];
  if (snap.user?.role === "staff" && snap.user.linkedStaffId) {
    hrDocs = hrDocs.filter((d) => d.staffId === snap.user.linkedStaffId);
  }
  if (query) {
    hrDocs = hrDocs.filter((d) => {
      const st = staffMap.get(d.staffId);
      return `${d.refNumber} ${d.titleEn} ${d.titleKm} ${st?.nameEn || ""} ${st?.nameKm || ""}`
        .toLowerCase()
        .includes(query);
    });
  }

  return `
    <div class="quick-bar">
      <div class="tab-strip" style="margin:0;">
        <button type="button" class="tab-btn ${subTab === "directory" ? "active" : ""}" data-action="hr-tab" data-tab="directory">
          ${escapeHtml(t("tabStaffDirectory"))} <span class="tab-count">${staffList.length}</span>
        </button>
        <button type="button" class="tab-btn ${subTab === "documents" ? "active" : ""}" data-action="hr-tab" data-tab="documents">
          ${escapeHtml(t("tabHrDocuments"))} <span class="tab-count">${hrDocs.length}</span>
        </button>
      </div>
      <div class="quick-bar-actions">
        <button type="button" class="btn btn-secondary btn-sm" data-action="export-hr-csv">${ICONS.download} ${escapeHtml(t("exportCsv"))}</button>
        ${can(snap.user, "manageHrDocs") ? `<button type="button" class="btn btn-accent btn-sm" data-action="open-hrdoc-modal">${escapeHtml(t("uploadHrDocBtn"))}</button>` : ""}
        ${can(snap.user, "manageStaff") ? `<button type="button" class="btn btn-primary btn-sm" data-action="open-staff-modal">${escapeHtml(t("addStaffBtn"))}</button>` : ""}
      </div>
    </div>

    <div class="surface-card">
      <div class="toolbar">
        <div class="toolbar-group">
          <input class="filter-input" type="search" data-filter="hrSearch" value="${escapeHtml(ui.hrSearch || "")}" placeholder="${escapeHtml(t("searchPlaceholder"))}" />
          ${
            subTab === "directory"
              ? `
                <select class="filter-select" data-filter="hrDeptFilter">
                  <option value="all">${escapeHtml(t("department"))}: ${escapeHtml(t("all"))}</option>
                  ${["primary", "secondary", "kindergarten", "admin", "hr", "finance"]
                    .map(
                      (dept) => `<option value="${dept}" ${deptFilter === dept ? "selected" : ""}>${escapeHtml(t(`dept_${dept}`))}</option>`
                    )
                    .join("")}
                </select>
              `
              : ""
          }
        </div>
      </div>

      ${
        subTab === "directory"
          ? `
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>${escapeHtml(t("staffId"))}</th>
                    <th>${escapeHtml(t("staffName"))}</th>
                    <th>${escapeHtml(t("department"))}</th>
                    <th>${escapeHtml(t("employmentType"))}</th>
                    <th>${escapeHtml(t("contractEnd"))}</th>
                    <th>${escapeHtml(t("docCount"))}</th>
                    <th>${escapeHtml(t("status"))}</th>
                    <th>${escapeHtml(t("actions"))}</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    staffList.length === 0
                      ? `<tr><td colspan="8"><div class="empty-state"><p>${escapeHtml(t("nothingPending"))}</p></div></td></tr>`
                      : staffList
                          .map((st) => {
                            const count = (snap.hrDocuments || []).filter((d) => d.staffId === st.id).length;
                            const exp = getExpiryInfo(st.contractEnd);
                            return `
                              <tr>
                                <td class="mono">${escapeHtml(st.staffId)}</td>
                                <td>
                                  <div class="cell-primary">${escapeHtml(bi(st, "name"))}</div>
                                  <div class="cell-secondary">${escapeHtml(st.position)}</div>
                                </td>
                                <td>${escapeHtml(t(`dept_${st.department}`))}</td>
                                <td>${escapeHtml(t(`emp_${st.employmentType}`))}</td>
                                <td>
                                  <div>${escapeHtml(formatDate(st.contractEnd))}</div>
                                  ${st.contractEnd ? `<span class="badge ${exp.badgeClass}" style="margin-top:3px;">${escapeHtml(exp.label)}</span>` : ""}
                                </td>
                                <td><span class="badge badge-neutral">${count}</span></td>
                                <td><span class="badge ${statusBadgeClass(st.status)}">${escapeHtml(t(`status_${st.status}`))}</span></td>
                                <td>
                                  <div class="row-actions">
                                    <button type="button" class="btn btn-secondary btn-sm" data-action="open-staff-drawer" data-id="${st.id}">
                                      ${escapeHtml(t("openDossier"))}
                                    </button>
                                    ${can(snap.user, "manageStaff") ? `<button type="button" class="btn btn-ghost btn-sm" data-action="open-staff-modal" data-id="${st.id}">${escapeHtml(t("edit"))}</button>` : ""}
                                  </div>
                                </td>
                              </tr>
                            `;
                          })
                          .join("")
                  }
                </tbody>
              </table>
            </div>
          `
          : `
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>${escapeHtml(t("refNumber"))}</th>
                    <th>${escapeHtml(t("documentName"))}</th>
                    <th>${escapeHtml(t("staffName"))}</th>
                    <th>${escapeHtml(t("hrDocCategory"))}</th>
                    <th>${escapeHtml(t("expiryDate"))}</th>
                    <th>${escapeHtml(t("status"))}</th>
                    <th>${escapeHtml(t("actions"))}</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    hrDocs.length === 0
                      ? `<tr><td colspan="7"><div class="empty-state"><p>${escapeHtml(t("nothingPending"))}</p></div></td></tr>`
                      : hrDocs
                          .map((doc) => {
                            const st = staffMap.get(doc.staffId);
                            const exp = getExpiryInfo(doc.expiryDate);
                            return `
                              <tr>
                                <td class="mono">${escapeHtml(doc.refNumber)}</td>
                                <td>
                                  <div class="cell-primary">${escapeHtml(bi(doc, "title"))}</div>
                                  <div class="cell-secondary">${escapeHtml(doc.version || "v1.0")} • ${escapeHtml(doc.fileName || t("noAttachment"))}</div>
                                </td>
                                <td>${escapeHtml(st ? bi(st, "name") : "—")}</td>
                                <td>${escapeHtml(t(`cat_${doc.category}`))}</td>
                                <td>
                                  <div>${escapeHtml(formatDate(doc.expiryDate))}</div>
                                  ${doc.expiryDate ? `<span class="badge ${exp.badgeClass}" style="margin-top:3px;">${escapeHtml(exp.label)}</span>` : ""}
                                </td>
                                <td><span class="badge ${statusBadgeClass(doc.status)}">${escapeHtml(t(`status_${doc.status}`))}</span></td>
                                <td>
                                  <div class="row-actions">
                                    <button type="button" class="btn btn-secondary btn-sm" data-action="open-review-drawer" data-collection="hrDocuments" data-id="${doc.id}">${escapeHtml(t("view"))}</button>
                                    ${can(snap.user, "manageHrDocs") ? `<button type="button" class="btn btn-ghost btn-sm" data-action="open-hrdoc-modal" data-id="${doc.id}">${escapeHtml(t("edit"))}</button>` : ""}
                                  </div>
                                </td>
                              </tr>
                            `;
                          })
                          .join("")
                  }
                </tbody>
              </table>
            </div>
          `
      }
    </div>
  `;
}

/* ==========================================================================
   5. MODULE 2: ADMIN CORRESPONDENCE REGISTRY
   ========================================================================== */

function renderCorrespondenceView(snap, ui) {
  const query = (ui.globalSearch || ui.corrSearch || "").trim().toLowerCase();
  const dirFilter = ui.corrDirFilter || "all";
  const statusFilter = ui.corrStatusFilter || "all";

  let items = [...(snap.correspondence || [])];
  if (dirFilter !== "all") items = items.filter((c) => c.direction === dirFilter);
  if (statusFilter !== "all") items = items.filter((c) => c.status === statusFilter);
  if (query) {
    items = items.filter((c) =>
      `${c.refNumber} ${c.titleEn} ${c.titleKm} ${c.counterparty}`.toLowerCase().includes(query)
    );
  }

  return `
    <div class="quick-bar">
      <div class="tab-strip" style="margin:0;">
        ${["all", "incoming", "outgoing", "memo", "circular"]
          .map(
            (dir) => `
              <button type="button" class="tab-btn ${dirFilter === dir ? "active" : ""}" data-action="corr-dir-tab" data-dir="${dir}">
                ${escapeHtml(dir === "all" ? t("all") : t(`dir_${dir}`))}
              </button>
            `
          )
          .join("")}
      </div>
      <div class="quick-bar-actions">
        <button type="button" class="btn btn-secondary btn-sm" data-action="export-corr-csv">${ICONS.download} ${escapeHtml(t("exportCsv"))}</button>
        ${can(snap.user, "manageCorrespondence") ? `<button type="button" class="btn btn-primary btn-sm" data-action="open-corr-modal">${escapeHtml(t("addCorrBtn"))}</button>` : ""}
      </div>
    </div>

    <div class="surface-card">
      <div class="toolbar">
        <div class="toolbar-group">
          <input class="filter-input" type="search" data-filter="corrSearch" value="${escapeHtml(ui.corrSearch || "")}" placeholder="${escapeHtml(t("searchPlaceholder"))}" />
          <select class="filter-select" data-filter="corrStatusFilter">
            <option value="all">${escapeHtml(t("status"))}: ${escapeHtml(t("all"))}</option>
            ${["draft", "pending", "approved", "changes_requested", "rejected", "archived"]
              .map(
                (st) => `<option value="${st}" ${statusFilter === st ? "selected" : ""}>${escapeHtml(t(`status_${st}`))}</option>`
              )
              .join("")}
          </select>
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>${escapeHtml(t("refNumber"))}</th>
              <th>${escapeHtml(t("direction"))}</th>
              <th>${escapeHtml(t("subject"))}</th>
              <th>${escapeHtml(t("counterparty"))}</th>
              <th>${escapeHtml(t("corrDate"))}</th>
              <th>${escapeHtml(t("priority"))}</th>
              <th>${escapeHtml(t("status"))}</th>
              <th>${escapeHtml(t("actions"))}</th>
            </tr>
          </thead>
          <tbody>
            ${
              items.length === 0
                ? `<tr><td colspan="8"><div class="empty-state"><p>${escapeHtml(t("nothingPending"))}</p></div></td></tr>`
                : items
                    .map(
                      (c) => `
                      <tr>
                        <td class="mono">${escapeHtml(c.refNumber)}</td>
                        <td><span class="badge badge-info">${escapeHtml(t(`dir_${c.direction}`))}</span></td>
                        <td>
                          <div class="cell-primary">${escapeHtml(bi(c, "title"))}</div>
                          <div class="cell-secondary">${escapeHtml(c.fileName || t("noAttachment"))}</div>
                        </td>
                        <td>${escapeHtml(c.counterparty)}</td>
                        <td>${escapeHtml(formatDate(c.date))}</td>
                        <td><span class="badge ${priorityBadgeClass(c.priority)}">${escapeHtml(t(`prio_${c.priority || "normal"}`))}</span></td>
                        <td><span class="badge ${statusBadgeClass(c.status)}">${escapeHtml(t(`status_${c.status}`))}</span></td>
                        <td>
                          <div class="row-actions">
                            <button type="button" class="btn btn-secondary btn-sm" data-action="open-review-drawer" data-collection="correspondence" data-id="${c.id}">${escapeHtml(t("view"))}</button>
                            <button type="button" class="btn btn-ghost btn-sm" data-action="print-doc" data-collection="correspondence" data-id="${c.id}">${escapeHtml(t("print"))}</button>
                            ${can(snap.user, "manageCorrespondence") ? `<button type="button" class="btn btn-ghost btn-sm" data-action="open-corr-modal" data-id="${c.id}">${escapeHtml(t("edit"))}</button>` : ""}
                          </div>
                        </td>
                      </tr>
                    `
                    )
                    .join("")
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ==========================================================================
   6. MODULE 3: APPROVAL WORKFLOW & AUDIT TRAIL
   ========================================================================== */

function renderApprovalsView(snap, allDocs, ui) {
  const tab = ui.approvalsTab || "pending";
  const query = (ui.globalSearch || ui.approvalSearch || "").trim().toLowerCase();

  let docs = tab === "pending" ? allDocs.filter((d) => d.status === "pending") : allDocs;
  if (query) {
    docs = docs.filter((d) =>
      `${d.refNumber} ${d.titleEn} ${d.titleKm} ${d.ownerLabel}`.toLowerCase().includes(query)
    );
  }

  let logs = [...(snap.auditLogs || [])];
  if (query) {
    logs = logs.filter((a) =>
      `${a.targetRef} ${a.targetTitle} ${a.actorName} ${a.action} ${a.note}`.toLowerCase().includes(query)
    );
  }

  return `
    <div class="quick-bar">
      <div class="tab-strip" style="margin:0;">
        <button type="button" class="tab-btn ${tab === "pending" ? "active" : ""}" data-action="approvals-tab" data-tab="pending">
          ${escapeHtml(t("tabPendingReview"))} <span class="tab-count">${allDocs.filter((d) => d.status === "pending").length}</span>
        </button>
        <button type="button" class="tab-btn ${tab === "all" ? "active" : ""}" data-action="approvals-tab" data-tab="all">
          ${escapeHtml(t("tabAllWorkflow"))} <span class="tab-count">${allDocs.length}</span>
        </button>
        <button type="button" class="tab-btn ${tab === "audit" ? "active" : ""}" data-action="approvals-tab" data-tab="audit">
          ${escapeHtml(t("tabAuditLog"))} <span class="tab-count">${(snap.auditLogs || []).length}</span>
        </button>
      </div>
      <div class="quick-bar-actions">
        <button type="button" class="btn btn-secondary btn-sm" data-action="export-audit-csv">${ICONS.download} ${escapeHtml(t("exportCsv"))}</button>
      </div>
    </div>

    ${
      !can(snap.user, "approveDocs") && tab === "pending"
        ? `<div class="info-banner">${escapeHtml(t("approvalPermissionHint"))}</div>`
        : ""
    }

    <div class="surface-card">
      <div class="toolbar">
        <input class="filter-input" type="search" data-filter="approvalSearch" value="${escapeHtml(ui.approvalSearch || "")}" placeholder="${escapeHtml(t("searchPlaceholder"))}" />
      </div>

      ${
        tab === "audit"
          ? `
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>${escapeHtml(t("auditTime"))}</th>
                    <th>${escapeHtml(t("auditActor"))}</th>
                    <th>${escapeHtml(t("auditAction"))}</th>
                    <th>${escapeHtml(t("auditTarget"))}</th>
                    <th>${escapeHtml(t("remarks"))}</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    logs.length === 0
                      ? `<tr><td colspan="5"><div class="empty-state"><p>${escapeHtml(t("nothingPending"))}</p></div></td></tr>`
                      : logs
                          .map(
                            (a) => `
                            <tr>
                              <td class="mono" style="white-space:nowrap;">${escapeHtml(formatDateTime(a.timestamp))}</td>
                              <td>
                                <div class="cell-primary">${escapeHtml(a.actorName)}</div>
                                <div class="cell-secondary">${escapeHtml(t(`role_${a.actorRole}`) || a.actorRole)}</div>
                              </td>
                              <td><span class="badge badge-info">${escapeHtml(a.action)}</span></td>
                              <td>
                                <div class="mono">${escapeHtml(a.targetRef)}</div>
                                <div class="cell-secondary">${escapeHtml(a.targetTitle)}</div>
                              </td>
                              <td>${escapeHtml(a.note || "—")}</td>
                            </tr>
                          `
                          )
                          .join("")
                  }
                </tbody>
              </table>
            </div>
          `
          : `
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>${escapeHtml(t("refNumber"))}</th>
                    <th>${escapeHtml(t("documentName"))}</th>
                    <th>${escapeHtml(t("ownerStaff"))}</th>
                    <th>${escapeHtml(t("version"))}</th>
                    <th>${escapeHtml(t("status"))}</th>
                    <th>${escapeHtml(t("actions"))}</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    docs.length === 0
                      ? `<tr><td colspan="6"><div class="empty-state"><p>${escapeHtml(t("nothingPending"))}</p></div></td></tr>`
                      : docs
                          .map(
                            (doc) => `
                            <tr>
                              <td class="mono">${escapeHtml(doc.refNumber)}</td>
                              <td>
                                <div class="cell-primary">${escapeHtml(bi(doc, "title"))}</div>
                                <div class="cell-secondary">${escapeHtml(doc.moduleLabel)} • ${escapeHtml(formatDate(doc.date))}</div>
                              </td>
                              <td>${escapeHtml(doc.ownerLabel)}</td>
                              <td class="mono">${escapeHtml(doc.version || "v1.0")}</td>
                              <td><span class="badge ${statusBadgeClass(doc.status)}">${escapeHtml(t(`status_${doc.status}`))}</span></td>
                              <td>
                                <div class="row-actions">
                                  <button type="button" class="btn btn-primary btn-sm" data-action="open-review-drawer" data-collection="${doc.sourceCollection}" data-id="${doc.id}">
                                    ${escapeHtml(t("reviewDoc"))}
                                  </button>
                                  <button type="button" class="btn btn-ghost btn-sm" data-action="print-doc" data-collection="${doc.sourceCollection}" data-id="${doc.id}">
                                    ${escapeHtml(t("print"))}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          `
                          )
                          .join("")
                  }
                </tbody>
              </table>
            </div>
          `
      }
    </div>
  `;
}

/* ==========================================================================
   7. MODULE 4: EXPIRY & RENEWAL ALERTS
   ========================================================================== */

function renderExpiryView(snap, ui) {
  const bucket = ui.expiryFilter || "all";
  const allExpiring = getExpiringItems(snap);

  const counts = {
    expired: allExpiring.filter((i) => i.expiryInfo.state === "expired").length,
    critical: allExpiring.filter((i) => i.expiryInfo.state === "critical").length,
    upcoming: allExpiring.filter((i) => i.expiryInfo.state === "upcoming").length,
    valid: allExpiring.filter((i) => i.expiryInfo.state === "valid").length
  };

  let filtered = bucket === "all" ? allExpiring : allExpiring.filter((i) => i.expiryInfo.state === bucket);
  const query = (ui.globalSearch || "").trim().toLowerCase();
  if (query) {
    filtered = filtered.filter((d) =>
      `${d.refNumber} ${d.titleEn} ${d.titleKm} ${d.ownerLabel}`.toLowerCase().includes(query)
    );
  }

  return `
    <div class="quick-bar">
      <div class="tab-strip" style="margin:0;">
        <button type="button" class="tab-btn ${bucket === "all" ? "active" : ""}" data-action="expiry-tab" data-bucket="all">
          ${escapeHtml(t("allMonitored"))} <span class="tab-count">${allExpiring.length}</span>
        </button>
        <button type="button" class="tab-btn ${bucket === "expired" ? "active" : ""}" data-action="expiry-tab" data-bucket="expired">
          ${escapeHtml(t("filterExpired"))} <span class="tab-count">${counts.expired}</span>
        </button>
        <button type="button" class="tab-btn ${bucket === "critical" ? "active" : ""}" data-action="expiry-tab" data-bucket="critical">
          ${escapeHtml(t("filterCritical"))} <span class="tab-count">${counts.critical}</span>
        </button>
        <button type="button" class="tab-btn ${bucket === "upcoming" ? "active" : ""}" data-action="expiry-tab" data-bucket="upcoming">
          ${escapeHtml(t("filterUpcoming"))} <span class="tab-count">${counts.upcoming}</span>
        </button>
        <button type="button" class="tab-btn ${bucket === "valid" ? "active" : ""}" data-action="expiry-tab" data-bucket="valid">
          ${escapeHtml(t("filterValid"))} <span class="tab-count">${counts.valid}</span>
        </button>
      </div>
      <div class="quick-bar-actions">
        <button type="button" class="btn btn-secondary btn-sm" data-action="export-expiry-csv">${ICONS.download} ${escapeHtml(t("exportCsv"))}</button>
      </div>
    </div>

    <div class="surface-card">
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>${escapeHtml(t("refNumber"))}</th>
              <th>${escapeHtml(t("documentName"))}</th>
              <th>${escapeHtml(t("ownerStaff"))}</th>
              <th>${escapeHtml(t("expiryDate"))}</th>
              <th>${escapeHtml(t("expiryStatus"))}</th>
              <th>${escapeHtml(t("version"))}</th>
              <th>${escapeHtml(t("actions"))}</th>
            </tr>
          </thead>
          <tbody>
            ${
              filtered.length === 0
                ? `<tr><td colspan="7"><div class="empty-state"><p>${escapeHtml(t("nothingPending"))}</p></div></td></tr>`
                : filtered
                    .map(
                      (item) => `
                      <tr>
                        <td class="mono">${escapeHtml(item.refNumber)}</td>
                        <td>
                          <div class="cell-primary">${escapeHtml(bi(item, "title"))}</div>
                          <div class="cell-secondary">${escapeHtml(item.moduleLabel)}</div>
                        </td>
                        <td>${escapeHtml(item.ownerLabel)}</td>
                        <td>${escapeHtml(formatDate(item.expiryDate))}</td>
                        <td><span class="badge ${item.expiryInfo.badgeClass}">${escapeHtml(item.expiryInfo.label)}</span></td>
                        <td class="mono">${escapeHtml(item.version || "v1.0")}</td>
                        <td>
                          <div class="row-actions">
                            ${
                              can(snap.user, "manageHrDocs") || can(snap.user, "manageCorrespondence")
                                ? `<button type="button" class="btn btn-accent btn-sm" data-action="open-renew-modal" data-collection="${item.sourceCollection}" data-id="${item.id}">${escapeHtml(t("renewBtn"))}</button>`
                                : ""
                            }
                            <button type="button" class="btn btn-ghost btn-sm" data-action="open-review-drawer" data-collection="${item.sourceCollection}" data-id="${item.id}">${escapeHtml(t("view"))}</button>
                          </div>
                        </td>
                      </tr>
                    `
                    )
                    .join("")
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ==========================================================================
   8. MODULE 5: POLICIES, SOPS & TEMPLATES LIBRARY
   ========================================================================== */

function renderPoliciesView(snap, ui) {
  const catFilter = ui.policyCatFilter || "all";
  const query = (ui.globalSearch || ui.policySearch || "").trim().toLowerCase();

  let list = [...(snap.policies || [])];
  if (snap.user?.role === "staff") {
    list = list.filter((p) => p.status === "approved");
  }
  if (catFilter !== "all") list = list.filter((p) => p.category === catFilter);
  if (query) {
    list = list.filter((p) =>
      `${p.docCode} ${p.titleEn} ${p.titleKm} ${p.summary}`.toLowerCase().includes(query)
    );
  }

  return `
    <div class="quick-bar">
      <div class="tab-strip" style="margin:0;">
        ${["all", "hr", "safeguarding", "admin_sop", "template"]
          .map(
            (cat) => `
              <button type="button" class="tab-btn ${catFilter === cat ? "active" : ""}" data-action="policy-cat-tab" data-cat="${cat}">
                ${escapeHtml(cat === "all" ? t("all") : t(`pol_${cat}`))}
              </button>
            `
          )
          .join("")}
      </div>
      <div class="quick-bar-actions">
        ${can(snap.user, "managePolicies") ? `<button type="button" class="btn btn-primary btn-sm" data-action="open-policy-modal">${escapeHtml(t("addPolicyBtn"))}</button>` : ""}
      </div>
    </div>

    <div class="surface-card">
      <div class="toolbar">
        <input class="filter-input" type="search" data-filter="policySearch" value="${escapeHtml(ui.policySearch || "")}" placeholder="${escapeHtml(t("searchPlaceholder"))}" />
      </div>

      ${
        list.length === 0
          ? `<div class="empty-state"><p>${escapeHtml(t("nothingPending"))}</p></div>`
          : `
            <div class="policy-grid">
              ${list
                .map(
                  (pol) => `
                  <article class="policy-card">
                    <div class="policy-card-top">
                      <span class="mono text-muted">${escapeHtml(pol.docCode)}</span>
                      <span class="badge ${statusBadgeClass(pol.status)}">${escapeHtml(pol.version || "v1.0")} • ${escapeHtml(t(`status_${pol.status}`))}</span>
                    </div>
                    <h3>${escapeHtml(bi(pol, "title"))}</h3>
                    <p>${escapeHtml(pol.summary || "")}</p>
                    <div class="cell-secondary">
                      ${escapeHtml(t("effectiveDate"))}: ${escapeHtml(formatDate(pol.effectiveDate))}
                      ${pol.nextReviewDate ? ` • ${escapeHtml(t("nextReviewDate"))}: ${escapeHtml(formatDate(pol.nextReviewDate))}` : ""}
                    </div>
                    <div class="policy-card-footer">
                      <span class="badge badge-info">${escapeHtml(t(`pol_${pol.category}`))}</span>
                      <div class="row-actions">
                        <button type="button" class="btn btn-secondary btn-sm" data-action="open-review-drawer" data-collection="policies" data-id="${pol.id}">${escapeHtml(t("view"))}</button>
                        ${can(snap.user, "managePolicies") ? `<button type="button" class="btn btn-ghost btn-sm" data-action="open-policy-modal" data-id="${pol.id}" data-bump="1">${escapeHtml(t("releaseNewVersionBtn"))}</button>` : ""}
                      </div>
                    </div>
                  </article>
                `
                )
                .join("")}
            </div>
          `
      }
    </div>
  `;
}

/* ==========================================================================
   9. MODULE 6: SETTINGS & FIREBASE CONNECTION
   ========================================================================== */

function renderSettingsView(snap) {
  const activeCfg = getActiveFirebaseConfig().config || {};
  const canEditSettings = can(snap.user, "manageSettings") || snap.mode === "demo";

  const snippet = `export const REPO_FIREBASE_CONFIG = {
  apiKey: "${activeCfg.apiKey || "YOUR_API_KEY"}",
  authDomain: "${activeCfg.authDomain || "your-project.firebaseapp.com"}",
  projectId: "${activeCfg.projectId || "your-project-id"}",
  storageBucket: "${activeCfg.storageBucket || "your-project.firebasestorage.app"}",
  messagingSenderId: "${activeCfg.messagingSenderId || "123456789"}",
  appId: "${activeCfg.appId || "1:123456789:web:abcdef"}"
};`;

  return `
    <div class="settings-grid">
      <div style="display:flex; flex-direction:column; gap:1.25rem;">
        <div class="surface-card">
          <div class="card-header">
            <div>
              <div class="card-title">${escapeHtml(t("schoolProfileTitle"))}</div>
            </div>
          </div>
          <div class="card-body">
            <form id="school-settings-form" class="form-grid">
              <div class="form-field full">
                <label for="set-name-en">${escapeHtml(t("schoolNameEn"))}</label>
                <input id="set-name-en" name="schoolNameEn" value="${escapeHtml(snap.settings?.schoolNameEn || "")}" ${!canEditSettings ? "disabled" : ""} required />
              </div>
              <div class="form-field full">
                <label for="set-name-km">${escapeHtml(t("schoolNameKm"))}</label>
                <input id="set-name-km" name="schoolNameKm" value="${escapeHtml(snap.settings?.schoolNameKm || "")}" ${!canEditSettings ? "disabled" : ""} />
              </div>
              <div class="form-field">
                <label for="set-prefix">${escapeHtml(t("schoolCodePrefix"))}</label>
                <input id="set-prefix" name="prefix" maxlength="8" value="${escapeHtml(snap.settings?.prefix || "EIS")}" ${!canEditSettings ? "disabled" : ""} required />
              </div>
              <div class="form-field">
                <label for="set-year">${escapeHtml(t("academicYear"))}</label>
                <input id="set-year" name="academicYear" value="${escapeHtml(snap.settings?.academicYear || "2026–2027")}" ${!canEditSettings ? "disabled" : ""} />
              </div>
              ${
                canEditSettings
                  ? `<div class="form-field full" style="flex-direction:row; justify-content:flex-end;">
                      <button type="submit" class="btn btn-primary">${escapeHtml(t("saveSettingsBtn"))}</button>
                    </div>`
                  : ""
              }
            </form>
          </div>
        </div>

        ${
          snap.mode === "firebase" && (snap.users || []).length > 0
            ? `
              <div class="surface-card">
                <div class="card-header">
                  <div>
                    <div class="card-title">Registered School Accounts (${snap.users.length})</div>
                    <div class="card-subtitle">Principals can assign roles directly to registered staff accounts</div>
                  </div>
                </div>
                <div class="table-wrap">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Email</th>
                        <th>Role</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${snap.users
                        .map(
                          (u) => `
                          <tr>
                            <td class="cell-primary">${escapeHtml(u.name || "User")}</td>
                            <td class="cell-secondary">${escapeHtml(u.email || "")}</td>
                            <td>
                              ${
                                can(snap.user, "manageSettings")
                                  ? `
                                    <select class="filter-select" data-action="change-user-role" data-uid="${escapeHtml(u.uid || u.id)}">
                                      ${["principal", "hr_manager", "admin_officer", "staff"]
                                        .map(
                                          (r) => `<option value="${r}" ${u.role === r ? "selected" : ""}>${escapeHtml(t(`role_${r}`))}</option>`
                                        )
                                        .join("")}
                                    </select>
                                  `
                                  : `<span class="badge badge-info">${escapeHtml(t(`role_${u.role || "staff"}`))}</span>`
                              }
                            </td>
                          </tr>
                        `
                        )
                        .join("")}
                    </tbody>
                  </table>
                </div>
              </div>
            `
            : ""
        }

        <div class="surface-card">
          <div class="card-header">
            <div class="card-title">${escapeHtml(t("roleMatrixTitle"))}</div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>HR Files</th>
                  <th>Letters</th>
                  <th>Approve</th>
                  <th>Policies</th>
                </tr>
              </thead>
              <tbody>
                <tr><td><strong>${escapeHtml(t("role_principal"))}</strong></td><td>Full</td><td>Full</td><td>Yes</td><td>Full</td></tr>
                <tr><td><strong>${escapeHtml(t("role_hr_manager"))}</strong></td><td>Full</td><td>Full</td><td>Yes</td><td>Full</td></tr>
                <tr><td><strong>${escapeHtml(t("role_admin_officer"))}</strong></td><td>Read</td><td>Full</td><td>Submit</td><td>Full</td></tr>
                <tr><td><strong>${escapeHtml(t("role_staff"))}</strong></td><td>Own File</td><td>—</td><td>—</td><td>Read Approved</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="surface-card">
        <div class="card-header">
          <div>
            <div class="card-title">${escapeHtml(t("firebaseSetupTitle"))}</div>
            <div class="card-subtitle">${escapeHtml(t("firebaseSetupDesc"))}</div>
          </div>
        </div>
        <div class="card-body">
          ${
            snap.mode === "firebase"
              ? `
                <div class="info-banner success">
                  <div><strong>${escapeHtml(t("firebaseConnectedMsg"))}</strong> <span class="mono">${escapeHtml(snap.projectId)}</span></div>
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:0.6rem; margin-bottom:1.1rem;">
                  <button type="button" class="btn btn-accent btn-sm" data-action="seed-firestore">${escapeHtml(t("seedFirebaseBtn"))}</button>
                  ${snap.firebaseConfigSource === "local" ? `<button type="button" class="btn btn-secondary btn-sm" data-action="disconnect-firebase">${escapeHtml(t("disconnectFirebaseBtn"))}</button>` : ""}
                </div>
              `
              : `
                <div class="info-banner warn">
                  <div>${escapeHtml(t("firebaseDemoMsg"))}</div>
                </div>
                <div style="margin-bottom:1.1rem;">
                  <button type="button" class="btn btn-secondary btn-sm" data-action="reset-demo">${escapeHtml(t("resetDemoBtn"))}</button>
                </div>
              `
          }

          <form id="firebase-config-form" class="form-grid">
            <div class="form-field">
              <label for="fb-apikey">apiKey *</label>
              <input id="fb-apikey" name="apiKey" value="${escapeHtml(activeCfg.apiKey || "")}" placeholder="AIzaSy..." required />
            </div>
            <div class="form-field">
              <label for="fb-authdomain">authDomain *</label>
              <input id="fb-authdomain" name="authDomain" value="${escapeHtml(activeCfg.authDomain || "")}" placeholder="school-hr.firebaseapp.com" required />
            </div>
            <div class="form-field">
              <label for="fb-projectid">projectId *</label>
              <input id="fb-projectid" name="projectId" value="${escapeHtml(activeCfg.projectId || "")}" placeholder="school-hr" required />
            </div>
            <div class="form-field">
              <label for="fb-storagebucket">storageBucket</label>
              <input id="fb-storagebucket" name="storageBucket" value="${escapeHtml(activeCfg.storageBucket || "")}" placeholder="school-hr.firebasestorage.app" />
            </div>
            <div class="form-field">
              <label for="fb-senderid">messagingSenderId</label>
              <input id="fb-senderid" name="messagingSenderId" value="${escapeHtml(activeCfg.messagingSenderId || "")}" placeholder="1234567890" />
            </div>
            <div class="form-field">
              <label for="fb-appid">appId</label>
              <input id="fb-appid" name="appId" value="${escapeHtml(activeCfg.appId || "")}" placeholder="1:12345:web:abcd" />
            </div>
            <div class="form-field full" style="flex-direction:row; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
              <button type="button" class="btn btn-secondary btn-sm" data-action="copy-fb-snippet">${escapeHtml(t("copyConfigSnippet"))}</button>
              <button type="submit" class="btn btn-primary">${escapeHtml(t("connectFirebaseBtn"))}</button>
            </div>
          </form>

          <pre id="fb-config-snippet" class="code-box">${escapeHtml(snippet)}</pre>
        </div>
      </div>
    </div>
  `;
}
