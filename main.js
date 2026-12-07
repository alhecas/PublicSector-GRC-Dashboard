'use strict';

const state = {
  catalog: null,
  profile: 'all',
  search: '',
  status: 'all',
  activeSection: 'overview',
  activeTabKey: null,
  activeRegulation: null,
  dark: false,
  audit: []
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[char]));
const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, Number(value) || 0));

function allRegulations() {
  return Object.entries(state.catalog?.regulations || {});
}

function visibleRegulations() {
  const query = state.search.trim().toLowerCase();
  return allRegulations().filter(([key, reg]) => {
    const profileMatch = state.profile === 'all' || reg.profiles.includes('all') || reg.profiles.includes(state.profile);
    const text = `${key} ${reg.name} ${reg.short} ${reg.category}`.toLowerCase();
    const searchMatch = !query || text.includes(query);
    const score = regulationScore(reg);
    const statusMatch = state.status === 'all' || score.status === state.status;
    return profileMatch && searchMatch && statusMatch;
  });
}

function evaluateKpi(kpi) {
  const value = Number(kpi.value);
  const target = Number(kpi.targetValue);
  const distance = kpi.direction === 'lower_is_better' ? value - target : target - value;
  const normalized = kpi.direction === 'lower_is_better'
    ? target <= 0 ? 0 : (target / Math.max(value, target)) * 100
    : target <= 0 ? 100 : (value / target) * 100;
  const gap = Math.max(0, distance);
  const status = gap === 0 || gap <= Number(kpi.warningThreshold || 10) ? 'good'
    : gap <= Number(kpi.criticalThreshold || 25) ? 'warning' : 'critical';
  return { value, target, distance, gap, progress: clamp(normalized), status };
}

function regulationScore(reg) {
  const evaluations = (reg.kpis || []).map(evaluateKpi);
  const score = evaluations.length ? evaluations.reduce((sum, item) => sum + item.progress, 0) / evaluations.length : 0;
  const critical = evaluations.filter((item) => item.status === 'critical').length;
  const warning = evaluations.filter((item) => item.status === 'warning').length;
  const status = critical ? 'critical' : warning ? 'warning' : 'good';
  return { score, status, critical, warning, evaluations };
}

function overallScore(entries) {
  if (!entries.length) return { score: 0, critical: 0, warning: 0 };
  const scores = entries.map(([, reg]) => regulationScore(reg));
  return {
    score: scores.reduce((sum, item) => sum + item.score, 0) / scores.length,
    critical: scores.reduce((sum, item) => sum + item.critical, 0),
    warning: scores.reduce((sum, item) => sum + item.warning, 0)
  };
}

function statusLabel(status) {
  return status === 'good' ? 'Gut' : status === 'warning' ? 'Prüfen' : 'Kritisch';
}

function statusClass(status) {
  return status === 'good' ? 'status-good' : status === 'warning' ? 'status-warning' : 'status-critical';
}

function formatValue(value, unit) {
  return `${Number.isInteger(Number(value)) ? Number(value) : Number(value).toFixed(1)}${unit || ''}`;
}

function renderSummary(entries) {
  const summary = overallScore(entries);
  $('#overallScore').textContent = `${Math.round(summary.score)}%`;
  $('#criticalCount').textContent = summary.critical;
  $('#warningCount').textContent = summary.warning;
  $('#regulationCount').textContent = entries.length;
  $('#scoreSubtext').textContent = `Dynamisch aus ${entries.reduce((sum, [, reg]) => sum + reg.kpis.length, 0)} KPIs berechnet`;
}

function renderOverview(entries) {
  const container = $('#complianceOverview');
  container.replaceChildren();
  if (!entries.length) {
    container.innerHTML = '<div class="alert alert-info">Keine Regelwerke entsprechen den aktuellen Filtern.</div>';
    return;
  }
  entries.forEach(([key, reg]) => {
    const result = regulationScore(reg);
    const button = document.createElement('button');
    button.className = 'compliance-item';
    button.type = 'button';
    button.dataset.regulation = key;
    button.innerHTML = `<span class="compliance-item-top"><span><span class="compliance-label">${esc(reg.short)}</span><br><span class="compliance-category">${esc(reg.category)}</span></span><span class="badge-status ${statusClass(result.status)}">${statusLabel(result.status)}</span></span><span class="compliance-value">${Math.round(result.score)}%</span><span class="progress-bar" aria-hidden="true"><span class="progress-fill fill-${result.status}" style="width:${clamp(result.score)}%"></span></span>`;
    container.appendChild(button);
  });
}

