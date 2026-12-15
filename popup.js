'use strict';

const api = globalThis.browser ?? globalThis.chrome;
const CFG0 = { enabled: true, subscribed: true, live: true, premiere: true };
const keys = ['enabled', 'subscribed', 'live', 'premiere'];
const $ = (id) => document.getElementById(id);
let cfg = { ...CFG0 };

function render(state) {
  cfg = { ...CFG0, ...(state.cfg || {}) };
  keys.forEach((k) => { $(k).checked = !!cfg[k]; });
  const total = Object.keys(state.handled || {}).length;
  $('count').textContent = `${total} ${total === 1 ? 'vídeo' : 'vídeos'} no histórico`;
  $('clear').disabled = total === 0;
}

async function load() {
  render(await api.storage.local.get({ cfg: CFG0, handled: {} }));
}

keys.forEach((k) => $(k).addEventListener('change', async () => {
  cfg[k] = $(k).checked;
  await api.storage.local.set({ cfg: { ...cfg } });
  $('status').textContent = 'Salvo';
}));

$('clear').addEventListener('click', async () => {
  await api.storage.local.set({ handled: {} });
  $('status').textContent = 'Histórico limpo';
  await load();
});

load();
