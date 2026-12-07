const byId = (id) => document.getElementById(id);
const tabs = [...document.querySelectorAll('[role="tab"]')];

function activateTab(selected) {
  for (const tab of tabs) {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    byId(tab.getAttribute('aria-controls')).hidden = !active;
  }
}

function activateFromHash() {
  const tab = byId('tab-' + location.hash.slice(1));
  if (tab) activateTab(tab);
}

for (const tab of tabs) {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', (event) => {
    const index = tabs.indexOf(tab);
    const destinations = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const next = tabs[destinations[event.key]];
    activateTab(next);
    next.focus();
  });
}
for (const link of document.querySelectorAll('[data-tab]')) {
  link.addEventListener('click', () => activateTab(byId('tab-' + link.dataset.tab)));
}
window.addEventListener('hashchange', activateFromHash);
activateFromHash();


const risks = window.ssfRiesgos;
const levels = [
  { label: 'Alto', color: '#f4ce7d' },
  { label: 'Moderado', color: '#a7d89b' }
];
const search = byId('risk-search');
const filter = byId('risk-level');
const legend = byId('risk-legend');
const detailFields = {
  B: 'Agente generador', D: 'Descripción', E: 'Probabilidad',
  F: 'Impacto', G: 'Evaluación', H: 'Causas', I: 'Efectos',
  J: 'Detalle', K: 'Tratamiento', L: 'Estrategia de mitigación'
};

const tidy = (value) => String(value ?? '').trim();
const normalize = (value) => tidy(value).toLocaleLowerCase('es').normalize('NFD').replace(/\p{M}/gu, '');
const element = (tag, value) => {
  const node = document.createElement(tag);
  if (value !== undefined) node.textContent = value;
  return node;
};

let angle = 0;
const stops = [];
for (const {label, color} of levels) {
  const count = risks.filter((risk) => tidy(risk.G) === label).length;
  const end = angle + (100 * count / risks.length);
  stops.push(color + ' ' + angle + '% ' + end + '%');
  angle = end;
  const item = element('li');
  const dot = element('i');
  dot.style.backgroundColor = color;
  dot.setAttribute('aria-hidden', 'true');
  item.append(dot, element('span', label), element('b', count));
  legend.append(item);
  filter.add(new Option(label, label));
}
byId('total-ring').textContent = risks.length;
byId('ring').style.background = 'conic-gradient(' + stops.join(', ') + ')';

function showRisk(risk) {
  byId('risk-title').textContent = 'Riesgo ' + risk.A + ' · ' + tidy(risk.C);
  const details = byId('risk-detail');
  details.replaceChildren();
  for (const [key, label] of Object.entries(detailFields)) {
    details.append(element('dt', label), element('dd', tidy(risk[key]) || 'Sin dato'));
  }
  byId('risk-dialog').showModal();
}

function renderRisks() {
  const query = normalize(search.value);
  const matching = risks.filter((risk) =>
    (!filter.value || tidy(risk.G) === filter.value) &&
    (!query || Object.values(risk).some((value) => normalize(value).includes(query)))
  );
  byId('risk-count').textContent = matching.length
    ? matching.length + ' de ' + risks.length + ' registros'
    : 'No se encontraron riesgos con estos filtros.';
  const body = byId('risk-body');
  body.replaceChildren();
  for (const risk of matching) {
    const row = element('tr');
    const factor = element('td');
    const button = element('button', tidy(risk.C) || 'Ver detalle');
    button.type = 'button';
    button.addEventListener('click', () => showRisk(risk));
    factor.append(button);
    const badge = element('span', tidy(risk.G) || 'Sin dato');
    badge.className = 'pill ' + normalize(risk.G);
    const evaluation = element('td');
    evaluation.append(badge);
    row.append(element('td', risk.A), factor, ...['B', 'E', 'F'].map((key) =>
      element('td', tidy(risk[key]) || '—')), evaluation, ...['D', 'H', 'I', 'J', 'K', 'L'].map((key) => element('td', tidy(risk[key]))));
    body.append(row);
  }
}
search.addEventListener('input', renderRisks);
filter.addEventListener('change', renderRisks);
renderRisks();

// Agrega las URL HTTPS de Microsoft cuando el equipo las tenga disponibles.
const resourceLinks = {share: 'https://ceipaeduco.sharepoint.com/:u:/r/sites/SSFInternacionalGRUPO7/SitePages/ITHelpdeskHome.aspx?d=w84438ade1f2f43609f99dacec9e370a5&csf=1&web=2&share=IQDeikOELx9gQ5-Z2s7J43ClAe2XB1xoNlK9PHf_Dxq5ZuI'};

for (const [key, value] of Object.entries(resourceLinks)) {
  if (!value.startsWith('https://')) continue;
  const link = byId(key + '-link');
  link.href = value;
  link.hidden = false;
  byId(key + '-status').hidden = true;
}
