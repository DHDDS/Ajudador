'use strict';

const CFG0 = { enabled: true, subscribed: true, live: true, premiere: true };
const SEL = {
  like: 'ytd-watch-metadata #top-level-buttons-computed like-button-view-model button[aria-pressed], ytd-watch-metadata #top-level-buttons-computed ytd-toggle-button-renderer button[aria-pressed]',
  sub: 'ytd-watch-metadata #owner ytd-subscribe-button-renderer',
  live: '#movie_player .ytp-live-badge.ytp-live-badge-is-livehead',
  prem: 'ytd-watch-metadata ytd-badge-supported-renderer, ytd-watch-metadata .yt-badge-shape__text, #movie_player .ytp-live-badge',
  info: 'ytd-watch-metadata #info-strings, ytd-watch-metadata yt-formatted-string#info',
};
const SETTLE = 2500, COOLDOWN = 5000, TIMEOUT = 15000, AD_TIMEOUT = 180000, MAX = 300;
const BLOQUEADOS = globalThis.BLOQUEADOS || [];
function norm(s) { return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); }
function bloqueado(doc = document) {
  const el = doc.querySelector('ytd-watch-metadata #owner #channel-name a, ytd-watch-metadata #owner ytd-channel-name a, ytd-watch-metadata #owner ytd-channel-name #text, #owner #channel-name a');
  const nome = norm(el && el.textContent);
  return !!nome && BLOQUEADOS.some((b) => nome.includes(b));
}

function videoId(href = '') {
  let u;
  try { u = new URL(href); } catch { return null; }
  if (u.hostname !== 'www.youtube.com') return null;
  const id = u.pathname === '/watch' ? u.searchParams.get('v') : (u.pathname.match(/^\/live\/([\w-]{11})\/?$/) || [])[1];
  return /^[\w-]{11}$/.test(id || '') ? id : null;
}

function decidir(cfg, s) {
  if (!cfg.enabled || s.handled || s.bloqueado) return 'ignorar';
  if (!((cfg.live && s.live) || (cfg.premiere && s.premiere) || (cfg.subscribed && s.sub))) return 'ignorar';
  if (s.pressed === 'true') return 'marcar';
  return s.pressed === 'false' && !s.cooldown ? 'curtir' : 'ignorar';
}

function podar(map, max = MAX) {
  const ids = Object.keys(map);
  if (ids.length > max) ids.sort((a, b) => map[a] - map[b]).slice(0, ids.length - max).forEach((id) => delete map[id]);
  return map;
}

function vis(el) {
  return !!el && !el.hidden && (el.checkVisibility ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : el.getClientRects().length > 0);
}

function inscrito(el) {
  if (!el) return false;
  if (el.hasAttribute('subscribed') && el.getAttribute('subscribed') !== 'false') return true;
  const b = el.querySelector('#subscribe-button-shape button');
  return vis(b) && /^(inscrito|subscribed)$/i.test((b.textContent || '').trim());
}

function emAnuncio(doc = document) {
  const p = doc.querySelector('#movie_player');
  const cls = ` ${p ? p.className : ''} `;
  return cls.includes(' ad-showing ') || cls.includes(' ad-interrupting ');
}

function aoVivo(doc = document) {
  if (doc.querySelector(SEL.live)) return true;
  const badge = doc.querySelector('#movie_player .ytp-live-badge');
  const view = doc.defaultView || globalThis;
  return !!badge && view.getComputedStyle(badge).display !== 'none';
}

function estreia(doc = document) {
  const txt = (el) => (el.textContent || '').trim();
  if (doc.querySelector('#movie_player.ytp-premiere')) return true;
  if ([...doc.querySelectorAll(SEL.prem)].some((el) => vis(el) && /^(premiere|estreia|estreno)$/i.test(txt(el)))) return true;
  const info = doc.querySelector(SEL.info);
  return !!info && /\b(?:premiere|premieres|estreia|estreno)\b\s+(?:in|em|en|am|dans|um|alle|tra|fra|om|a|im)\b/i.test(txt(info));
}

function sleep(ms, signal) {
  return new Promise((resolve) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => { clearTimeout(t); resolve(); }, { once: true });
  });
}

function waitFor(get, signal, ms = TIMEOUT, target = document.documentElement, options = { childList: true, subtree: true }) {
  return new Promise((resolve) => {
    let done = false, mo, t;
    const finish = (v) => {
      if (done) return;
      done = true;
      clearTimeout(t);
      if (mo) mo.disconnect();
      signal.removeEventListener('abort', onAbort);
      resolve(v);
    };
    const onAbort = () => finish(null);
    const first = get();
    if (first || signal.aborted) return finish(first || null);
    signal.addEventListener('abort', onAbort, { once: true });
    t = setTimeout(() => finish(null), ms);
    mo = new MutationObserver(() => { const v = get(); if (v) finish(v); });
    mo.observe(target, options);
  });
}

