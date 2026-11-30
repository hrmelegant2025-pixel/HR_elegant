/**
 * HR Elegant — Slide-Over Drawers & Modal Form Renderers
 */

import { t, bi } from "./i18n.js";
import { can } from "./store.js";
import {
  escapeHtml,
  formatDate,
  formatDateTime,
  getExpiryInfo,
  statusBadgeClass,
  bumpVersion,
  todayISO,
  generateRefNumber
} from "./utils.js";

/* ==========================================================================
   SLIDE-OVER DRAWERS (Staff Dossier & Document Review/Approval)
   ========================================================================== */

export function renderDrawer(snap, drawerState) {
  if (!drawerState) return "";

  if (drawerState.type === "staff") {
    return renderStaffDossierDrawer(snap, drawerState.id);
  }
  if (drawerState.type === "review") {
    return renderDocumentReviewDrawer(snap, drawerState.collection, drawerState.id);
  }
  return "";
}

function renderStaffDossierDrawer(snap, staffId) {
  const st = (snap.staff || []).find((s) => s.id === staffId);
  if (!st) return "";
  const docs = (snap.hrDocuments || []).filter((d) => d.staffId === st.id);
  const exp = getExpiryInfo(st.contractEnd);

  return `
    <div class="drawer-backdrop" data-action="close-drawer-backdrop">
      <div class="drawer-panel" role="dialog" aria-modal="true" aria-label="${escapeHtml(t("staffDossierTitle"))}">
        <div class="modal-header">
          <div>
            <h2>${escapeHtml(bi(st, "name"))}</h2>
            <div class="cell-secondary mono">${escapeHtml(st.staffId)} • ${escapeHtml(st.position)}</div>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-action="close-drawer">${escapeHtml(t("close"))} ✕</button>
        </div>

        <div class="modal-body" style="padding:0;">
          <div class="drawer-section">
            <h3>${escapeHtml(t("staffProfileSection"))}</h3>
            <div class="meta-grid">
              <div class="meta-item"><label>${escapeHtml(t("nameEn"))}</label><div>${escapeHtml(st.nameEn)}</div></div>
              <div class="meta-item"><label>${escapeHtml(t("nameKm"))}</label><div>${escapeHtml(st.nameKm || "—")}</div></div>
              <div class="meta-item"><label>${escapeHtml(t("department"))}</label><div>${escapeHtml(t(`dept_${st.department}`))}</div></div>
              <div class="meta-item"><label>${escapeHtml(t("employmentType"))}</label><div>${escapeHtml(t(`emp_${st.employmentType}`))}</div></div>
              <div class="meta-item"><label>${escapeHtml(t("nationality"))}</label><div>${escapeHtml(st.nationality || "—")}</div></div>
              <div class="meta-item"><label>${escapeHtml(t("status"))}</label><div><span class="badge ${statusBadgeClass(st.status)}">${escapeHtml(t(`status_${st.status}`))}</span></div></div>
              <div class="meta-item"><label>${escapeHtml(t("joinDate"))}</label><div>${escapeHtml(formatDate(st.joinDate))}</div></div>
              <div class="meta-item"><label>${escapeHtml(t("contractEnd"))}</label><div>${escapeHtml(formatDate(st.contractEnd))} <span class="badge ${exp.badgeClass}">${escapeHtml(exp.label)}</span></div></div>
              <div class="meta-item"><label>${escapeHtml(t("emailLabel"))}</label><div>${escapeHtml(st.email || "—")}</div></div>
              <div class="meta-item"><label>${escapeHtml(t("phone"))}</label><div>${escapeHtml(st.phone || "—")}</div></div>
            </div>
          </div>

          <div class="drawer-section">
            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:0.85rem;">
              <h3 style="margin:0;">${escapeHtml(t("staffDocsSection"))} (${docs.length})</h3>
              ${
                can(snap.user, "manageHrDocs")
                  ? `<button type="button" class="btn btn-accent btn-sm" data-action="open-hrdoc-modal" data-staff-id="${st.id}">${escapeHtml(t("addDocForStaff"))}</button>`
                  : ""
              }
            </div>

            ${
              docs.length === 0
                ? `<div class="empty-state" style="padding:1.5rem 0;"><p>${escapeHtml(t("noAttachment"))}</p></div>`
                : `
                  <div class="compact-list" style="border:1px solid var(--border-subtle); border-radius:var(--radius-md); overflow:hidden;">
                    ${docs
                      .map((doc) => {
                        const dExp = getExpiryInfo(doc.expiryDate);
                        return `
                          <div class="compact-item">
                            <div style="min-width:0;">
                              <div style="display:flex; gap:0.45rem; flex-wrap:wrap; align-items:center; margin-bottom:0.2rem;">
                                <span class="mono text-muted">${escapeHtml(doc.refNumber)}</span>
                                <span class="badge badge-info">${escapeHtml(t(`cat_${doc.category}`))}</span>
                                <span class="badge ${statusBadgeClass(doc.status)}">${escapeHtml(t(`status_${doc.status}`))}</span>
                              </div>
                              <div class="cell-primary">${escapeHtml(bi(doc, "title"))}</div>
                              <div class="cell-secondary">
                                ${escapeHtml(doc.version || "v1.0")} • ${escapeHtml(doc.fileName || t("noAttachment"))}
                                ${doc.expiryDate ? ` • ${escapeHtml(t("expiryDate"))}: ${escapeHtml(formatDate(doc.expiryDate))} (${escapeHtml(dExp.label)})` : ""}
                              </div>
                            </div>
                            <button type="button" class="btn btn-secondary btn-sm" data-action="open-review-drawer" data-collection="hrDocuments" data-id="${doc.id}">
                              ${escapeHtml(t("view"))}
                            </button>
                          </div>
                        `;
                      })
                      .join("")}
                  </div>
                `
            }
          </div>
        </div>

        <div class="modal-footer">
          ${can(snap.user, "manageStaff") ? `<button type="button" class="btn btn-secondary" data-action="open-staff-modal" data-id="${st.id}">${escapeHtml(t("edit"))}</button>` : ""}
          <button type="button" class="btn btn-primary" data-action="close-drawer">${escapeHtml(t("close"))}</button>
        </div>
      </div>
    </div>
  `;
}