function renderAlerts(entries) {
  const container = $('#alertsContainer');
  const alerts = [];
  entries.forEach(([key, reg]) => {
    reg.kpis.forEach((kpi) => {
      const evaluation = evaluateKpi(kpi);
      if (evaluation.status !== 'good') alerts.push({ key, reg, kpi, evaluation });
    });
  });
  alerts.sort((a, b) => b.evaluation.gap - a.evaluation.gap);
  container.innerHTML = alerts.length ? alerts.slice(0, 20).map(({ key, reg, kpi, evaluation }) => `<div class="alert ${evaluation.status === 'critical' ? 'alert-critical' : 'alert-warning'}"><strong>${esc(reg.short)} · ${esc(kpi.name)}</strong><br><span>${formatValue(kpi.value, kpi.unit)} gegenüber Ziel ${formatValue(kpi.targetValue, kpi.unit)}. ${esc(kpi.regulation)}</span><br><button class="btn btn-secondary" type="button" data-kpi="${esc(key)}::${esc(kpi.id)}">Details öffnen</button></div>`).join('') : '<div class="alert alert-info">Keine kritischen oder warnenden Maßnahmen im aktuellen Filter.</div>';
}

function renderTabs(entries) {
  const tabs = $('#regulationTabs');
  const contents = $('#tabContents');
  tabs.replaceChildren();
  contents.replaceChildren();
  const activeKey = entries.some(([key]) => key === state.activeTabKey) ? state.activeTabKey : (entries[0] ? entries[0][0] : null);
  entries.forEach(([key, reg]) => {
    const result = regulationScore(reg);
    const tab = document.createElement('button');
    tab.className = `tab ${key === activeKey ? 'active' : ''}`;
    tab.type = 'button';
    tab.dataset.tab = key;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-selected', String(key === activeKey));
    tab.textContent = reg.short;
    tabs.appendChild(tab);

    const content = document.createElement('div');
    content.className = `tab-content ${key === activeKey ? 'active' : ''}`;
    content.id = `content-${key}`;
    content.setAttribute('role', 'tabpanel');
    content.innerHTML = `<div class="card-header"><div><h3 class="card-title">${esc(reg.name)}</h3><span class="compliance-category">${esc(reg.version)} · ${esc(reg.authority)}</span></div><span class="badge-status ${statusClass(result.status)}">${Math.round(result.score)}% · ${statusLabel(result.status)}</span></div><p>${esc(reg.governance)} · Owner: ${esc(reg.owner)}</p><div class="grid">${reg.kpis.map((kpi) => renderKpiCard(key, kpi)).join('')}</div>`;
    contents.appendChild(content);
  });
  if (!entries.length) contents.innerHTML = '<div class="alert alert-info">Keine KPI-Daten für den aktuellen Filter.</div>';
}

function renderKpiCard(key, kpi) {
  const result = evaluateKpi(kpi);
  const crosswalk = kpi.controlId ? `<span class="badge-crosswalk">Gemeinsame Kontrolle: ${esc(kpi.controlId)}</span>` : '';
  return `<button class="card" type="button" data-kpi="${esc(key)}::${esc(kpi.id)}"><span class="card-header"><span class="card-title">${esc(kpi.name)}</span><span class="badge-status ${statusClass(result.status)}">${statusLabel(result.status)}</span></span><span class="kpi-value">${formatValue(kpi.value, kpi.unit)}</span><span class="kpi-target"><span>Ziel: ${formatValue(kpi.targetValue, kpi.unit)}</span><span>${kpi.direction === 'lower_is_better' ? 'niedriger ist besser' : 'höher ist besser'}</span></span><span class="progress-bar" role="progressbar" aria-valuenow="${Math.round(result.progress)}" aria-valuemin="0" aria-valuemax="100" aria-label="Zielerreichung"><span class="progress-fill fill-${result.status}" style="width:${result.progress}%"></span></span>${crosswalk}</button>`;
}

