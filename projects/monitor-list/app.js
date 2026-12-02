/*
 * Monitor List: portfolio demo of the main dashboard.
 * A vanilla JS port of the Next.js dashboard (device explorer, filters, summary,
 * table and phone cards). All changes are kept in memory and reset on reload.
 */
(function () {
  const sample = window.MONITOR_LIST_SAMPLE;
  if (!sample) return;

  const DEMO_SUPERVISOR = "Demo Supervisor";
  const STATUS_OPTIONS = [
    { value: "available", label: "Available" },
    { value: "signed_out", label: "Signed out" },
    { value: "continuous", label: "Continuous" },
    { value: "retired", label: "Retired" },
  ];
  const TYPE_LABELS = { gps: "GPS", monitor: "Gas monitor", "airport card": "Airport card", radio: "Radio" };

  const ICONS = {
    radio: '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>',
    monitor: '<path d="M12.8 19.6A2 2 0 1 0 14 16H2"/><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/><path d="M9.8 4.4A2 2 0 1 1 11 8H2"/>',
    "airport card": '<path d="M16 10h2"/><path d="M16 14h2"/><path d="M6.17 15a3 3 0 0 1 5.66 0"/><circle cx="9" cy="11" r="2"/><rect x="2" y="5" width="20" height="14" rx="2"/>',
    gps: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    unknown: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  };

  function icon(name, size) {
    const s = size || 16;
    return `<svg class="mlx-icon" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.unknown}</svg>`;
  }

  // ---------- state ----------
  const state = {
    devices: sample.devices.map((d) => ({ ...d })),
    query: "",
    types: new Set(),
    statuses: new Set(),
  };

  // ---------- helpers (ported from lib/due-date.ts and device-explorer.tsx) ----------
  function pad(n) {
    return String(n).padStart(2, "0");
  }
  function fmtDate(d) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
  function fmtDateTime(d) {
    return `${fmtDate(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  function todayStr() {
    return fmtDate(new Date());
  }
  function addDays(n) {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return fmtDate(d);
  }
  function daysBetween(fromStr, toStr) {
    const a = new Date(fromStr + "T00:00:00");
    const b = new Date(toStr + "T00:00:00");
    return Math.round((b - a) / 86400000);
  }
  function isOverdue(d) {
    return d.status === "signed_out" && !!d.dueDate && d.dueDate < todayStr();
  }
  function escapeHtml(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }
  function typeLabel(type) {
    const t = type.toLowerCase();
    return TYPE_LABELS[t] || t.charAt(0).toUpperCase() + t.slice(1);
  }
  function statusLabel(status) {
    return (STATUS_OPTIONS.find((s) => s.value === status) || {}).label || status;
  }

  function matchesFilter(device) {
    const typeOk = state.types.size === 0 || state.types.has(device.type.toLowerCase());
    const statusOk = state.statuses.size === 0 ? device.status !== "retired" : state.statuses.has(device.status);
    return typeOk && statusOk;
  }
  function matchesSearch(device) {
    const needle = state.query.replace(/\s+/g, "").toLowerCase();
    if (!needle) return true;
    return `${device.serialNumber}${device.assignedTo ?? ""}`.replace(/\s+/g, "").toLowerCase().includes(needle);
  }
  function visibleDevices() {
    return state.devices
      .filter((d) => matchesFilter(d) && matchesSearch(d))
      .sort((a, b) => a.serialNumber.localeCompare(b.serialNumber));
  }
  function deriveTypeOptions() {
    return [...new Set(state.devices.map((d) => d.type.toLowerCase()))].sort();
  }

  // ---------- DOM refs ----------
  const $ = (sel) => document.querySelector(sel);
  const els = {
    summary: $("#mlxSummary"),
    tbody: $("#mlxTbody"),
    cards: $("#mlxCards"),
    count: $("#mlxCount"),
    search: $("#mlxSearch"),
    filterBtn: $("#mlxFilterBtn"),
    filterBadge: $("#mlxFilterBadge"),
    filterPanel: $("#mlxFilterPanel"),
    filterTypes: $("#mlxFilterTypes"),
    filterStatuses: $("#mlxFilterStatuses"),
    filterClear: $("#mlxFilterClear"),
    dueBtn: $("#mlxDueBtn"),
    dueBadge: $("#mlxDueBadge"),
    duePanel: $("#mlxDuePanel"),
    dueList: $("#mlxDueList"),
    exportBtn: $("#mlxExportBtn"),
    assignDialog: $("#mlxAssignDialog"),
    assignForm: $("#mlxAssignForm"),
    assignTitle: $("#mlxAssignTitle"),
    assignName: $("#mlxAssignName"),
    assignDue: $("#mlxAssignDue"),
    assignContinuous: $("#mlxAssignContinuous"),
    employeeList: $("#mlxEmployees"),
    returnDialog: $("#mlxReturnDialog"),
    returnText: $("#mlxReturnText"),
    returnConfirm: $("#mlxReturnConfirm"),
    toast: $("#mlxToast"),
  };

  // ---------- rendering ----------
  function statusBadge(status) {
    return `<span class="mlx-badge mlx-badge--${status}">${statusLabel(status)}</span>`;
  }

  function actionButton(d) {
    if (d.status === "available") return `<button type="button" class="mlx-btn mlx-btn--dark mlx-btn--sm" data-action="assign" data-id="${d.id}">Assign</button>`;
    if (d.status === "retired") return `<button type="button" class="mlx-btn mlx-btn--outline mlx-btn--sm" data-action="unretire" data-id="${d.id}">Unretire</button>`;
    return `<button type="button" class="mlx-btn mlx-btn--outline mlx-btn--sm" data-action="return" data-id="${d.id}">Return</button>`;
  }

  function typeCell(d) {
    const t = d.type.toLowerCase();
    return `<span class="mlx-type">${icon(ICONS[t] ? t : "unknown")}${escapeHtml(typeLabel(t))}</span>`;
  }

  function signedOutCell(d) {
    if (!d.signedOutAt) return `<span class="mlx-muted">—</span>`;
    return `<span class="mlx-muted">${escapeHtml(d.signedOutAt)}</span><span class="mlx-sub">by ${escapeHtml(d.assignedBy)}</span>`;
  }

  function dueCell(d) {
    if (!d.dueDate) return `<span class="mlx-muted">—</span>`;
    return isOverdue(d)
      ? `<span class="mlx-overdue">${escapeHtml(d.dueDate)}</span>`
      : `<span class="mlx-muted">${escapeHtml(d.dueDate)}</span>`;
  }

  function renderSummary() {
    const byType = new Map();
    state.devices.forEach((d) => {
      if (d.status === "retired") return;
      const t = d.type.toLowerCase();
      if (!byType.has(t)) byType.set(t, { available: 0, out: 0 });
      const c = byType.get(t);
      if (d.status === "available") c.available++;
      else c.out++;
    });
    els.summary.innerHTML = [...byType.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(
        ([t, c]) => `<div class="mlx-summary-item">
          <span class="mlx-summary-type">${icon(ICONS[t] ? t : "unknown")}${escapeHtml(typeLabel(t))}</span>
          <span><span class="mlx-green">${c.available} available</span> <span class="mlx-muted">·</span> <span class="mlx-amber">${c.out} out</span></span>
        </div>`
      )
      .join("");
  }

  function renderTable(list) {
    if (list.length === 0) {
      els.tbody.innerHTML = `<tr><td colspan="8" class="mlx-empty">No devices match.</td></tr>`;
      els.cards.innerHTML = `<p class="mlx-empty">No devices match.</p>`;
      return;
    }
    els.tbody.innerHTML = list
      .map(
        (d) => `<tr>
          <td class="mlx-mono">${escapeHtml(d.serialNumber)}</td>
          <td>${typeCell(d)}</td>
          <td>${statusBadge(d.status)}</td>
          <td>${d.assignedTo ? escapeHtml(d.assignedTo) : '<span class="mlx-muted">—</span>'}</td>
          <td><div class="mlx-stack">${signedOutCell(d)}</div></td>
          <td>${dueCell(d)}</td>
          <td class="mlx-notes" title="${escapeHtml(d.notes || "")}">${d.notes ? escapeHtml(d.notes) : '<span class="mlx-muted">—</span>'}</td>
          <td class="mlx-right">${actionButton(d)}</td>
        </tr>`
      )
      .join("");

    els.cards.innerHTML = list
      .map((d) => {
        const rows = [
          ["Assigned to", d.assignedTo ? escapeHtml(d.assignedTo) : "—"],
          ["Signed out", d.signedOutAt ? escapeHtml(d.signedOutAt) : "—"],
          ["Assigned by", d.assignedBy ? escapeHtml(d.assignedBy) : "—"],
          ["Due back", dueCell(d)],
          ["Notes", d.notes ? escapeHtml(d.notes) : "—"],
        ];
        return `<article class="mlx-card">
          <div class="mlx-card-top"><span class="mlx-mono">${escapeHtml(d.serialNumber)}</span>${statusBadge(d.status)}</div>
          <div class="mlx-card-type">${typeCell(d)}</div>
          <dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
          <div class="mlx-card-action">${actionButton(d).replace("mlx-btn--sm", "mlx-btn--block")}</div>
        </article>`;
      })
      .join("");
  }

  function renderFilterPanel() {
    const toggle = (group, value, label, active) =>
      `<button type="button" class="mlx-toggle${active ? " is-on" : ""}" data-group="${group}" data-value="${escapeHtml(value)}" aria-pressed="${active}">${escapeHtml(label)}</button>`;
    els.filterTypes.innerHTML = deriveTypeOptions()
      .map((t) => toggle("type", t, typeLabel(t), state.types.has(t)))
      .join("");
    els.filterStatuses.innerHTML = STATUS_OPTIONS.map((s) => toggle("status", s.value, s.label, state.statuses.has(s.value))).join("");
    const n = state.types.size + state.statuses.size;
    els.filterBadge.textContent = n;
    els.filterBadge.hidden = n === 0;
    els.filterClear.hidden = n === 0;
  }

  function dueSoonDevices() {
    const limit = addDays(7);
    return state.devices
      .filter((d) => d.status === "signed_out" && d.dueDate && d.dueDate <= limit)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }

  function renderDuePanel() {
    const list = dueSoonDevices();
    const overdueCount = list.filter(isOverdue).length;
    els.dueBadge.textContent = overdueCount;
    els.dueBadge.hidden = overdueCount === 0;
    if (list.length === 0) {
      els.dueList.innerHTML = `<p class="mlx-empty">Nothing due in the next 7 days.</p>`;
      return;
    }
    const today = todayStr();
    els.dueList.innerHTML = list
      .map((d) => {
        const diff = daysBetween(today, d.dueDate);
        let when, cls = "";
        if (diff < 0) {
          when = `Overdue by ${-diff} day${diff === -1 ? "" : "s"}`;
          cls = " is-overdue";
        } else if (diff === 0) {
          when = "Due today";
          cls = " is-soon";
        } else if (diff === 1) {
          when = "Due tomorrow";
          cls = " is-soon";
        } else when = `Due in ${diff} days`;
        return `<div class="mlx-due-item${cls}">
          <div>
            <div><span class="mlx-mono">${escapeHtml(d.serialNumber)}</span> <span class="mlx-muted">· ${escapeHtml(typeLabel(d.type))}</span></div>
            <div class="mlx-sub">Signed out to ${escapeHtml(d.assignedTo)}</div>
            <div class="mlx-due-when">${when}</div>
          </div>
          <button type="button" class="mlx-btn mlx-btn--outline mlx-btn--sm" data-action="return" data-id="${d.id}">Return</button>
        </div>`;
      })
      .join("");
  }

  function render() {
    const list = visibleDevices();
    renderSummary();
    renderTable(list);
    renderFilterPanel();
    renderDuePanel();
    els.count.textContent = `${list.length} device${list.length === 1 ? "" : "s"} shown`;
  }

  // ---------- toast ----------
  let toastTimer;
  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("is-visible"), 2600);
  }

  // ---------- popovers ----------
  function setPopover(panel, btn, open) {
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
  }
  function closePopovers() {
    setPopover(els.filterPanel, els.filterBtn, false);
    setPopover(els.duePanel, els.dueBtn, false);
  }

  els.filterBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = els.filterPanel.hidden;
    closePopovers();
    setPopover(els.filterPanel, els.filterBtn, open);
  });
  els.dueBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = els.duePanel.hidden;
    closePopovers();
    setPopover(els.duePanel, els.dueBtn, open);
  });
  document.addEventListener("click", (e) => {
    // composedPath is captured at dispatch, so it still works after a toggle re-renders the panel
    const path = e.composedPath();
    if (!path.includes(els.filterPanel) && !path.includes(els.duePanel)) closePopovers();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePopovers();
  });

  els.filterPanel.addEventListener("click", (e) => {
    const btn = e.target.closest(".mlx-toggle");
    if (!btn) return;
    const set = btn.dataset.group === "type" ? state.types : state.statuses;
    const v = btn.dataset.value;
    set.has(v) ? set.delete(v) : set.add(v);
    render();
  });
  els.filterClear.addEventListener("click", () => {
    state.types.clear();
    state.statuses.clear();
    render();
  });

  els.search.addEventListener("input", () => {
    state.query = els.search.value;
    render();
  });

  // ---------- actions ----------
  let pendingId = null;
  const findDevice = (id) => state.devices.find((d) => d.id === id);

  function openAssign(d) {
    pendingId = d.id;
    els.assignTitle.textContent = `Assign ${d.serialNumber} (${typeLabel(d.type)})`;
    els.assignName.value = "";
    els.assignDue.value = addDays(14);
    els.assignDue.min = todayStr();
    els.assignDue.disabled = false;
    els.assignContinuous.checked = false;
    els.assignDialog.showModal();
    els.assignName.focus();
  }

  function openReturn(d) {
    pendingId = d.id;
    els.returnText.textContent = `Mark ${d.serialNumber} as returned from ${d.assignedTo}?`;
    els.returnDialog.showModal();
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn || !btn.closest(".mlx")) return;
    const d = findDevice(btn.dataset.id);
    if (!d) return;
    closePopovers();
    if (btn.dataset.action === "assign") openAssign(d);
    else if (btn.dataset.action === "return") openReturn(d);
    else if (btn.dataset.action === "unretire") {
      d.status = "available";
      render();
      toast(`${d.serialNumber} is back in service.`);
    }
  });

  els.assignContinuous.addEventListener("change", () => {
    els.assignDue.disabled = els.assignContinuous.checked;
  });

  els.assignForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = findDevice(pendingId);
    const name = els.assignName.value.trim();
    if (!d || !name) return;
    const continuous = els.assignContinuous.checked;
    d.status = continuous ? "continuous" : "signed_out";
    d.assignedTo = name;
    d.assignedBy = DEMO_SUPERVISOR;
    d.signedOutAt = fmtDateTime(new Date());
    if (continuous) delete d.dueDate;
    else d.dueDate = els.assignDue.value || addDays(14);
    els.assignDialog.close();
    render();
    toast(`${d.serialNumber} signed out to ${name}.`);
  });

  els.returnConfirm.addEventListener("click", () => {
    const d = findDevice(pendingId);
    if (!d) return;
    const who = d.assignedTo;
    d.status = "available";
    delete d.assignedTo;
    delete d.assignedBy;
    delete d.signedOutAt;
    delete d.dueDate;
    els.returnDialog.close();
    render();
    toast(`${d.serialNumber} returned from ${who}.`);
  });

  document.querySelectorAll(".mlx-dialog").forEach((dlg) => {
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
    });
    dlg.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => dlg.close()));
  });

  document.querySelectorAll("[data-demo-only]").forEach((b) =>
    b.addEventListener("click", () => toast(b.dataset.demoOnly))
  );

  // ---------- CSV export of the visible rows ----------
  els.exportBtn.addEventListener("click", () => {
    const cols = ["Serial number", "Type", "Status", "Assigned to", "Signed out at", "Assigned by", "Due back", "Notes"];
    const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [cols.map(q).join(",")].concat(
      visibleDevices().map((d) =>
        [d.serialNumber, typeLabel(d.type), statusLabel(d.status), d.assignedTo, d.signedOutAt, d.assignedBy, d.dueDate, d.notes].map(q).join(",")
      )
    );
    const blob = new Blob([lines.join("\r\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `devices-${todayStr()}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast("Exported the rows currently shown to CSV.");
  });

  // employee suggestions for the assign dialog
  els.employeeList.innerHTML = sample.employees.map((n) => `<option value="${escapeHtml(n)}"></option>`).join("");

  render();
})();
