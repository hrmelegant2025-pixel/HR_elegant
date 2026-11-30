/**
 * HR Elegant — Shared Utilities
 */

import { t, bi } from "./i18n.js";

export function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatDate(isoStr) {
  if (!isoStr) return "—";
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return isoStr;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateTime(isoStr) {
  if (!isoStr) return "—";
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return isoStr;
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function todayISO(offsetDays = 0) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function daysUntil(isoDate) {
  if (!isoDate) return null;
  const target = new Date(isoDate + (isoDate.length === 10 ? "T00:00:00" : ""));
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function getExpiryInfo(isoDate) {
  if (!isoDate) {
    return { state: "none", days: null, badgeClass: "badge-neutral", label: t("exp_none") };
  }
  const days = daysUntil(isoDate);
  if (days === null) {
    return { state: "none", days: null, badgeClass: "badge-neutral", label: t("exp_none") };
  }
  if (days < 0) {
    return {
      state: "expired",
      days,
      badgeClass: "badge-danger",
      label: `${Math.abs(days)} ${t("daysOverdue")}`
    };
  }
  if (days === 0) {
    return {
      state: "critical",
      days: 0,
      badgeClass: "badge-danger",
      label: t("expiresToday")
    };
  }
  if (days <= 30) {
    return {
      state: "critical",
      days,
      badgeClass: "badge-warning",
      label: `${days} ${t("daysLeft")}`
    };
  }
  if (days <= 90) {
    return {
      state: "upcoming",
      days,
      badgeClass: "badge-info",
      label: `${days} ${t("daysLeft")}`
    };
  }
  return {
    state: "valid",
    days,
    badgeClass: "badge-success",
    label: `${days} ${t("daysLeft")}`
  };
}

export function statusBadgeClass(status) {
  switch (status) {
    case "approved":
    case "active":
      return "badge-success";
    case "pending":
    case "probation":
    case "on_leave":
      return "badge-warning";
    case "rejected":
    case "changes_requested":
    case "inactive":
      return "badge-danger";
    case "archived":
      return "badge-neutral";
    default:
      return "badge-info";
  }
}

export function priorityBadgeClass(prio) {
  if (prio === "urgent") return "badge-danger";
  if (prio === "confidential") return "badge-warning";
  return "badge-neutral";
}

export function generateId(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function generateRefNumber(prefix, typeCode, existingList = []) {
  const year = new Date().getFullYear();
  const base = `${prefix || "SCH"}-${typeCode}-${year}-`;
  let maxNum = 0;
  for (const item of existingList) {
    const ref = String(item.refNumber || item.docCode || "");
    if (ref.startsWith(base)) {
      const n = parseInt(ref.slice(base.length), 10);
      if (!Number.isNaN(n) && n > maxNum) maxNum = n;
    }
  }
  return `${base}${String(maxNum + 1).padStart(3, "0")}`;
}

export function bumpVersion(verStr = "v1.0") {
  const match = String(verStr).match(/^v?(\d+)\.(\d+)$/i);
  if (!match) return "v2.0";
  const major = parseInt(match[1], 10);
  const minor = parseInt(match[2], 10);
  return `v${major}.${minor + 1}`;
}

export function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "HR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatBytes(bytes) {
  if (!bytes || Number.isNaN(bytes)) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Export rows to CSV with UTF-8 BOM so Khmer Unicode displays cleanly in Microsoft Excel
 */
export function exportToCsv(filename, headers, rows) {
  const csvEscape = (cell) => {
    const str = cell === null || cell === undefined ? "" : String(cell);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const lines = [
    headers.map(csvEscape).join(","),
    ...rows.map((r) => r.map(csvEscape).join(","))
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Render and trigger browser print for an Official Document Routing / Cover Slip
 */
export function printDocumentSlip(doc, settings, auditTrail = []) {
  const root = document.getElementById("print-root");
  if (!root) return;
  const schoolEn = settings?.schoolNameEn || "Elegant International School";
  const schoolKm = settings?.schoolNameKm || "សាលាអន្តរជាតិ អេឡេហ្គែន";
  const title = bi(doc, "title") || doc.titleEn || doc.subjectEn || "";
  const subtitle = (doc.titleKm && doc.titleEn && doc.titleKm !== doc.titleEn)
    ? `${doc.titleEn} / ${doc.titleKm}`
    : title;

  root.innerHTML = `
    <div style="font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', sans-serif; color: #111827; max-width: 760px; margin: 0 auto;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom: 2px solid #14324c; padding-bottom: 14px; margin-bottom: 18px;">
        <div>
          <div style="font-size: 18px; font-weight: 700; color: #14324c;">${escapeHtml(schoolEn)}</div>
          <div style="font-size: 15px; font-weight: 600; color: #334155;">${escapeHtml(schoolKm)}</div>
          <div style="font-size: 11px; color: #64748b; margin-top: 3px;">ADMINISTRATION & HR DOCUMENT CONTROL SLIP / ស្លាកត្រួតពិនិត្យឯកសារ</div>
        </div>
        <div style="text-align:right;">
          <div style="font-family: monospace; font-size: 15px; font-weight: 700; border: 1.5px solid #14324c; padding: 6px 10px; border-radius: 6px;">
            ${escapeHtml(doc.refNumber || doc.docCode || "N/A")}
          </div>
          <div style="font-size: 11px; color: #64748b; margin-top: 4px;">Printed: ${escapeHtml(formatDateTime(new Date().toISOString()))}</div>
        </div>
      </div>

      <table style="width:100%; border-collapse: collapse; margin-bottom: 18px; font-size: 13px;">
        <tr>
          <td style="padding:8px; border:1px solid #cbd5e1; width:28%; background:#f8fafc; font-weight:600;">Document Title / កម្មវត្ថុ</td>
          <td style="padding:8px; border:1px solid #cbd5e1;">${escapeHtml(subtitle)}</td>
        </tr>
        <tr>
          <td style="padding:8px; border:1px solid #cbd5e1; background:#f8fafc; font-weight:600;">Module / Category</td>
          <td style="padding:8px; border:1px solid #cbd5e1;">${escapeHtml(doc.moduleLabel || doc.direction || doc.category || "Controlled Document")}</td>
        </tr>
        <tr>
          <td style="padding:8px; border:1px solid #cbd5e1; background:#f8fafc; font-weight:600;">Department / Owner</td>
          <td style="padding:8px; border:1px solid #cbd5e1;">${escapeHtml(doc.ownerLabel || doc.counterparty || doc.department || "—")}</td>
        </tr>
        <tr>
          <td style="padding:8px; border:1px solid #cbd5e1; background:#f8fafc; font-weight:600;">Status & Version</td>
          <td style="padding:8px; border:1px solid #cbd5e1;">${escapeHtml(t("status_" + (doc.status || "draft")))} (${escapeHtml(doc.version || "v1.0")})</td>
        </tr>
        <tr>
          <td style="padding:8px; border:1px solid #cbd5e1; background:#f8fafc; font-weight:600;">Date / Expiry</td>
          <td style="padding:8px; border:1px solid #cbd5e1;">${escapeHtml(formatDate(doc.date || doc.issueDate || doc.effectiveDate))} ${doc.expiryDate ? " → Expires: " + escapeHtml(formatDate(doc.expiryDate)) : ""}</td>
        </tr>
        <tr>
          <td style="padding:8px; border:1px solid #cbd5e1; background:#f8fafc; font-weight:600;">Remarks / Summary</td>
          <td style="padding:8px; border:1px solid #cbd5e1;">${escapeHtml(doc.remarks || doc.summary || "—")}</td>
        </tr>
      </table>

      <div style="font-size: 13px; font-weight: 700; margin-bottom: 8px; color: #14324c;">Audit & Approval Trail / ប្រវត្តិការអនុម័ត</div>
      <table style="width:100%; border-collapse: collapse; margin-bottom: 28px; font-size: 12px;">
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="text-align:left; padding:6px 8px; border:1px solid #cbd5e1;">Date/Time</th>
            <th style="text-align:left; padding:6px 8px; border:1px solid #cbd5e1;">User</th>
            <th style="text-align:left; padding:6px 8px; border:1px solid #cbd5e1;">Action</th>
            <th style="text-align:left; padding:6px 8px; border:1px solid #cbd5e1;">Remarks</th>
          </tr>
        </thead>
        <tbody>
          ${
            auditTrail.length > 0
              ? auditTrail
                  .map(
                    (a) => `
                  <tr>
                    <td style="padding:6px 8px; border:1px solid #cbd5e1;">${escapeHtml(formatDateTime(a.timestamp))}</td>
                    <td style="padding:6px 8px; border:1px solid #cbd5e1;">${escapeHtml(a.actorName)}</td>
                    <td style="padding:6px 8px; border:1px solid #cbd5e1;">${escapeHtml(a.action)}</td>
                    <td style="padding:6px 8px; border:1px solid #cbd5e1;">${escapeHtml(a.note || "—")}</td>
                  </tr>`
                  )
                  .join("")
              : `<tr><td colspan="4" style="padding:8px; border:1px solid #cbd5e1; text-align:center;">No approval entries recorded yet.</td></tr>`
          }
        </tbody>
      </table>

      <div style="display:grid; grid-template-columns: 1fr 1fr 1fr; gap: 24px; margin-top: 36px; text-align:center; font-size: 12px;">
        <div>
          <div style="border-bottom: 1px solid #475569; height: 48px; margin-bottom: 6px;"></div>
          <strong>Prepared By / រៀបចំដោយ</strong>
        </div>
        <div>
          <div style="border-bottom: 1px solid #475569; height: 48px; margin-bottom: 6px;"></div>
          <strong>Reviewed By (HR / Admin)</strong>
        </div>
        <div>
          <div style="border-bottom: 1px solid #475569; height: 48px; margin-bottom: 6px;"></div>
          <strong>Approved By (Principal)</strong>
        </div>
      </div>
    </div>
  `;
  root.classList.remove("hidden");
  window.print();
  setTimeout(() => {
    root.classList.add("hidden");
    root.innerHTML = "";
  }, 500);
}