function renderDocumentReviewDrawer(snap, collection, id) {
  const list = snap[collection] || [];
  const doc = list.find((d) => d.id === id);
  if (!doc) return "";

  const staffMap = new Map((snap.staff || []).map((s) => [s.id, s]));
  const st = doc.staffId ? staffMap.get(doc.staffId) : null;
  const ref = doc.refNumber || doc.docCode || doc.id;
  const expiryDate = doc.expiryDate || doc.nextReviewDate || "";
  const exp = getExpiryInfo(expiryDate);
  const trail = (snap.auditLogs || []).filter((a) => a.targetId === doc.id || a.targetRef === ref);
  const canApprove = can(snap.user, "approveDocs");
  const canDelete = can(snap.user, "deleteRecords");

  return `
    <div class="drawer-backdrop" data-action="close-drawer-backdrop">
      <div class="drawer-panel" role="dialog" aria-modal="true" aria-label="${escapeHtml(bi(doc, "title"))}">
        <div class="modal-header">
          <div style="min-width:0;">
            <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.2rem;">
              <span class="mono text-muted">${escapeHtml(ref)}</span>
              <span class="badge ${statusBadgeClass(doc.status)}">${escapeHtml(t(`status_${doc.status}`))}</span>
              <span class="badge badge-neutral mono">${escapeHtml(doc.version || "v1.0")}</span>
            </div>
            <h2 class="truncate">${escapeHtml(bi(doc, "title"))}</h2>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-action="close-drawer">${escapeHtml(t("close"))} ✕</button>
        </div>

        <div class="modal-body" style="padding:0;">
          <div class="drawer-section">
            <h3>${escapeHtml(t("docDetailsSection"))}</h3>
            <div class="meta-grid">
              <div class="meta-item"><label>${escapeHtml(t("titleEn"))}</label><div>${escapeHtml(doc.titleEn || "—")}</div></div>
              <div class="meta-item"><label>${escapeHtml(t("titleKm"))}</label><div>${escapeHtml(doc.titleKm || "—")}</div></div>
              ${
                st
                  ? `<div class="meta-item"><label>${escapeHtml(t("staffName"))}</label><div>${escapeHtml(bi(st, "name"))} (${escapeHtml(st.staffId)})</div></div>`
                  : ""
              }
              ${
                doc.counterparty
                  ? `<div class="meta-item"><label>${escapeHtml(t("counterparty"))}</label><div>${escapeHtml(doc.counterparty)}</div></div>`
                  : ""
              }
              <div class="meta-item"><label>${escapeHtml(t("date"))}</label><div>${escapeHtml(formatDate(doc.date || doc.issueDate || doc.effectiveDate))}</div></div>
              <div class="meta-item">
                <label>${escapeHtml(t("expiryDate"))}</label>
                <div>${escapeHtml(formatDate(expiryDate))} ${expiryDate ? `<span class="badge ${exp.badgeClass}">${escapeHtml(exp.label)}</span>` : ""}</div>
              </div>
              <div class="meta-item full" style="grid-column:1 / -1;">
                <label>${escapeHtml(t("remarks"))}</label>
                <div style="font-weight:400; color:var(--text-secondary);">${escapeHtml(doc.remarks || doc.summary || "—")}</div>
              </div>
            </div>
          </div>

          <div class="drawer-section">
            <h3>${escapeHtml(t("attachmentSection"))}</h3>
            <div style="display:flex; align-items:center; justify-content:space-between; gap:0.75rem; padding:0.75rem 0.9rem; border:1px solid var(--border-subtle); border-radius:var(--radius-md); background:var(--bg-surface-subtle);">
              <div style="min-width:0;">
                <div class="cell-primary truncate">${escapeHtml(doc.fileName || t("noAttachment"))}</div>
                <div class="cell-secondary">${doc.fileUrl ? "Ready for preview / download" : "Metadata tracked (attach file via Edit or Firebase Storage)"}</div>
              </div>
              <div class="row-actions">
                ${
                  doc.fileUrl
                    ? `<a class="btn btn-accent btn-sm" href="${escapeHtml(doc.fileUrl)}" target="_blank" rel="noopener noreferrer" download="${escapeHtml(doc.fileName || "document")}">${escapeHtml(t("openFile"))}</a>`
                    : ""
                }
                <button type="button" class="btn btn-secondary btn-sm" data-action="print-doc" data-collection="${collection}" data-id="${doc.id}">${escapeHtml(t("print"))}</button>
              </div>
            </div>
          </div>

          ${
            canApprove
              ? `
                <div class="drawer-section">
                  <h3>Approval Decision</h3>
                  <form id="approval-decision-form" data-collection="${collection}" data-id="${doc.id}" style="display:flex; flex-direction:column; gap:0.75rem;">
                    <div class="form-field">
                      <label for="review-note">${escapeHtml(t("reviewCommentLabel"))}</label>
                      <textarea id="review-note" name="note" rows="2" placeholder="${escapeHtml(t("reviewCommentPlaceholder"))}"></textarea>
                    </div>
                    <div style="display:flex; flex-wrap:wrap; gap:0.5rem;">
                      <button type="button" class="btn btn-success btn-sm" data-action="decide-doc" data-decision="approved" data-collection="${collection}" data-id="${doc.id}">
                        ✓ ${escapeHtml(t("approveBtn"))}
                      </button>
                      <button type="button" class="btn btn-secondary btn-sm" data-action="decide-doc" data-decision="changes_requested" data-collection="${collection}" data-id="${doc.id}">
                        ↺ ${escapeHtml(t("requestRevisionBtn"))}
                      </button>
                      <button type="button" class="btn btn-danger btn-sm" data-action="decide-doc" data-decision="rejected" data-collection="${collection}" data-id="${doc.id}">
                        ✕ ${escapeHtml(t("rejectBtn"))}
                      </button>
                    </div>
                  </form>
                </div>
              `
              : ""
          }

          <div class="drawer-section">
            <h3>${escapeHtml(t("auditHistorySection"))} (${trail.length})</h3>
            ${
              trail.length === 0
                ? `<p class="text-tertiary" style="font-size:var(--text-sm);">No recorded history entries yet.</p>`
                : `
                  <div class="timeline">
                    ${trail
                      .map(
                        (a) => `
                        <div class="timeline-item">
                          <div class="timeline-title">${escapeHtml(a.action)}</div>
                          <div class="timeline-meta">${escapeHtml(a.actorName)} • ${escapeHtml(formatDateTime(a.timestamp))}</div>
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

        <div class="modal-footer" style="justify-content:space-between;">
          <div>
            ${
              canDelete
                ? `<button type="button" class="btn btn-ghost btn-sm" style="color:var(--status-danger-text);" data-action="delete-record" data-collection="${collection}" data-id="${doc.id}">${escapeHtml(t("delete"))}</button>`
                : ""
            }
          </div>
          <button type="button" class="btn btn-primary" data-action="close-drawer">${escapeHtml(t("close"))}</button>
        </div>
      </div>
    </div>
  `;
}

/* ==========================================================================
   MODAL FORMS (Staff, HR Document, Correspondence, Renew, Policy)
   ========================================================================== */

export function renderModal(snap, modalState) {
  if (!modalState) return "";
  switch (modalState.type) {
    case "staff":
      return renderStaffModal(snap, modalState.id);
    case "hrdoc":
      return renderHrDocModal(snap, modalState.id, modalState.staffId);
    case "correspondence":
      return renderCorrModal(snap, modalState.id);
    case "renew":
      return renderRenewModal(snap, modalState.collection, modalState.id);
    case "policy":
      return renderPolicyModal(snap, modalState.id, modalState.bump);
    default:
      return "";
  }
}

function renderStaffModal(snap, id) {
  const st = id ? (snap.staff || []).find((s) => s.id === id) : null;
  const prefix = snap.settings?.prefix || "EIS";
  const nextStaffId = st?.staffId || `${prefix}-EMP-${String((snap.staff || []).length + 1).padStart(3, "0")}`;

  return `
    <div class="overlay-backdrop" data-action="close-modal-backdrop">
      <div class="modal-box" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h2>${escapeHtml(st ? `${t("edit")}: ${bi(st, "name")}` : t("addStaffBtn"))}</h2>
          <button type="button" class="btn btn-ghost btn-sm" data-action="close-modal">✕</button>
        </div>
        <form id="staff-form" data-id="${escapeHtml(st?.id || "")}">
          <div class="modal-body">
            <div class="form-grid">
              <div class="form-field">
                <label>${escapeHtml(t("staffId"))} *</label>
                <input name="staffId" class="mono" value="${escapeHtml(nextStaffId)}" required />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("status"))}</label>
                <select name="status">
                  ${["active", "probation", "on_leave", "inactive"]
                    .map((s) => `<option value="${s}" ${(st?.status || "active") === s ? "selected" : ""}>${escapeHtml(t(`status_${s}`))}</option>`)
                    .join("")}
                </select>
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("nameEn"))} *</label>
                <input name="nameEn" value="${escapeHtml(st?.nameEn || "")}" required placeholder="e.g. Sokha Chan" />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("nameKm"))}</label>
                <input name="nameKm" value="${escapeHtml(st?.nameKm || "")}" placeholder="ឧ. ចាន់ សុខា" />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("department"))}</label>
                <select name="department">
                  ${["primary", "secondary", "kindergarten", "admin", "hr", "finance"]
                    .map((d) => `<option value="${d}" ${(st?.department || "primary") === d ? "selected" : ""}>${escapeHtml(t(`dept_${d}`))}</option>`)
                    .join("")}
                </select>
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("employmentType"))}</label>
                <select name="employmentType">
                  ${["full_time", "part_time", "expat", "contract"]
                    .map((e) => `<option value="${e}" ${(st?.employmentType || "full_time") === e ? "selected" : ""}>${escapeHtml(t(`emp_${e}`))}</option>`)
                    .join("")}
                </select>
              </div>
              <div class="form-field full">
                <label>${escapeHtml(t("position"))} *</label>
                <input name="position" value="${escapeHtml(st?.position || "")}" required placeholder="e.g. Grade 5 Mathematics Teacher" />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("emailLabel"))}</label>
                <input name="email" type="email" value="${escapeHtml(st?.email || "")}" />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("phone"))}</label>
                <input name="phone" value="${escapeHtml(st?.phone || "")}" />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("nationality"))}</label>
                <input name="nationality" value="${escapeHtml(st?.nationality || "Cambodian")}" />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("joinDate"))}</label>
                <input name="joinDate" type="date" value="${escapeHtml(st?.joinDate || todayISO())}" />
              </div>
              <div class="form-field full">
                <label>${escapeHtml(t("contractEnd"))}</label>
                <input name="contractEnd" type="date" value="${escapeHtml(st?.contractEnd || todayISO(365))}" />
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-action="close-modal">${escapeHtml(t("cancel"))}</button>
            <button type="submit" class="btn btn-primary">${escapeHtml(t("save"))}</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function renderHrDocModal(snap, id, presetStaffId) {
  const doc = id ? (snap.hrDocuments || []).find((d) => d.id === id) : null;
  const prefix = snap.settings?.prefix || "EIS";
  const nextRef = doc?.refNumber || generateRefNumber(prefix, "HR", snap.hrDocuments);

  return `
    <div class="overlay-backdrop" data-action="close-modal-backdrop">
      <div class="modal-box" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h2>${escapeHtml(doc ? `${t("edit")}: ${doc.refNumber}` : t("uploadHrDocBtn"))}</h2>
          <button type="button" class="btn btn-ghost btn-sm" data-action="close-modal">✕</button>
        </div>
        <form id="hrdoc-form" data-id="${escapeHtml(doc?.id || "")}">
          <div class="modal-body">
            <div class="form-grid">
              <div class="form-field">
                <label>${escapeHtml(t("refNumber"))} *</label>
                <input name="refNumber" class="mono" value="${escapeHtml(nextRef)}" required />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("staffName"))} *</label>
                <select name="staffId" required>
                  ${(snap.staff || [])
                    .map(
                      (s) => `<option value="${s.id}" ${(doc?.staffId || presetStaffId) === s.id ? "selected" : ""}>${escapeHtml(bi(s, "name"))} (${escapeHtml(s.staffId)})</option>`
                    )
                    .join("")}
                </select>
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("hrDocCategory"))}</label>
                <select name="category">
                  ${["contract", "license", "id", "visa", "medical", "evaluation"]
                    .map((c) => `<option value="${c}" ${(doc?.category || "contract") === c ? "selected" : ""}>${escapeHtml(t(`cat_${c}`))}</option>`)
                    .join("")}
                </select>
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("version"))}</label>
                <input name="version" class="mono" value="${escapeHtml(doc?.version || "v1.0")}" />
              </div>
              <div class="form-field full">
                <label>${escapeHtml(t("titleEn"))} *</label>
                <input name="titleEn" value="${escapeHtml(doc?.titleEn || "")}" required placeholder="e.g. Employment Contract 2026–2027" />
              </div>
              <div class="form-field full">
                <label>${escapeHtml(t("titleKm"))}</label>
                <input name="titleKm" value="${escapeHtml(doc?.titleKm || "")}" placeholder="ឧ. កិច្ចសន្យាការងារ ២០២៦–២០២៧" />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("issueDate"))}</label>
                <input name="issueDate" type="date" value="${escapeHtml(doc?.issueDate || todayISO())}" />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("expiryDate"))}</label>
                <input name="expiryDate" type="date" value="${escapeHtml(doc?.expiryDate || "")}" />
              </div>
              <div class="form-field full">
                <label>${escapeHtml(t("attachment"))} (PDF, DOCX, JPG, PNG ≤ 15MB)</label>
                <div class="file-drop">
                  <input name="file" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg" />
                  ${doc?.fileName ? `<div class="form-hint" style="margin-top:0.4rem;">Current: ${escapeHtml(doc.fileName)}</div>` : ""}
                </div>
              </div>
              <div class="form-field full">
                <label>${escapeHtml(t("remarks"))}</label>
                <textarea name="remarks" rows="2">${escapeHtml(doc?.remarks || "")}</textarea>
              </div>
              <div class="form-field full">
                <label style="display:flex; align-items:center; gap:0.5rem; font-weight:500; cursor:pointer;">
                  <input type="checkbox" name="submitForApproval" ${!doc || doc.status === "pending" ? "checked" : ""} style="width:auto;" />
                  <span>${escapeHtml(t("submitForApprovalCheck"))}</span>
                </label>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-action="close-modal">${escapeHtml(t("cancel"))}</button>
            <button type="submit" class="btn btn-primary">${escapeHtml(t("save"))}</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function renderCorrModal(snap, id) {
  const doc = id ? (snap.correspondence || []).find((c) => c.id === id) : null;
  const prefix = snap.settings?.prefix || "EIS";
  const nextRef = doc?.refNumber || generateRefNumber(prefix, "IN", snap.correspondence);

  return `
    <div class="overlay-backdrop" data-action="close-modal-backdrop">
      <div class="modal-box" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h2>${escapeHtml(doc ? `${t("edit")}: ${doc.refNumber}` : t("addCorrBtn"))}</h2>
          <button type="button" class="btn btn-ghost btn-sm" data-action="close-modal">✕</button>
        </div>
        <form id="corr-form" data-id="${escapeHtml(doc?.id || "")}">
          <div class="modal-body">
            <div class="form-grid">
              <div class="form-field">
                <label>${escapeHtml(t("direction"))}</label>
                <select name="direction" id="corr-direction-select">
                  ${["incoming", "outgoing", "memo", "circular"]
                    .map((d) => `<option value="${d}" ${(doc?.direction || "incoming") === d ? "selected" : ""}>${escapeHtml(t(`dir_${d}`))}</option>`)
                    .join("")}
                </select>
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("refNumber"))} *</label>
                <input name="refNumber" id="corr-ref-input" class="mono" value="${escapeHtml(nextRef)}" required />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("priority"))}</label>
                <select name="priority">
                  ${["normal", "urgent", "confidential"]
                    .map((p) => `<option value="${p}" ${(doc?.priority || "normal") === p ? "selected" : ""}>${escapeHtml(t(`prio_${p}`))}</option>`)
                    .join("")}
                </select>
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("department"))}</label>
                <select name="department">
                  ${["admin", "hr", "primary", "secondary", "kindergarten", "finance"]
                    .map((d) => `<option value="${d}" ${(doc?.department || "admin") === d ? "selected" : ""}>${escapeHtml(t(`dept_${d}`))}</option>`)
                    .join("")}
                </select>
              </div>
              <div class="form-field full">
                <label>${escapeHtml(t("counterparty"))} *</label>
                <input name="counterparty" value="${escapeHtml(doc?.counterparty || "")}" required placeholder="e.g. Ministry of Education (MoEYS) / Parents" />
              </div>
              <div class="form-field full">
                <label>${escapeHtml(t("titleEn"))} *</label>
                <input name="titleEn" value="${escapeHtml(doc?.titleEn || "")}" required />
              </div>
              <div class="form-field full">
                <label>${escapeHtml(t("titleKm"))}</label>
                <input name="titleKm" value="${escapeHtml(doc?.titleKm || "")}" />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("corrDate"))}</label>
                <input name="date" type="date" value="${escapeHtml(doc?.date || todayISO())}" />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("expiryDate"))}</label>
                <input name="expiryDate" type="date" value="${escapeHtml(doc?.expiryDate || "")}" />
              </div>
              <div class="form-field full">
                <label>${escapeHtml(t("attachment"))}</label>
                <div class="file-drop">
                  <input name="file" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg" />
                  ${doc?.fileName ? `<div class="form-hint" style="margin-top:0.4rem;">Current: ${escapeHtml(doc.fileName)}</div>` : ""}
                </div>
              </div>
              <div class="form-field full">
                <label>${escapeHtml(t("remarks"))}</label>
                <textarea name="remarks" rows="2">${escapeHtml(doc?.remarks || "")}</textarea>
              </div>
              <div class="form-field full">
                <label style="display:flex; align-items:center; gap:0.5rem; font-weight:500; cursor:pointer;">
                  <input type="checkbox" name="submitForApproval" ${!doc || doc.status === "pending" ? "checked" : ""} style="width:auto;" />
                  <span>${escapeHtml(t("submitForApprovalCheck"))}</span>
                </label>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-action="close-modal">${escapeHtml(t("cancel"))}</button>
            <button type="submit" class="btn btn-primary">${escapeHtml(t("save"))}</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function renderRenewModal(snap, collection, id) {
  const doc = (snap[collection] || []).find((d) => d.id === id);
  if (!doc) return "";
  const nextVer = bumpVersion(doc.version || "v1.0");

  return `
    <div class="overlay-backdrop" data-action="close-modal-backdrop">
      <div class="modal-box" style="max-width:520px;" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h2>${escapeHtml(t("renewModalTitle"))}</h2>
          <button type="button" class="btn btn-ghost btn-sm" data-action="close-modal">✕</button>
        </div>
        <form id="renew-form" data-collection="${collection}" data-id="${doc.id}">
          <div class="modal-body">
            <div class="info-banner" style="margin-bottom:1rem;">
              <div>
                <div class="mono" style="font-weight:700;">${escapeHtml(doc.refNumber || doc.docCode)}</div>
                <div>${escapeHtml(bi(doc, "title"))}</div>
              </div>
            </div>
            <div class="form-grid">
              <div class="form-field">
                <label>${escapeHtml(t("newVersionLabel"))} *</label>
                <input name="version" class="mono" value="${escapeHtml(nextVer)}" required />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("newExpiryDate"))} *</label>
                <input name="expiryDate" type="date" value="${escapeHtml(todayISO(365))}" required />
              </div>
              <div class="form-field full">
                <label>${escapeHtml(t("attachment"))} (Updated scan / renewed PDF)</label>
                <div class="file-drop">
                  <input name="file" type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" />
                </div>
              </div>
              <div class="form-field full">
                <label>${escapeHtml(t("renewalNoteLabel"))}</label>
                <textarea name="note" rows="2" placeholder="e.g. Renewed for 12 months with stamped certificate"></textarea>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-action="close-modal">${escapeHtml(t("cancel"))}</button>
            <button type="submit" class="btn btn-accent">${escapeHtml(t("renewBtn"))}</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function renderPolicyModal(snap, id, isBump) {
  const pol = id ? (snap.policies || []).find((p) => p.id === id) : null;
  const nextCode = pol?.docCode || `POL-HR-${String((snap.policies || []).length + 1).padStart(3, "0")}`;
  const versionVal = pol ? (isBump ? bumpVersion(pol.version) : pol.version) : "v1.0";

  return `
    <div class="overlay-backdrop" data-action="close-modal-backdrop">
      <div class="modal-box" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h2>${escapeHtml(pol ? `${t("releaseNewVersionBtn")}: ${pol.docCode}` : t("addPolicyBtn"))}</h2>
          <button type="button" class="btn btn-ghost btn-sm" data-action="close-modal">✕</button>
        </div>
        <form id="policy-form" data-id="${escapeHtml(pol?.id || "")}">
          <div class="modal-body">
            <div class="form-grid">
              <div class="form-field">
                <label>${escapeHtml(t("docCodeLabel"))} *</label>
                <input name="docCode" class="mono" value="${escapeHtml(nextCode)}" required />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("version"))} *</label>
                <input name="version" class="mono" value="${escapeHtml(versionVal)}" required />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("categoryLabel"))}</label>
                <select name="category">
                  ${["hr", "safeguarding", "admin_sop", "template"]
                    .map((c) => `<option value="${c}" ${(pol?.category || "hr") === c ? "selected" : ""}>${escapeHtml(t(`pol_${c}`))}</option>`)
                    .join("")}
                </select>
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("department"))}</label>
                <select name="department">
                  ${["hr", "admin", "primary", "secondary", "kindergarten", "finance"]
                    .map((d) => `<option value="${d}" ${(pol?.department || "hr") === d ? "selected" : ""}>${escapeHtml(t(`dept_${d}`))}</option>`)
                    .join("")}
                </select>
              </div>
              <div class="form-field full">
                <label>${escapeHtml(t("titleEn"))} *</label>
                <input name="titleEn" value="${escapeHtml(pol?.titleEn || "")}" required />
              </div>
              <div class="form-field full">
                <label>${escapeHtml(t("titleKm"))}</label>
                <input name="titleKm" value="${escapeHtml(pol?.titleKm || "")}" />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("effectiveDate"))}</label>
                <input name="effectiveDate" type="date" value="${escapeHtml(pol?.effectiveDate || todayISO())}" />
              </div>
              <div class="form-field">
                <label>${escapeHtml(t("nextReviewDate"))}</label>
                <input name="nextReviewDate" type="date" value="${escapeHtml(pol?.nextReviewDate || todayISO(365))}" />
              </div>
              <div class="form-field full">
                <label>${escapeHtml(t("attachment"))}</label>
                <div class="file-drop">
                  <input name="file" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg" />
                  ${pol?.fileName ? `<div class="form-hint" style="margin-top:0.4rem;">Current: ${escapeHtml(pol.fileName)}</div>` : ""}
                </div>
              </div>
              <div class="form-field full">
                <label>${escapeHtml(t("summaryLabel"))}</label>
                <textarea name="summary" rows="3">${escapeHtml(pol?.summary || "")}</textarea>
              </div>
              <div class="form-field full">
                <label style="display:flex; align-items:center; gap:0.5rem; font-weight:500; cursor:pointer;">
                  <input type="checkbox" name="submitForApproval" ${!can(snap.user, "approveDocs") ? "checked" : ""} style="width:auto;" />
                  <span>${escapeHtml(t("submitForApprovalCheck"))}</span>
                </label>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-action="close-modal">${escapeHtml(t("cancel"))}</button>
            <button type="submit" class="btn btn-primary">${escapeHtml(t("save"))}</button>
          </div>
        </form>
      </div>
    </div>
  `;
}