function renderRisk(entries) {
  const rows = entries.map(([key, reg]) => {
    const result = regulationScore(reg);
    return `<tr><td>${esc(reg.short)}</td><td>${Math.round(result.score)}%</td><td>${esc(reg.owner)}</td><td>${esc(reg.governance)}</td><td><span class="badge-status ${statusClass(result.status)}">${statusLabel(result.status)}</span></td><td><button class="btn btn-secondary" type="button" data-regulation="${esc(key)}">KPIs</button></td></tr>`;
  }).join('');
  $('#riskContainer').innerHTML = `<div class="table-wrapper"><table><caption class="sr-only">Risikostatus nach Regelwerk</caption><thead><tr><th>Regelwerk</th><th>Score</th><th>Owner</th><th>Governance</th><th>Status</th><th>Aktion</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function renderCrosswalk() {
  const rows = (state.catalog.sharedControls || []).map((control) => `<tr><td><strong>${esc(control.id)}</strong><br>${esc(control.name)}</td><td>${esc(control.domain)}</td><td>${esc(control.description)}</td><td>${control.linkedKpis.map(esc).join(', ')}</td></tr>`).join('');
  $('#crosswalkContainer').innerHTML = `<div class="table-wrapper"><table><caption class="sr-only">Gemeinsame Kontrollen und zugeordnete KPIs</caption><thead><tr><th>Kontrolle</th><th>Domäne</th><th>Nachweis / Erwartung</th><th>Verknüpfte KPIs</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function renderAudit() {
  const rows = state.audit.slice().reverse().map((entry) => `<tr><td>${esc(entry.timestamp)}</td><td>${esc(entry.action)}</td><td>${esc(entry.target)}</td><td>${esc(entry.reason)}</td></tr>`).join('');
  $('#auditContainer').innerHTML = rows ? `<div class="table-wrapper"><table><caption class="sr-only">Audit-Trail</caption><thead><tr><th>Zeitpunkt</th><th>Aktion</th><th>Objekt</th><th>Begründung</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<div class="alert alert-info">Noch keine Änderungen in dieser Sitzung.</div>';
}

function renderAll() {
  const entries = visibleRegulations();
  renderSummary(entries);
  renderOverview(entries);
  renderAlerts(entries);
  renderTabs(entries);
  renderRisk(entries);
  renderCrosswalk();
  renderAudit();
  populateSidebar(entries);
}

function populateSidebar(entries) {
  const top = [...entries].sort((a, b) => regulationScore(a[1]).score - regulationScore(b[1]).score).slice(0, 3);
  $('#sidebarRegulations').innerHTML = top.length ? top.map(([key, reg]) => `<button class="sidebar-item" type="button" data-regulation="${esc(key)}"><span><span class="sidebar-status-dot ${statusClass(regulationScore(reg).status).replace('status-', 'status-dot-')}"></span>${esc(reg.short)}</span><span class="sidebar-value">${Math.round(regulationScore(reg).score)}%</span></button>`).join('') : '<span class="compliance-category">Keine Treffer</span>';
}

function showSection(section) {
  state.activeSection = section;
  $$('.section').forEach((item) => { item.hidden = item.id !== `${section}Section`; });
  $$('.sidebar-item[data-section]').forEach((item) => item.classList.toggle('active', item.dataset.section === section));
}

function openKpiModal(key, kpiId) {
  const reg = state.catalog.regulations[key];
  const kpi = reg?.kpis.find((item) => item.id === kpiId);
  if (!kpi) return;
  state.activeRegulation = { key, kpiId };
  const result = evaluateKpi(kpi);
  const crosswalkCheckbox = kpi.controlId
    ? `<p style="margin-top:8px;"><label><input id="syncCrosswalk" type="checkbox" checked> Kontroll-Synchronisation aktivieren (alle verknüpften KPIs unter <strong>${esc(kpi.controlId)}</strong> automatisch mitaktualisieren)</label></p>`
    : '';
  $('#modalTitle').textContent = `${reg.name} · ${kpi.name}`;
  $('#modalBody').innerHTML = `<div class="regulatory-section"><h4>Berechnung</h4><p><strong>Ist:</strong> ${formatValue(kpi.value, kpi.unit)}. <strong>Ziel:</strong> ${formatValue(kpi.targetValue, kpi.unit)}. <strong>Richtung:</strong> ${kpi.direction === 'lower_is_better' ? 'niedriger ist besser' : 'höher ist besser'}.</p><p><strong>Normierter Fortschritt:</strong> ${Math.round(result.progress)}%. <strong>Effektive Lücke:</strong> ${formatValue(result.gap, kpi.unit)}. <strong>Status:</strong> <span class="badge-status ${statusClass(result.status)}">${statusLabel(result.status)}</span></p></div><div class="regulatory-section"><h4>Regulatorischer Bezug</h4><p>${esc(kpi.regulation)}</p><p><strong>Gemeinsame Kontrolle:</strong> ${esc(kpi.controlId || 'Keine gemeinsame Kontrolle hinterlegt')}</p></div><div class="regulatory-section"><h4>Aktualisierung der Nachweisdaten</h4><div class="kpi-editor-grid"><div class="control-group"><label for="editValue">Neuer Wert (${esc(kpi.unit)})</label><input id="editValue" class="input-control" type="number" step="0.1" value="${esc(kpi.value)}"></div><div class="control-group"><label for="editReason">Begründung / Evidenzhinweis</label><input id="editReason" class="input-control" type="text" placeholder="z. B. Audit 2026-Q2, Nachweis-ID ..."></div><button id="saveKpi" class="btn" type="button">Speichern</button></div>${crosswalkCheckbox}</div><div class="regulatory-section"><h4>Implementierungsplan (5 Phasen)</h4><ol>${(reg.implementationSteps || []).map((step) => `<li>${esc(step)}</li>`).join('')}</ol></div>`;
  $('#kpiModal').classList.add('active');
  $('#kpiModal').setAttribute('aria-hidden', 'false');
  $('#saveKpi').addEventListener('click', saveKpi);
  $('#modalClose').focus();
}

function saveKpi() {
  const { key, kpiId } = state.activeRegulation || {};
  const kpi = state.catalog.regulations[key]?.kpis.find((item) => item.id === kpiId);
  const value = Number($('#editValue').value);
  const reason = $('#editReason').value.trim();
  const syncCrosswalk = $('#syncCrosswalk') ? $('#syncCrosswalk').checked : true;
  if (!kpi || !Number.isFinite(value) || !reason) {
    $('#editReason').setCustomValidity('Wert und Begründung sind erforderlich.');
    $('#editReason').reportValidity();
    return;
  }
  const oldValue = kpi.value;
  kpi.value = value;
  const syncedTargets = [`${key}/${kpiId} (${oldValue} -> ${value})`];

  if (syncCrosswalk && kpi.controlId) {
    allRegulations().forEach(([regKey, reg]) => {
      reg.kpis.forEach((otherKpi) => {
        if (otherKpi.id !== kpiId && otherKpi.controlId === kpi.controlId && otherKpi.unit === kpi.unit) {
          const prev = otherKpi.value;
          otherKpi.value = value;
          syncedTargets.push(`${regKey}/${otherKpi.id} (${prev} -> ${value})`);
        }
      });
    });
  }

  state.audit.push({
    timestamp: new Date().toISOString(),
    action: kpi.controlId && syncedTargets.length > 1 ? `Kontroll-Sync (${kpi.controlId})` : 'KPI aktualisiert',
    target: syncedTargets.join(', '),
    reason
  });
  persist();
  closeModal();
  renderAll();
}

function closeModal() {
  $('#kpiModal').classList.remove('active');
  $('#kpiModal').setAttribute('aria-hidden', 'true');
  state.activeRegulation = null;
}

function persist() {
  try { localStorage.setItem('public-sector-grc-state-v2', JSON.stringify({ catalog: state.catalog, audit: state.audit, dark: state.dark })); } catch (error) { console.warn('Lokale Speicherung nicht verfügbar.', error); }
}

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem('public-sector-grc-state-v2') || 'null');
    if (saved?.catalog?.regulations) state.catalog = saved.catalog;
    if (Array.isArray(saved?.audit)) state.audit = saved.audit;
    if (typeof saved?.dark === 'boolean') state.dark = saved.dark;
  } catch (error) { console.warn('Gespeicherter Zustand konnte nicht geladen werden.', error); }
}

function download(filename, content, type) {
  const blob = new Blob([content], { type });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

function exportJson() { download('grc-dashboard-state.json', JSON.stringify({ catalog: state.catalog, audit: state.audit }, null, 2), 'application/json'); }
function exportCsv() {
  const rows = [['regulation', 'kpi', 'value', 'unit', 'targetValue', 'direction', 'progress', 'status']];
  allRegulations().forEach(([key, reg]) => reg.kpis.forEach((kpi) => { const result = evaluateKpi(kpi); rows.push([key, kpi.name, kpi.value, kpi.unit, kpi.targetValue, kpi.direction, result.progress.toFixed(1), result.status]); }));
  download('grc-dashboard-kpis.csv', rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(';')).join('\n'), 'text/csv;charset=utf-8');
}

function importJson(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      if (!imported.catalog?.regulations || !imported.catalog?.sharedControls) throw new Error('Katalogstruktur unvollständig.');
      state.catalog = imported.catalog;
      state.audit = Array.isArray(imported.audit) ? imported.audit : [];
      state.audit.push({ timestamp: new Date().toISOString(), action: 'Katalog importiert', target: 'Gesamtkatalog', reason: file.name });
      persist();
      renderAll();
    } catch (error) { alert(`Import abgebrochen: ${error.message}`); }
  };
  reader.readAsText(file);
}

async function loadCatalog() {
  restore();
  if (state.catalog) return;
  try {
    const response = await fetch('regulations-catalog.json', { cache: 'no-store' });
    if (response.ok) {
      state.catalog = await response.json();
      return;
    }
  } catch (err) {
    // Fallback auf eingebetteten Katalog für file:// oder Sandbox-Vorschau
  }
  if (window.DEFAULT_GRC_CATALOG) {
    state.catalog = JSON.parse(JSON.stringify(window.DEFAULT_GRC_CATALOG));
    return;
  }
  throw new Error('Katalog konnte weder über regulations-catalog.json noch über den Fallback geladen werden.');
}

function resetDashboard() {
  try { localStorage.removeItem('public-sector-grc-state-v2'); } catch (e) {}
  state.catalog = null;
  state.audit = [{ timestamp: new Date().toISOString(), action: 'Reset', target: 'Gesamtkatalog', reason: 'Zurückgesetzt auf Standardkatalog v2.0' }];
  loadCatalog().then(() => renderAll());
}

function bindEvents() {
  $('#profileFilter').addEventListener('change', (event) => { state.profile = event.target.value; renderAll(); });
  $('#searchFilter').addEventListener('input', (event) => { state.search = event.target.value; renderAll(); });
  $('#statusFilter').addEventListener('change', (event) => { state.status = event.target.value; renderAll(); });
  $('#darkModeToggle').addEventListener('click', () => { state.dark = !state.dark; document.documentElement.dataset.colorScheme = state.dark ? 'dark' : 'light'; persist(); });
  $('#exportJson').addEventListener('click', exportJson);
  $('#exportCsv').addEventListener('click', exportCsv);
  if ($('#resetState')) $('#resetState').addEventListener('click', resetDashboard);
  $('#importJson').addEventListener('change', (event) => { if (event.target.files[0]) importJson(event.target.files[0]); });
  $('#modalClose').addEventListener('click', closeModal);
  $('#kpiModal').addEventListener('click', (event) => { if (event.target.id === 'kpiModal') closeModal(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModal(); });
  document.addEventListener('click', (event) => {
    const section = event.target.closest('[data-section]');
    if (section) showSection(section.dataset.section);
    const tab = event.target.closest('[data-tab]');
    if (tab) { state.activeTabKey = tab.dataset.tab; $$('.tab').forEach((item) => { item.classList.remove('active'); item.setAttribute('aria-selected', 'false'); }); tab.classList.add('active'); tab.setAttribute('aria-selected', 'true'); $$('.tab-content').forEach((item) => item.classList.toggle('active', item.id === `content-${tab.dataset.tab}`)); }
    const kpi = event.target.closest('[data-kpi]');
    if (kpi) { const [key, kpiId] = kpi.dataset.kpi.split('::'); state.activeTabKey = key; showSection('kpis'); renderAll(); openKpiModal(key, kpiId); }
    const regulation = event.target.closest('[data-regulation]');
    if (regulation && !event.target.closest('[data-kpi]')) { state.search = ''; $('#searchFilter').value = ''; state.activeTabKey = regulation.dataset.regulation; showSection('kpis'); renderAll(); }
  });
}

async function init() {
  try {
    await loadCatalog();
    const profileFilter = $('#profileFilter');
    profileFilter.innerHTML = Object.entries(state.catalog.profiles).map(([key, profile]) => `<option value="${esc(key)}">${esc(profile.label)}</option>`).join('');
    profileFilter.value = state.profile;
    document.documentElement.dataset.colorScheme = state.dark ? 'dark' : 'light';
    bindEvents();
    renderAll();
  } catch (error) {
    document.body.innerHTML = `<main class="main-content"><div class="alert alert-critical"><strong>Dashboard konnte nicht initialisiert werden.</strong><br>${esc(error.message)}<br><small>Lokales Öffnen per file:// kann den JSON-Katalog blockieren. Verwende einen lokalen Webserver, z. B. <code>python3 -m http.server</code>.</small></div></main>`;
  }
}

window.__GRC_MAIN_LOADED__ = true;
document.addEventListener('DOMContentLoaded', init);
