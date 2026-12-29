import './style.css';
import { World } from './physics.js';
import { createView } from './scene.js';
import { audio, unlock, play, setMode, apply, suspend } from './audio.js';
import { t, fmt, lang } from './i18n.js';
import L from './layout.json';
const $ = id => document.getElementById(id), app = $('app'); document.documentElement.lang = lang;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('rolly.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('rolly.' + k, JSON.stringify(v)); } catch { /* private mode */ } } };
audio.sound = store.get('sound', true); audio.music = store.get('music', true);
let tops = store.get('tops', []);
const svg = p => `<svg viewBox="0 0 24 24">${p}</svg>`, IC = { snd: '<path d="M4 9.5v5h3.5l5 4v-13l-5 4zM16 9.2a4 4 0 0 1 0 5.6M18.6 6.5a8 8 0 0 1 0 11"/>', mus: '<path d="M9 18V6l10-2v12"/><circle cx="6.6" cy="18" r="2.4"/><circle cx="16.6" cy="16" r="2.4"/>', how: '<path d="M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3M12 19v.01"/>', top: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4.500 3.500 4.500M17 6h3c0 3-1 4.500-3.500 4.500M12 14v4M8 20h8"/>', ins: '<path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 20h14"/>' };
const label = (id, ic, k) => { $(id).innerHTML = svg(IC[ic]); $(id).setAttribute('aria-label', t(k)); };
label('bsnd', 'snd', 'sound'); label('psnd', 'snd', 'sound'); label('bmus', 'mus', 'music'); label('pmus', 'mus', 'music'); label('bhow', 'how', 'how'); label('btop', 'top', 'scores'); label('bins', 'ins', 'install');
for (const [i, k] of [['play', 'play'], ['oagain', 'again'], ['omenu', 'menu'], ['pt', 'paused'], ['pres', 'resume'], ['pquit', 'quit'], ['sclose', 'close'], ['rt', 'rotate'], ['rp', 'rotate2'], ['lt', 'loading']]) $(i).textContent = t(k);
const toggles = () => { for (const [i, k] of [['bsnd', 'sound'], ['psnd', 'sound'], ['bmus', 'music'], ['pmus', 'music']]) { $(i).classList.toggle('off', !audio[k]); $(i).setAttribute('aria-pressed', audio[k]); } };
toggles(); const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches; $('bins').hidden = standalone;
const showBest = () => { $('mbest').textContent = tops[0] ? `${t('best')} ${fmt(tops[0].s)}` : ''; }; showBest();

let view, w, mode = 'load', loaded = 0; const G = {};
const TASKS = ['bugs', 'mush', 'pipe', 'spin', 'boss'], WN = n => t('w' + n % 4);
const need = (k, n) => ({ bugs: 3, mush: 12 + 4 * Math.min(n, 5), pipe: Math.min(4, 1 + n), spin: 8 + 4 * Math.min(n, 5), boss: Math.min(8, 3 + n) })[k];
const goal = () => TASKS[G.task];

// ---- overlay helpers ----
let banT; const ban = (a, b = '', d = 1.6) => { const e = $('ban'); e.classList.remove('on'); void e.offsetWidth; e.textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; e.append(s); } e.style.setProperty('--d', d + 's'); e.classList.add('on'); };
const pops = Array.from({ length: 8 }, () => { const s = document.createElement('span'); $('pops').append(s); return s; }); let pi = 0;
function pop(x, y, txt, big) { const p = view.project(x, y, .9), e = pops[pi++ % 8], W = app.clientWidth, H = app.clientHeight; e.textContent = txt; const k = big ? 1.35 : 1, q = `translate(${Math.min(W - 90, Math.max(8, p.x * W - 24))}px,${p.y * H - 20}px)`; e.getAnimations().forEach(a => a.cancel()); e.animate([{ transform: q + ` scale(${.4 * k})`, opacity: 0 }, { transform: q + ` scale(${1.15 * k})`, opacity: 1, offset: .15 }, { transform: q + ` translateY(-18px) scale(${k})`, opacity: 1, offset: .7 }, { transform: q + ` translateY(-44px) scale(${k})`, opacity: 0 }], { duration: 850, easing: 'ease-out' }); }
let shown = 0, hudKey = '';
function hud(dt) {
  if (shown !== G.score) { const d = G.score - shown; shown = d < 5 ? G.score : shown + Math.ceil(d * Math.min(1, dt * 11)); $('score').textContent = fmt(shown); }
  const k = [G.balls, G.task, G.got, G.n, lang].join(); if (k === hudKey) return; hudKey = k; const g = goal();
  $('gt').textContent = t(g); $('gn').textContent = `${Math.min(G.got, need(g, G.n))}/${need(g, G.n)}`;
  $('lives').innerHTML = Array.from({ length: Math.max(3, G.balls) }, (_, i) => `<img src="icons/ball.png" alt="" class="${i < G.balls ? '' : 'u'}">`).join('');
}
const add = (n, x, y, big) => { const v = Math.round(n * (1 + G.n * .5)); G.score += v; if (x != null) pop(x, y, fmt(v), big); };
const hint = k => { $('hint').textContent = k ? t(k) : ''; $('hint').classList.toggle('on', !!k); };

// ---- rules ----
function progress(k, n = 1) {
  if (goal() !== k || G.lock > 0) return; G.got += n; if (G.got < need(k, G.n)) return;
  if (k === 'boss') return beaten();
  add(20000); play('task'); G.task++; G.got = 0; G.lock = .4; view.view.shake = .5;
  if (goal() === 'boss') { G.lock = 1; ban(t('awake'), t('boss'), 2.4); play('croak'); setMode('boss'); w.toad.open = true; view.st.crown = G.n > 0; }
  else { ban(t('done'), t(goal()), 1.9); if (goal() === 'bugs') w.bugsUp = [true, true, true]; }
}
function beaten() {
  add(150000, w.toad.x, w.toad.y, true); play('win'); w.toad.open = false; view.view.shake = 1.2; G.n++; G.task = 0; G.got = 0; G.lock = 1.2; G.balls = Math.min(4, G.balls + 1); w.bugsUp = [true, true, true]; w.kick = true;
  for (let i = 0; i < 4; i++) G.later.push([i * .22, () => view.burst(w.toad.x + (Math.random() - .5) * 2, w.toad.y + (Math.random() - .5) * 2, 1.4, 22, [[1, .82, .25], [1, .45, .2], [.55, .9, .4], [1, .95, .85]], 7, i % 2 ? 4 : 0, .24)]);
  ban(t('beaten'), `${WN(G.n)}, ${t('extra').toLowerCase()}`, 2.6); setMode('play', G.n); view.setWorld(G.n);
  G.later.push([2.7, () => { if (mode !== 'play' || !w.balls.length) return; ban(t('multi')); for (const s of [-1, 1]) w.spawn(w.toad.x + s * .5, w.toad.y - 1.5, s * 4, -5); G.save = 12; play('spit'); }]);
}
function emit(e, b, i, v) {
  if (mode !== 'play') { if (e === 'drain') return; return; }
  switch (e) {
    case 'bumper': view.hitBumper(i); view.view.shake = Math.max(view.view.shake, .22); play('bumper', i); add(500, L.bumpers[i][0], L.bumpers[i][1]); view.burst(b.x, b.y, .5, 5, [1, .93, .78], 2.6); progress('mush'); break;
    case 'sling': play('sling'); add(110); view.burst(b.x, b.y, .4, 4, [.62, .86, .35], 2.4); break;
    case 'wall': play('wall', i); break; case 'tick': play('tick'); break; case 'clack': play('clack'); break; case 'flipHit': play('flipHit'); break;
    case 'bug': w.bugsUp[i] = false; play('bug', i); view.bugPop(i); add(2500, L.bugs[i][0] - 1.4, L.bugs[i][1]); progress('bugs'); if (!w.bugsUp.some(Boolean)) { if (!w.kick) { w.kick = true; } add(5000); G.later.push([1.6, () => { w.bugsUp = [true, true, true]; }]); } break;
    case 'toad': view.hitToad(.3); play('toad'); add(250); if (!G.boss) view.burst(b.x, b.y, .8, 3, [.5, .8, .85], 2); break;
    case 'swallow': swallow(b); break;
    case 'spin': { const n = Math.max(2, Math.min(9, Math.round(Math.abs(i) / 2.6))); view.st.spinV += Math.abs(i) * 4; for (let q = 0; q < n; q++) G.later.push([q * q * .012 + q * .05, () => { play('spin', q); add(300); progress('spin'); }]); pop(-4, 2.4, '×' + n); break; }
    case 'orbit': add(8000, .5, 7, true); ban(t('orbit'), '', 1.1); play('ramp'); break;
    case 'pipe': if (b.sure) play('pipe'); break;
    case 'ramp': add(12000, b.x, b.y + 1, true); play('ramp'); progress('pipe'); break;
    case 'kick': play('kick'); ban(t('kicked'), '', 1.1); view.burst(b.x, -7.6, .3, 14, [.6, .95, .5], 4); break;
    case 'launched': if (G.skill) { G.skill = false; add(10000, 3, 6, true); ban(t('skill'), '', 1.1); play('save'); } if (G.first) { hint('flip'); G.hintT = 3.2; } if (G.fresh) G.save = G.saveLen; G.fresh = false; break;
    case 'drain': drain(b); break;
  }
}
function swallow(b) {
  if (G.lock > 0) { b.vy = -8; return; } b.held = true; w.toad.open = false; play('swallow'); view.st.chew = .75; view.hitToad(.5); view.view.shake = .6; w.slow = .6;
  G.later.push([.8, () => { w.slow = 1; if (!w.balls.includes(b)) return; const a = (Math.random() - .5) * .7; b.held = false; b.x = w.toad.x + Math.sin(a) * 1.55; b.y = w.toad.y - 1.55; b.vx = Math.sin(a) * 9; b.vy = -9; play('spit'); view.hitToad(1); view.view.shake = .9; view.burst(w.toad.x, w.toad.y - 1.1, .8, 16, [[1, .5, .5], [.6, .85, .3]], 5); add(15000, w.toad.x - .6, w.toad.y - 1.6, true); if (mode === 'play') { progress('boss'); if (goal() === 'boss') w.toad.open = true; } }]);
}
function drain() {
  if (G.save > 0) { G.toLane++; play('save'); ban(t('saved'), '', 1); return; }
  if (w.balls.length + G.toLane > 0) return;
  G.balls--; play('drain'); view.view.shake = .5; if (G.balls <= 0) { mode = 'ending'; G.later.push([.9, over]); return; }
  G.later.push([.8, () => { G.toLane++; G.fresh = true; if (G.balls === 1) ban(t('last'), '', 1.2); }]);
}
function over() {
  mode = 'over'; play('over'); setMode('menu'); const best = !tops.length || G.score > tops[0].s; tops.push({ s: G.score, n: G.n, d: Date.now() }); tops = tops.sort((a, b) => b.s - a.s).slice(0, 5); store.set('tops', tops); showBest();
  $('oimg').src = best ? 'art/joy.webp' : 'art/sad.webp'; $('ot').textContent = best ? t('newbest') : t('over'); $('os').textContent = fmt(G.score); $('ob').textContent = `${t('garden')} ${G.n + 1}: ${WN(G.n)}` + (best ? '' : `. ${t('best')} ${fmt(tops[0].s)}`); $('over').hidden = false; $('hud').hidden = true; hint(); if (best) play('win');
}
function start() {
  unlock(); w = new World(emit); w.kick = true; Object.assign(G, { score: 0, balls: 3, n: 0, task: 0, got: 0, lock: 0, later: [], save: 0, saveLen: 12, toLane: 1, fresh: true, first: !store.get('played', false), skill: false, hintT: 0, charge: null, t: 0, playing: true }); shown = 0; hudKey = ''; $('score').textContent = '0';
  view.st.crown = false; view.setWorld(0); view.view.target = 1; mode = 'play'; setMode('play', 0); $('menu').classList.add('gone'); $('over').hidden = $('paused').hidden = true; $('hud').hidden = false; held.clear(); ban(WN(0), t('bugs'), 2); if (G.first) hint('hold');
}
function toMenu() { mode = 'menu'; G.playing = false; G.boss = false; w = new World(() => { }); G.later = []; view.view.target = 0; view.setWorld(new Date().getHours() < 7 || new Date().getHours() > 19 ? 1 : 0); setMode('menu'); $('menu').classList.remove('gone'); $('over').hidden = $('paused').hidden = $('hud').hidden = true; hint(); $('pow').classList.remove('on'); }
function pause(v = true) { if (v ? mode !== 'play' : mode !== 'pause') return; mode = v ? 'pause' : 'play'; $('paused').hidden = !v; held.clear(); G.charge = null; if (!v) lastT = 0; }

// ---- input: two halves of the glass, several fingers ----
const held = new Map(); const sync = () => { for (let i = 0; i < 2; i++) { const on = mode === 'play' && [...held.values()].includes(i); if (on !== w.flip[i].on) { w.flip[i].on = on; play(on ? 'flip' : 'unflip'); } } };
const laneBall = () => w.balls.find(b => b.lane && b.ready);
const down = (id, side) => { unlock(); if (mode !== 'play') return; held.set(id, side); if (laneBall() && G.charge == null) G.charge = { t: 0, id }; sync(); };
const up = id => { if (!held.delete(id)) return; if (G.charge?.id === id) launch(); sync(); };
function launch() { const c = G.charge, b = laneBall(); G.charge = null; if (!b) return; const p = c.t < .16 ? .55 + Math.random() * .15 : power(c.t); b.vy = 23.6 + p * 7.4; b.ready = false; G.skill = c.t >= .16 && p >= .74 && p <= .88; play('launch'); view.burst(4.62, -8.4, .3, 8, [1, .9, .6], 3); if (G.first) store.set('played', true); hint(); }
const power = s => { const q = (s * .85) % 2; return q > 1 ? 2 - q : q; };
const cv = $('c'); cv.addEventListener('pointerdown', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); down(e.pointerId, e.clientX - r.left < r.width / 2 ? 0 : 1); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => up(e.pointerId));
for (const n of ['touchstart', 'touchmove']) document.addEventListener(n, e => { if (e.target === cv) e.preventDefault(); }, { passive: false }); document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault());
const KEY = { ArrowLeft: 0, KeyZ: 0, KeyA: 0, ArrowRight: 1, KeyM: 1, KeyL: 1, Slash: 1, Space: 2, ArrowDown: 2 };
addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') { mode === 'pause' ? pause(false) : pause(); return; } if (e.repeat || !(e.code in KEY) || mode !== 'play') return; e.preventDefault(); down(e.code, KEY[e.code]); }); addEventListener('keyup', e => up(e.code));
const click = (id, f) => $(id).addEventListener('click', () => { unlock(); play('ui'); f(); });
click('play', start); click('oagain', start); click('omenu', toMenu); click('pquit', toMenu); click('pres', () => pause(false)); click('pause', () => pause());
for (const [i, k] of [['bsnd', 'sound'], ['psnd', 'sound'], ['bmus', 'music'], ['pmus', 'music']]) click(i, () => { audio[k] = !audio[k]; store.set(k, audio[k]); apply(); toggles(); });
const sheet = (h, rows) => { $('st').textContent = h; $('sl').replaceChildren(...rows.map((r, i) => { const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = i + 1; s.textContent = r; li.append(b, s); return li; })); $('sheet').hidden = false; };
let prompt; addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; });
click('bhow', () => sheet(t('how'), ['how1', 'how2', 'how3', 'how4'].map(t))); click('bins', () => prompt ? (prompt.prompt(), prompt = null) : sheet(t('install'), ['inst1', 'inst2', 'inst3'].map(t))); click('sclose', () => { $('sheet').hidden = true; });
click('btop', () => sheet(t('scores'), tops.length ? tops.map(x => `${fmt(x.s)}, ${WN(x.n).toLowerCase()}`) : [t('none')]));