async function boot() {
  const api = globalThis.browser ?? globalThis.chrome;
  const cfg = { ...CFG0 };
  let handled = {}, lastClickAt = 0, runId = 0, ctrl = null;

  async function loadState() {
    const s = await api.storage.local.get({ cfg: CFG0, handled: {}, lastClickAt: 0 });
    Object.assign(cfg, CFG0, s.cfg || {});
    handled = s.handled || {};
    lastClickAt = s.lastClickAt || 0;
  }

  function schedule() {
    const my = ++runId;
    if (ctrl) ctrl.abort();
    ctrl = null;
    const id = videoId(location.href);
    if (!id || document.visibilityState !== 'visible') return;
    const ac = ctrl = new AbortController();
    const { signal } = ac;
    const alive = () => !signal.aborted && my === runId;

    (async () => {
      await sleep(Math.max(SETTLE, COOLDOWN - (Date.now() - lastClickAt)), signal);
      if (!alive()) return;
      const btn = await waitFor(() => { const b = document.querySelector(SEL.like); return vis(b) ? b : null; }, signal);
      if (!alive() || !btn || bloqueado()) return;
      if (cfg.live || cfg.premiere) {
        const player = document.querySelector('#movie_player');
        if (player && emAnuncio()) await waitFor(() => (emAnuncio() ? null : true), signal, AD_TIMEOUT, player, { attributes: true, attributeFilter: ['class'] });
        if (!alive()) return;
      }
      const live = cfg.live && aoVivo(), prem = cfg.premiere && !live && estreia();
      if (!live && !prem && cfg.subscribed && !(await waitFor(() => document.querySelector(SEL.sub), signal))) return;
      if (!alive()) return;

      const run = async () => {
        if (!alive() || videoId(location.href) !== id) return;
        const s = await api.storage.local.get({ cfg: CFG0, handled: {}, lastClickAt: 0 });
        Object.assign(cfg, CFG0, s.cfg || {});
        handled = s.handled || {};
        lastClickAt = s.lastClickAt || 0;
        const b = document.querySelector(SEL.like);
        if (!alive() || !vis(b) || videoId(location.href) !== id) return;
        const isLive = cfg.live && aoVivo(), isPrem = cfg.premiere && !isLive && estreia();
        const sub = cfg.subscribed && !isLive && !isPrem && inscrito(document.querySelector(SEL.sub));
        const now = Date.now();
        const acao = decidir(cfg, { live: isLive, premiere: isPrem, sub, bloqueado: bloqueado(), pressed: b.getAttribute('aria-pressed'), handled: !!handled[id], cooldown: now - lastClickAt < COOLDOWN });
        if (acao === 'ignorar') return;
        if (acao === 'marcar') {
          handled[id] = now;
          await api.storage.local.set({ handled: podar(handled) });
          return;
        }
        if (!alive() || videoId(location.href) !== id || document.visibilityState !== 'visible') return;
        handled[id] = now;
        lastClickAt = now;
        await api.storage.local.set({ handled: podar(handled), lastClickAt: now });
        b.click();
        console.debug('[Ajudador] curtida', id, { live: isLive, estreia: isPrem, inscrito: sub });
        setTimeout(() => {
          const atual = document.querySelector(SEL.like);
          if (atual && atual.getAttribute('aria-pressed') !== 'true') console.debug('[Ajudador] clique não confirmado', id);
        }, 500);
      };
      if (navigator.locks) await navigator.locks.request('ajudador', run);
      else await run();
    })().catch((e) => { if (my === runId) console.debug('[Ajudador]', e); });
  }

  await loadState();
  window.addEventListener('yt-navigate-finish', schedule);
  window.addEventListener('popstate', schedule);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') schedule();
    else { runId++; if (ctrl) ctrl.abort(); }
  });
  api.storage.onChanged.addListener((ch, area) => {
    if (area !== 'local') return;
    if (ch.handled) handled = ch.handled.newValue || {};
    if (ch.lastClickAt) lastClickAt = ch.lastClickAt.newValue || 0;
    if (ch.cfg) { Object.assign(cfg, CFG0, ch.cfg.newValue || {}); schedule(); }
  });
  schedule();
}

if (typeof module !== 'undefined') module.exports = { CFG0, SEL, BLOQUEADOS, videoId, decidir, podar, vis, inscrito, aoVivo, emAnuncio, estreia, bloqueado };
if (typeof window !== 'undefined' && window.location && window.location.hostname === 'www.youtube.com' && (globalThis.browser || globalThis.chrome)?.storage) {
  boot().catch((e) => console.debug('[Ajudador]', e));
}
