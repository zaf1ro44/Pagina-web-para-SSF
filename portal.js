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


// Agrega las URL HTTPS de Microsoft cuando el equipo las tenga disponibles.
const resourceLinks = {power: '', share: ''};

for (const [key, value] of Object.entries(resourceLinks)) {
  if (!value.startsWith('https://')) continue;
  const link = byId(key + '-link');
  link.href = value;
  link.hidden = false;
  byId(key + '-status').hidden = true;
}