// ---- loop ----
let lastT = 0, slowT = 0, frames = 0; const land = matchMedia('(orientation:landscape) and (pointer:coarse)');
const hide = () => { const off = document.hidden || land.matches; if (off) pause(); suspend(off); lastT = 0; }; document.addEventListener('visibilitychange', hide); land.addEventListener('change', hide);
function step(dt) {
  G.t += dt; G.lock = Math.max(0, G.lock - dt); const due = G.later; G.later = []; for (const q of due) { q[0] -= dt; q[0] <= 0 ? q[1]() : G.later.push(q); }
  if (!G.playing) { w.step(dt); return; }
  if (w.balls.some(b => !b.lane)) G.save = Math.max(0, G.save - dt); if (G.toLane > 0 && !w.balls.some(b => b.lane)) { G.toLane--; const b = w.spawnLane(); if (!G.fresh) G.auto = b; }
  if (G.auto) { if (!w.balls.includes(G.auto) || !G.auto.lane) G.auto = null; else if (G.auto.ready) { G.auto.vy = 26 + Math.random() * 3; G.auto.ready = false; play('launch'); G.auto = null; } }
  if (G.charge) { if (!laneBall()) G.charge = null; else { G.charge.t += dt; const p = power(G.charge.t); view.st.charge = p; if (Math.floor(G.t * 14) !== Math.floor((G.t - dt) * 14)) play('charge', p); } } else view.st.charge *= .7;
  const pw = $('pow'), on = !!G.charge && G.charge.t > .12; if (on !== pw.classList.contains('on')) { pw.classList.toggle('on', on); const p = view.project(4.62, -6.2, .4); pw.style.left = Math.min(app.clientWidth - 28, p.x * app.clientWidth - 10) + 'px'; pw.style.top = p.y * app.clientHeight - 100 + 'px'; } if (on) pw.firstElementChild.style.height = power(G.charge.t) * 100 + '%';
  if (G.hintT > 0 && (G.hintT -= dt) <= 0) { hint(); G.first = false; }
  G.boss = goal() === 'boss'; const T = w.toad; if (G.boss) { if (G.n > 0 && view.st.chew <= 0) T.x = L.toad[0] + Math.sin(G.t * (.8 + G.n * .12)) * .6; if (G.n > 1 && !w.balls.some(b => b.held)) T.open = G.t % 3.6 < 2.5; } else T.x += (L.toad[0] - T.x) * Math.min(1, dt * 3);
  if (mode === 'play') sync(); else for (const f of w.flip) f.on = false; w.step(dt);
}
function frame(now) {
  requestAnimationFrame(frame); if (document.hidden || land.matches) return; const still = mode === 'pause', min = mode === 'play' ? 14 : still ? 240 : 30; if (now - lastT < min) return; const dt = Math.min(.05, lastT ? (now - lastT) / 1000 : .016); lastT = now;
  if (!still) step(dt); view.update(still ? 0 : dt, w, { boss: G.boss, task: G.playing ? G.task : -1, goal: goal(), playing: G.playing, save: G.save }); if (G.playing) hud(dt); view.render();
  if (mode === 'play' && G.t > 3) { frames++; slowT += dt; if (frames === 90) { if (slowT / 90 > .0215 && view.view.q > .55) { view.view.q *= .85; view.resize(); } frames = slowT = 0; } }
}
const insets = () => { const c = getComputedStyle(document.documentElement), h = app.clientHeight || 1, d = document.createElement('div'); d.style.cssText = 'position:fixed;padding:env(safe-area-inset-top,0) 0 env(safe-area-inset-bottom,0)'; document.body.append(d); const s = getComputedStyle(d), a = parseFloat(s.paddingTop) || 0, b = parseFloat(s.paddingBottom) || 0; d.remove(); view.view.insetTop = (a + 76) / h; view.view.insetBot = (b * .5 + 2) / h; view.resize(); };
(async () => {
  try {
    view = await createView(cv, () => { $('bar').firstElementChild.style.width = ++loaded * 32 + '%'; }); await document.fonts?.ready; insets(); new ResizeObserver(() => { insets(); lastT = 0; }).observe(app); toMenu(); view.setWorld(new Date().getHours() < 7 || new Date().getHours() > 19 ? 1 : 0, true); view.view.mix = 0; requestAnimationFrame(frame); setTimeout(() => $('load').classList.add('gone'), 250);
    window.rolly = { get w() { return w; }, G, view, get mode() { return mode; }, step, emit };
  } catch (e) { console.error(e); $('lt').textContent = t('nogl'); }
  if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
