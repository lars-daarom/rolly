import './style.css';
import { World } from './physics.js';
import { createView } from './scene.js';
import { audio, unlock, play, setMode, apply, suspend } from './audio.js';
import { t, fmt, lang } from './i18n.js';
import L from './layout.json';
import MAP1 from './map.json';
import MAP2 from './map2.json';
import { LEVELS, STORY, WORLD } from './levels.js';
const $ = id => document.getElementById(id), app = $('app'); document.documentElement.lang = lang;
// iOS home-screen apps can report a height that is short by the status bar, which leaves an empty strip at the bottom.
// Same cure as in Above: when the width matches the device, use the real screen height.
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
function fullHeight() {
  let h = innerHeight; if (installed && iOS) { const a = Math.max(screen.width, screen.height), b = Math.min(screen.width, screen.height), wide = innerWidth > h, full = wide ? b : a; if (Math.abs(innerWidth - (wide ? a : b)) < 2 && full > h && full - h <= 90) h = full; }
  document.documentElement.style.setProperty('--vh', h + 'px'); if (scrollY) scrollTo(0, 0);
}
fullHeight(); for (const n of ['resize', 'orientationchange', 'pageshow']) addEventListener(n, () => { fullHeight(); setTimeout(fullHeight, 350); }); document.addEventListener('visibilitychange', () => setTimeout(fullHeight, 120)); setTimeout(fullHeight, 800);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('rolly.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('rolly.' + k, JSON.stringify(v)); } catch { /* private mode */ } } };
audio.sound = store.get('sound', true); audio.music = store.get('music', true);
let tops = store.get('tops', []), stars = store.get('w1', []);
const svg = p => `<svg viewBox="0 0 24 24">${p}</svg>`, IC = { snd: '<path d="M4 9.5v5h3.5l5 4v-13l-5 4zM16 9.2a4 4 0 0 1 0 5.6M18.6 6.5a8 8 0 0 1 0 11"/>', mus: '<path d="M9 18V6l10-2v12"/><circle cx="6.6" cy="18" r="2.4"/><circle cx="16.6" cy="16" r="2.4"/>', how: '<path d="M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3M12 19v.01"/>', top: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4.500 3.500 4.500M17 6h3c0 3-1 4.500-3.500 4.500M12 14v4M8 20h8"/>', back: '<path d="M14.500 5 8 12l6.500 7"/>', book: '<path d="M12 6.500C10 5 7 4.500 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500v13"/>', ins: '<path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 20h14"/>' };
const label = (id, ic, k) => { $(id).innerHTML = svg(IC[ic]); $(id).setAttribute('aria-label', t(k)); };
label('bsnd', 'snd', 'sound'); label('psnd', 'snd', 'sound'); label('bmus', 'mus', 'music'); label('pmus', 'mus', 'music'); label('bhow', 'how', 'how'); label('btop', 'top', 'scores'); label('bins', 'ins', 'install'); label('mback', 'back', 'back'); label('mstory', 'book', 'story');
for (const [i, k] of [['play', 'play'], ['oagain', 'again'], ['omenu', 'menu'], ['pt', 'paused'], ['pres', 'resume'], ['pquit', 'quit'], ['sclose', 'close'], ['rt', 'rotate'], ['rp', 'rotate2'], ['lt', 'loading'], ['sskip', 'skip'], ['dretry', 'again'], ['dmap', 'map'], ['dnext', 'next']]) $(i).textContent = t(k);
const toggles = () => { for (const [i, k] of [['bsnd', 'sound'], ['psnd', 'sound'], ['bmus', 'music'], ['pmus', 'music']]) { $(i).classList.toggle('off', !audio[k]); $(i).setAttribute('aria-pressed', audio[k]); } };
toggles(); const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches; $('bins').hidden = standalone;
const showBest = () => { $('free').textContent = t('free') + (tops[0] ? `, ${t('best').toLowerCase()} ${fmt(tops[0].s)}` : ''); }; showBest();

let view, w, mode = 'load', loaded = 0; const G = {};
const TASKS = ['bugs', 'mush', 'pipe', 'spin', 'boss'], WN = n => t('w' + n % 4);
const need = (k, n) => ({ bugs: 3, mush: 12 + 4 * Math.min(n, 5), pipe: Math.min(4, 1 + n), spin: 8 + 4 * Math.min(n, 5), boss: Math.min(8, 3 + n) })[k];
const tg = (k, s = '') => t(s + (k === 'pipe' && G.lv >= WORLD ? 'hollow' : k));
const goal = () => G.lv == null ? TASKS[G.task] : G.goals.find(g => g.got < g.need)?.k;
const MAPS = [MAP1, MAP2], wOf = i => i == null ? 0 : i / WORLD | 0, mood = i => Math.min(1, i / WORLD), cleared = (n = 0) => { let c = 0; for (let i = n * WORLD; i < (n + 1) * WORLD; i++) c += !!stars[i]; return c; };
const live = () => w.balls.filter(b => !b.egg);

// ---- overlay helpers ----
let banT; const ban = (a, b = '', d = 1.6) => { const e = $('ban'); e.classList.remove('on'); void e.offsetWidth; e.textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; e.append(s); } e.style.setProperty('--d', d + 's'); e.classList.add('on'); };
const pops = Array.from({ length: 8 }, () => { const s = document.createElement('span'); $('pops').append(s); return s; }); let pi = 0;
function pop(x, y, txt, big) { const p = view.project(x, y, .9), e = pops[pi++ % 8], W = app.clientWidth, H = app.clientHeight; e.textContent = txt; const k = big ? 1.35 : 1, q = `translate(${Math.min(W - 90, Math.max(8, p.x * W - 24))}px,${p.y * H - 20}px)`; e.getAnimations().forEach(a => a.cancel()); e.animate([{ transform: q + ` scale(${.4 * k})`, opacity: 0 }, { transform: q + ` scale(${1.15 * k})`, opacity: 1, offset: .15 }, { transform: q + ` translateY(-18px) scale(${k})`, opacity: 1, offset: .7 }, { transform: q + ` translateY(-44px) scale(${k})`, opacity: 0 }], { duration: 850, easing: 'ease-out' }); }
let shown = 0, hudKey = '';
function hud(dt) {
  if (shown !== G.score) { const d = G.score - shown; shown = d < 5 ? G.score : shown + Math.ceil(d * Math.min(1, dt * 11)); $('score').textContent = fmt(shown); }
  const lv = G.lv != null, k = [G.balls, G.task, G.got, G.n, lv && G.goals.map(g => g.got).join('-')].join(); if (k === hudKey) return; hudKey = k; const g = goal();
  $('goal').innerHTML = lv ? G.goals.map(g => `<i>${tg(g.k, G.goals.length > 1 ? 's' : '')}</i><em>${Math.min(g.got, g.need)}/${g.need}</em>`).join('') : `<i>${t(g)}</i><em>${Math.min(G.got, need(g, G.n))}/${need(g, G.n)}</em>`;
  $('lives').innerHTML = Array.from({ length: Math.max(3, G.balls) }, (_, i) => `<img src="icons/ball.png" alt="" class="${i < G.balls ? '' : 'u'}">`).join('');
}
const add = (n, x, y, big) => { const v = Math.round(n * (1 + G.n * .5)); G.score += v; if (x != null) pop(x, y, fmt(v), big); };
const hint = k => { $('hint').textContent = k ? t(k) : ''; $('hint').classList.toggle('on', !!k); };

// ---- rules ----
function progress(k, n = 1) {
  if (G.lv != null) return lvProgress(k, n);
  if (goal() !== k || G.lock > 0) return; G.got += n; if (G.got < need(k, G.n)) return;
  if (k === 'boss') return beaten();
  add(20000); play('task'); G.task++; G.got = 0; G.lock = .4; view.view.shake = .5;
  if (goal() === 'boss') { G.lock = 1; ban(t('awake'), t('boss'), 2.4); play('croak'); setMode('boss'); w.toad.open = true; view.st.crown = G.n > 0; }
  else { ban(t('done'), t(goal()), 1.9); if (goal() === 'bugs') w.bugsUp = [true, true, true]; }
}
function lvProgress(k, n) {
  const g = G.goals.find(q => q.k === k); if (!g || g.got >= g.need) return; k === 'lamp' ? g.got = n : g.got += n; if (g.got < g.need) return;
  if (G.goals.every(q => q.got >= q.need)) return win(); play('task'); ban(t('done'), tg(goal()), 1.5);
}
function win() {
  const T = w.toad, wi = wOf(G.lv), boss = LEVELS[G.lv].boss, b = live().find(b => !b.held) || T; mode = 'won'; T.open = false; w.slow = .3; view.view.shake = .9; play('win'); hint(); $('pow').classList.remove('on'); G.charge = null;
  G.result = Math.max(1, Math.min(3, 3 - G.lostBalls)); const first = !stars[G.lv]; stars[G.lv] = Math.max(stars[G.lv] || 0, G.result); store.set('w1', stars); store.set('fail', 0);
  view.free(b.x, b.y, 10); if (boss) for (let i = 0; i < 5; i++) G.later.push([i * .3, () => { view.free(T.x, T.y - .8, 7); view.burst(T.x, T.y - 1, 1, 14, wi ? [[1, 1, 1], [.45, .65, 1]] : [[1, .85, .3], [1, .95, .7]], 6, wi ? 4 : 0, .22); if (i % 2 === 0) play(wi ? 'giggle' : 'croak'); }]); G.freed = !!(boss && wi);
  view.setMood(mood(Math.max(cleared(wi), G.lv % WORLD + 1)), false, wi); ban(boss ? t(wi ? 'tickled' : 'beaten') : t('won'), '', boss ? 2.6 : 1.8); G.later.push([boss ? 2.9 : 1.9, () => boss && first ? story('end' + wi, showWin) : showWin()]);
}
const dropsHtml = (n, cls = '') => [0, 1, 2].map(i => `<svg viewBox="0 0 20 24" class="${i < n ? cls : 'u'}" style="animation-delay:${i * .22}s"><path d="M10 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z"/></svg>`).join('');
function card(ok) { mode = 'over'; hint(); $('hud').hidden = true; $('dimg').src = ok ? 'art/joy.webp' : 'art/sad.webp'; $('dd').hidden = !ok; $('dd').className = 'dr'; if (ok) { $('dd').innerHTML = dropsHtml(G.result, 'in'); for (let i = 0; i < G.result; i++) setTimeout(() => play('drop', i * 2), i * 220 + 150); } $('ds').textContent = ok ? fmt(G.score) : ''; $('ds').hidden = !ok; $('done').hidden = false; $('dretry').hidden = !ok; }
function showWin() { card(true); const last = G.lv === LEVELS.length - 1, wl = G.lv % WORLD === WORLD - 1; $('dt').textContent = wl ? t(wOf(G.lv) ? 'finish1' : 'finish') : t('n' + (G.lv + 1)); $('dp').textContent = ''; $('dnext').textContent = last ? t('map') : wl ? t('toworld') + ' 2' : t('next'); $('dmap').hidden = last; $('dnext').onclick = () => { play('ui'); $('done').hidden = true; last ? openMap() : wl ? openMap(1) : openLevel(G.lv + 1); }; }
function lose() { play('over'); setMode('menu'); store.set('fail', store.get('fail', 0) + 1); card(false); $('dt').textContent = t('lost'); $('dp').textContent = `${t('still')}: ` + G.goals.filter(g => g.got < g.need).map(g => `${tg(g.k).toLowerCase()} ${g.got}/${g.need}`).join(', '); $('dnext').textContent = t('again'); $('dmap').hidden = false; $('dnext').onclick = () => { play('ui'); play_(G.lv); }; }
function hitProp(b, i) {
  const p = w.props[i]; if (p.k !== 'drop' && p.cd > 0) return; p.cd = .22; view.hitProp(i); const n = G.goals?.find(g => g.k === p.k)?.got || 0;
  if (p.k === 'drop') { play('drop', n); add(1000, p.x, p.y); view.burst(p.x, p.y, .4, 7, [.6, .9, 1], 3); progress('drop'); }
  if (p.k === 'moth') { play('moth', n); add(1500, p.x, p.y); view.burst(p.x, p.y, .7, 8, [[1, .93, .75], [1, .8, .5]], 3); view.free(p.x, p.y, 1); progress('moth'); }
  if (p.k === 'web') { play('web'); add(600, p.x, p.y); view.burst(b.x, b.y, .4, 5, [.9, .97, 1], 3); progress('web'); }
  if (p.k === 'owl') { const up = p.awake > 0; p.awake = 2.6; play('hoot'); view.view.shake = .3; const g = G.goals.find(q => q.k === 'moth'), back = w.props.filter(q => q.k === 'moth' && !q.on).slice(0, 1); if (!up && back.length) { back.forEach(q => { q.on = true; view.revive(q); }); g.got = Math.max(0, g.got - back.length); ban(t('hoot'), '', 1.3); } }
  if (p.k === 'shiny') { if (--p.hp > 0) { play(p.v === 'bell' ? 'bell' : 'clink'); add(800, p.x, p.y); return; } p.on = false; play(p.v === 'bell' ? 'bell' : 'clink'); play('jar'); add(4000, p.x, p.y, true); view.burst(p.x, p.y, .5, 14, [[1, .95, .7], [.8, .9, 1]], 5, 4, .15); view.view.shake = .3; progress('shiny'); }
  if (p.k === 'hole') { b.held = true; play('hole'); view.burst(p.x, p.y, .2, 8, [.6, .45, .35], 2.5); progress('hole'); G.later.push([.7, () => { if (!w.balls.includes(b)) return; b.held = false; [b.x, b.y, b.vx, b.vy] = p.to; play('pop'); view.burst(b.x, b.y, .4, 10, [.75, .55, .4], 4); add(3000, b.x, b.y); }]); }
  if (p.k === 'snail') { p.stun = 1.6; play('snail'); add(1500, p.x, p.y); view.burst(p.x, p.y, .5, 5, [1, .9, .7], 3); progress('snail'); }
  if (p.k === 'acorn' && --p.hp > 0) { play('toad'); add(500, p.x, p.y); view.burst(p.x, p.y, .5, 4, [.9, .6, .28], 2.6); }
  else if (p.k === 'acorn') { p.on = false; play('acorn'); add(1500, p.x, p.y); view.burst(p.x, p.y, .4, 14, [[.9, .6, .28], [.5, .32, .17]], 4.5, 4, .16); view.view.shake = .3; progress('acorn'); }
  if (p.k === 'lamp') { play('lamp'); if (!(p.lit > 0)) { add(2500, p.x, p.y); view.free(p.x, p.y, 1); } p.lit = LEVELS[G.lv].time; lvProgress('lamp', w.props.filter(q => q.k === 'lamp' && q.lit > 0).length); }
  if (p.k === 'jar') { if (--p.hp > 0) { play('glass'); add(800, p.x, p.y); return; } p.on = false; play('jar'); add(5000, p.x, p.y, true); view.burst(p.x, p.y, .5, 14, [[1, .95, .7], [.9, .5, .25]], 5, 4, .15); view.free(p.x, p.y, 5); view.view.shake = .4; progress('jar'); }
}
// ---- story, map ----
function story(key, then) {
  const L_ = STORY[key]; let i = -1; $('story').hidden = false; L_.forEach(k => { new Image().src = `art/s_${k}.webp`; }); $('sdots').innerHTML = L_.map(() => '<i></i>').join(''); if (key === 'end0' || key === 'end1' || key % WORLD === 0) setMode('menu', 0);
  const go = () => { if (++i >= L_.length) return end(); const k = L_[i], im = $('simg'); play({ e1: 'croak', b5: 'spit', d2: 'caw', f2: 'acorn', f3: 'giggle' }[k] || 'page'); im.classList.remove('on'); im.src = `art/s_${k}.webp`; void im.offsetWidth; im.classList.add('on'); $('scap').textContent = t(k); [...$('sdots').children].forEach((d, q) => d.classList.toggle('on', q <= i)); }, end = () => { $('story').hidden = true; $('story').onclick = null; then(); };
  $('story').onclick = e => { unlock(); e.target.id === 'sskip' ? end() : go(); }; go();
}
let mapW = 0; const need2 = () => view.hasTree() ? Promise.resolve() : (load2 ||= view.load2().catch(e => { load2 = null; throw e; })); let load2 = null;
function openLevel(i) {
  if (wOf(i) && !view.hasTree()) { $('load').classList.remove('gone'); need2().then(() => { $('load').classList.add('gone'); openLevel(i); }, () => { $('load').classList.add('gone'); openMap(1); }); return; }
  const seen = store.get('seen', []); if (STORY[i] && !seen.includes(i)) { store.set('seen', [...seen, i]); return story(i, () => play_(i)); } play_(i);
}
const allOpen = () => store.get('open', false);
function openMap(n = G.lv == null ? mapW : wOf(G.lv)) {
  toMenu(); mapW = n; $('menu').classList.add('gone'); const o = n * WORLD, MAP = MAPS[n]; let open = 0; while (open < WORLD - 1 && stars[o + open]) open++; mode = 'map';
  $('mapimg').src = n ? 'art/map2.webp' : 'art/map.webp'; $('mtitle').textContent = t(n ? 'world2' : 'world1'); const w2 = allOpen() || !!stars[WORLD - 1]; $('mworld').textContent = `${t('toworld')} ${n ? 1 : 2}`; $('mworld').classList.toggle('lock', !n && !w2); $('map').classList.toggle('tree', !!n);
  $('nodes').replaceChildren(...MAP.map((p, q) => { const i = o + q, b = document.createElement('button'), lock = q > open && !allOpen(); b.style.left = p[0] * 100 + '%'; b.style.top = p[1] * 100 + '%'; b.textContent = q + 1; b.className = lock ? 'lock' : q === open && !stars[i] ? 'now' : ''; b.disabled = lock; b.setAttribute('aria-label', `${t('level')} ${q + 1}: ${t('n' + (i + 1))}`); if (stars[i]) { const d = document.createElement('span'); d.className = 'dr'; d.innerHTML = dropsHtml(stars[i]); b.append(d); } b.onclick = () => { unlock(); play('ui'); $('map').hidden = true; openLevel(i); }; return b; }));
  $('map').hidden = false; const box = $('mapin'); box.scrollTop = MAP[open][1] * $('mapart').clientHeight - box.clientHeight / 2; if (w2) need2().catch(() => { });
}
const toast = k => { const e = $('toast'); e.textContent = t(k); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); };
function beaten() {
  add(150000, w.toad.x, w.toad.y, true); play('win'); w.toad.open = false; view.view.shake = 1.2; G.n++; G.task = 0; G.got = 0; G.lock = 1.2; G.balls = Math.min(4, G.balls + 1); w.bugsUp = [true, true, true]; w.kick = true;
  for (let i = 0; i < 4; i++) G.later.push([i * .22, () => view.burst(w.toad.x + (Math.random() - .5) * 2, w.toad.y + (Math.random() - .5) * 2, 1.4, 22, [[1, .82, .25], [1, .45, .2], [.55, .9, .4], [1, .95, .85]], 7, i % 2 ? 4 : 0, .24)]);
  ban(t('beaten'), `${WN(G.n)}, ${t('extra').toLowerCase()}`, 2.6); setMode('play', G.n); view.setWorld(G.n);
  G.later.push([2.7, () => { if (mode !== 'play' || !w.balls.length) return; ban(t('multi')); for (const s of [-1, 1]) w.spawn(w.toad.x + s * .5, w.toad.y - 1.5, s * 4, -5); G.save = 12; play('spit'); }]);
}
function emit(e, b, i, v) {
  if (mode !== 'play') { if (e === 'drain') return; return; }
  switch (e) {
    case 'bumper': view.hitBumper(i); view.view.shake = Math.max(view.view.shake, .22); play('bumper', i); add(500, w.bumpers[i][0], w.bumpers[i][1]); view.burst(b.x, b.y, .5, 5, [1, .93, .78], 2.6); progress('mush'); break;
    case 'sling': play('sling'); add(110); view.burst(b.x, b.y, .4, 4, [.62, .86, .35], 2.4); break;
    case 'wall': play('wall', i); break; case 'tick': play('tick'); break; case 'clack': if (b.egg || v.egg) { play('egg', G.goals?.find(g => g.k === 'egg')?.got || 0); if (!(G.eggT > G.t)) { G.eggT = G.t + .25; add(700, b.x, b.y); view.burst(b.x, b.y, .4, 4, [.8, .95, .92], 2.4); progress('egg'); } } else play('clack'); break;
    case 'tickle': tickle(b); break; case 'flipHit': play('flipHit'); break;
    case 'bug': w.bugsUp[i] = false; play('bug', i); view.bugPop(i); add(2500, w.L.bugs[i][0] + (w.L.mirror ? 1 : -1.4), w.L.bugs[i][1]); progress('bugs'); if (!w.bugsUp.some(Boolean)) { if (!w.kick) { w.kick = true; } add(5000); G.later.push([1.6, () => { w.bugsUp = [true, true, true]; }]); } break;
    case 'toad': view.hitToad(.3); play(w.L.mirror ? 'caw' : 'toad'); add(250); if (!G.boss) view.burst(b.x, b.y, .8, 3, [.5, .8, .85], 2); break;
    case 'swallow': swallow(b); break; case 'prop': hitProp(b, i); break; case 'mud': play('mud'); view.burst(b.x, b.y, .2, 1, [.5, .33, .18], 1.5); break;
    case 'spin': { const n = Math.max(2, Math.min(9, Math.round(Math.abs(i) / 2.6))); view.st.spinV += Math.abs(i) * 4; for (let q = 0; q < n; q++) G.later.push([q * q * .012 + q * .05, () => { play('spin', q); add(300); progress('spin'); }]); pop(w.L.mirror ? 3 : -4, 2.4, '×' + n); break; }
    case 'orbit': add(8000, .5, 7, true); ban(t('orbit'), '', 1.1); play('ramp'); break;
    case 'pipe': if (b.sure) play('pipe'); break;
    case 'ramp': add(12000, b.x, b.y + 1, true); play('ramp'); progress('pipe'); break;
    case 'kick': play('kick'); ban(t('kicked'), '', 1.1); view.burst(b.x, -7.6, .3, 14, [.6, .95, .5], 4); break;
    case 'launched': if (G.skill) { G.skill = false; add(10000, 3, 6, true); ban(t('skill'), '', 1.1); play('save'); } if (G.first) { hint('flip'); G.hintT = 3.2; } if (G.fresh) G.save = G.saveLen; G.fresh = false; break;
    case 'drain': drain(b); break;
  }
}
function tickle(b) {
  if (G.lock > 0) return; G.lock = .5; const T = w.toad; T.open = false; T.shut = 1.5; play('giggle'); view.hitToad(.5); view.hop(); view.view.shake = .5; add(12000, T.x, T.y - 1.2, true); view.burst(T.x, T.y - .6, 1.2, 16, [[1, 1, 1], [.4, .6, .95], [.2, .25, .4]], 5, 4, .2); progress('pica');
  const n = G.goals[0].got; if (mode === 'play' && n % 3 === 0 && w.props.filter(p => p.on).length < 3) { const v = ['spoon', 'button', 'bell'][n / 3 % 3 | 0], x = [-2.4, 1.9, -.2][n / 3 % 3 | 0], y = [.2, .4, 1.4][n / 3 % 3 | 0]; if (!w.balls.some(q => Math.hypot(q.x - x, q.y - y) < 1.1)) { w.props.push({ k: 'shiny', v, x, y, r: .4, hp: 2, on: true, x0: x, y0: y, ph: 0, dir: 1, cd: 0, stun: 0, lit: 0 }); view.addProp(w.props.at(-1)); play('clink'); } }
}
function swallow(b) {
  if (G.lock > 0) { b.vy = -8; return; } b.held = true; w.toad.open = false; play('swallow'); view.st.chew = .75; view.hitToad(.5); view.view.shake = .6; w.slow = .6;
  G.later.push([.8, () => { w.slow = 1; if (!w.balls.includes(b)) return; const a = (Math.random() - .5) * .7; b.held = false; b.x = w.toad.x + Math.sin(a) * 1.55; b.y = w.toad.y - 1.55; b.vx = Math.sin(a) * 9; b.vy = -9; play('spit'); view.hitToad(1); view.view.shake = .9; view.burst(w.toad.x, w.toad.y - 1.1, .8, 16, [[1, .5, .5], [.6, .85, .3]], 5); add(15000, w.toad.x - .6, w.toad.y - 1.6, true); if (mode === 'play') { if (G.lv != null) view.free(w.toad.x, w.toad.y - 1.2, 5); progress('boss'); if (mode === 'play' && goal() === 'boss') w.toad.open = true; } }]);
}
function drain(b) {
  if (b.egg) { G.later.push([1, () => { if (mode === 'play') { w.addEgg(); play('pop'); } }]); return; }
  if (G.save > 0) { G.toLane++; play('save'); ban(t('saved'), '', 1); return; }
  if (live().length + G.toLane > 0) return;
  G.balls--; G.lostBalls++; play('drain'); view.view.shake = .5; if (G.balls <= 0) { mode = 'ending'; G.later.push([.9, G.lv == null ? over : lose]); return; }
  G.later.push([.8, () => { G.toLane++; G.fresh = true; if (G.balls === 1) ban(t('last'), '', 1.2); }]);
}
function over() {
  mode = 'over'; play('over'); setMode('menu'); const best = !tops.length || G.score > tops[0].s; tops.push({ s: G.score, n: G.n, d: Date.now() }); tops = tops.sort((a, b) => b.s - a.s).slice(0, 5); store.set('tops', tops); showBest();
  $('oimg').src = best ? 'art/joy.webp' : 'art/sad.webp'; $('ot').textContent = best ? t('newbest') : t('over'); $('os').textContent = fmt(G.score); $('ob').textContent = `${t('garden')} ${G.n + 1}: ${WN(G.n)}` + (best ? '' : `. ${t('best')} ${fmt(tops[0].s)}`); $('over').hidden = false; $('hud').hidden = true; hint(); if (best) play('win');
}
function play_(i) {
  start(i); G.balls = store.get('fail', 0) >= 3 ? 4 : 3; const l = LEVELS[i]; const wi = wOf(i), q = i % WORLD; view.setMood(mood(q), false, wi); G.saveLen = [12, 9, 7][q >> 2] - wi; setMode(l.boss ? 'boss' : 'play', wi * 4 + (q >> 2)); w.toad.open = !!l.boss; G.freed = false; if (l.egg) G.later.push([2.5, () => { if (mode === 'play') w.addEgg(); }]); $('story').hidden = true;
  ban(`${q + 1}. ${t('n' + (i + 1))}`, tg(G.goals[0].k), 2.4); if (l.boss) play(wi ? 'caw' : 'croak');
}
function start(lv = null) {
  unlock(); const l = lv == null ? {} : LEVELS[lv]; w = new World(emit, l); view.build(w); w.kick = true; Object.assign(G, { lv, goals: Object.entries(l.goals || {}).map(([k, need]) => ({ k, need, got: 0 })), lostBalls: 0, eggT: 0, score: 0, balls: 3, n: 0, task: 0, got: 0, lock: 0, later: [], save: 0, saveLen: 12, toLane: 1, fresh: true, first: !store.get('played', false), skill: false, hintT: 0, charge: null, t: 0, playing: true }); shown = 0; hudKey = ''; $('score').textContent = '0';
  view.st.crown = false; view.setWorld(0); view.view.target = 1; mode = 'play'; setMode('play', 0); $('menu').classList.add('gone'); G.freed = false; $('over').hidden = $('paused').hidden = $('done').hidden = $('map').hidden = true; $('hud').hidden = false; held.clear(); if (lv == null) ban(WN(0), t('bugs'), 2); if (G.first) hint('hold');
}
function toMenu() { mode = 'menu'; G.playing = false; G.boss = false; G.lv = null; w = new World(() => { }); view.build(w); view.st.crown = false; G.later = []; view.view.target = 0; view.setMood(mood(cleared())); setMode('menu'); $('menu').classList.remove('gone'); $('over').hidden = $('paused').hidden = $('hud').hidden = $('done').hidden = $('map').hidden = true; hint(); $('pow').classList.remove('on'); }
function pause(v = true) { if (v ? mode !== 'play' : mode !== 'pause') return; mode = v ? 'pause' : 'play'; $('paused').hidden = !v; held.clear(); G.charge = null; if (!v) lastT = 0; }

// ---- input: two halves of the glass, several fingers ----
const held = new Map(); const sync = () => { for (let i = 0; i < 2; i++) { const on = mode === 'play' && [...held.values()].includes(i); if (on !== w.flip[i].on) { w.flip[i].on = on; play(on ? 'flip' : 'unflip'); } } };
const laneBall = () => w.balls.find(b => b.lane && b.ready);
const down = (id, side) => { unlock(); if (mode !== 'play') return; held.set(id, side); if (laneBall() && G.charge == null) G.charge = { t: 0, id }; sync(); };
const up = id => { if (!held.delete(id)) return; if (G.charge?.id === id) launch(); sync(); };
function launch() { const c = G.charge, b = laneBall(); G.charge = null; if (!b) return; const p = c.t < .16 ? .55 + Math.random() * .15 : power(c.t); b.vy = 23.6 + p * 7.4; b.ready = false; G.skill = c.t >= .16 && p >= .74 && p <= .88; play(w.L.mirror ? 'spit' : 'launch'); view.st.spit = 1; view.burst(4.62, -8.4, .3, 8, [1, .9, .6], 3); if (G.first) store.set('played', true); hint(); }
const power = s => { const q = (s * .85) % 2; return q > 1 ? 2 - q : q; };
const cv = $('c'); cv.addEventListener('pointerdown', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); down(e.pointerId, e.clientX - r.left < r.width / 2 ? 0 : 1); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => up(e.pointerId));
for (const n of ['touchstart', 'touchmove']) document.addEventListener(n, e => { if (e.target === cv) e.preventDefault(); }, { passive: false }); document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault());
const KEY = { ArrowLeft: 0, KeyZ: 0, KeyA: 0, ArrowRight: 1, KeyM: 1, KeyL: 1, Slash: 1, Space: 2, ArrowDown: 2 };
addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') { mode === 'pause' ? pause(false) : pause(); return; } if (e.repeat || !(e.code in KEY) || mode !== 'play') return; e.preventDefault(); down(e.code, KEY[e.code]); }); addEventListener('keyup', e => up(e.code));
const click = (id, f) => $(id).addEventListener('click', () => { unlock(); play('ui'); f(); });
click('play', () => stars[0] || allOpen() ? openMap(stars[WORLD - 1] ? 1 : 0) : openLevel(0)); click('free', () => start()); click('oagain', () => start()); click('omenu', toMenu); click('pquit', () => G.lv == null ? toMenu() : openMap()); click('mback', toMenu); click('mstory', () => story(mapW * WORLD, () => { })); click('dretry', () => play_(G.lv)); click('dmap', () => openMap()); click('mworld', () => { if (!mapW && !(allOpen() || stars[WORLD - 1])) return toast('lockw'); openMap(1 - mapW); });
{ let h; const el = $('mtitle'); el.addEventListener('pointerdown', () => { h = setTimeout(() => { store.set('open', true); toast('unlocked'); play('win'); openMap(mapW); }, 1500); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, () => clearTimeout(h)); } click('pres', () => pause(false)); click('pause', () => pause());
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
  if (w.balls.some(b => !b.lane && !b.egg)) G.save = Math.max(0, G.save - dt); if (G.toLane > 0 && !w.balls.some(b => b.lane)) { G.toLane--; const b = w.spawnLane(); if (!G.fresh) G.auto = b; }
  if (G.auto) { if (!w.balls.includes(G.auto) || !G.auto.lane) G.auto = null; else if (G.auto.ready) { G.auto.vy = 26 + Math.random() * 3; G.auto.ready = false; view.st.spit = 1; play(w.L.mirror ? 'spit' : 'launch'); G.auto = null; } }
  if (G.charge) { if (!laneBall()) G.charge = null; else { G.charge.t += dt; const p = power(G.charge.t); view.st.charge = p; if (Math.floor(G.t * 14) !== Math.floor((G.t - dt) * 14)) play('charge', p); } } else view.st.charge *= .7;
  const pw = $('pow'), on = !!G.charge && G.charge.t > .12; if (on !== pw.classList.contains('on')) { pw.classList.toggle('on', on); const p = view.project(4.62, -6.2, .4); pw.style.left = Math.min(app.clientWidth - 28, p.x * app.clientWidth - 10) + 'px'; pw.style.top = p.y * app.clientHeight - 100 + 'px'; } if (on) pw.firstElementChild.style.height = power(G.charge.t) * 100 + '%';
  if (G.hintT > 0 && (G.hintT -= dt) <= 0) { hint(); G.first = false; }
  if (G.lv != null) { let n = 0, off = 0; for (const p of w.props) if (p.k === 'lamp') { if (p.lit > 0 && (p.lit -= dt) <= 0) off = 1; n += p.lit > 0; } if (off) { play('lampoff'); if (mode === 'play') lvProgress('lamp', n); } }
  if (w.L.mirror && w.props.some(p => p.k === 'hole' && !p.open) && Math.random() < dt * 5) play('peck');
  G.boss = goal() === 'boss' || goal() === 'pica'; const T = w.toad, hits = G.lv == null ? G.n : G.goals.at(-1).got; if (w.L.mirror) { if (G.boss) { T.shut = Math.max(0, (T.shut || 0) - dt); if (hits > 1) T.x += (w.L.toad[0] + Math.sin(G.t * (.7 + hits * .06)) * .75 - T.x) * Math.min(1, dt * 5); T.open = T.shut <= 0 && (hits < 3 || G.t % 3.8 < 2.5); } } else if (G.boss) { if (hits > 0 && view.st.chew <= 0) T.x += (L.toad[0] + Math.sin(G.t * (.8 + hits * .12)) * .6 - T.x) * Math.min(1, dt * 6); if (hits > 1 && view.st.chew <= 0 && !live().some(b => b.held)) T.open = G.t % 3.6 < 2.5; } else T.x += (L.toad[0] - T.x) * Math.min(1, dt * 3);
  if (mode === 'play') sync(); else for (const f of w.flip) f.on = false; w.step(dt);
}
function frame(now) {
  requestAnimationFrame(frame); if (document.hidden || land.matches) return; if (!$('map').hidden || !$('story').hidden) { lastT = 0; return; } const still = mode === 'pause', min = mode === 'play' ? 14 : still ? 240 : 30; if (now - lastT < min) return; const dt = Math.min(.05, lastT ? (now - lastT) / 1000 : .016); lastT = now;
  if (!still) step(dt); view.update(still ? 0 : dt, w, { menu: mode === 'menu', boss: G.boss, task: !G.playing ? -1 : G.lv == null ? G.task : Math.floor(5 * G.goals.reduce((a, g) => a + Math.min(1, g.got / g.need), 0) / G.goals.length), goal: G.playing ? goal() : '', playing: G.playing, save: G.save, freed: G.freed, wobble: G.lv >= WORLD + 7 }); if (G.playing) hud(dt); view.render();
  if (mode === 'play' && G.t > 3) { frames++; slowT += dt; if (frames === 90) { if (slowT / 90 > .0215 && view.view.q > .55) { view.view.q *= .85; view.resize(); } frames = slowT = 0; } }
}
const insets = () => { const c = getComputedStyle(document.documentElement), h = app.clientHeight || 1, d = document.createElement('div'); d.style.cssText = 'position:fixed;padding:env(safe-area-inset-top,0) 0 env(safe-area-inset-bottom,0)'; document.body.append(d); const s = getComputedStyle(d), a = parseFloat(s.paddingTop) || 0, b = parseFloat(s.paddingBottom) || 0; d.remove(); view.view.insetTop = (a + 76) / h; view.view.insetBot = (b * .5 + 2) / h; view.resize(); };
(async () => {
  try {
    view = await createView(cv, () => { $('bar').firstElementChild.style.width = ++loaded * 32 + '%'; }); await document.fonts?.ready; insets(); new ResizeObserver(() => { insets(); lastT = 0; }).observe(app); toMenu(); view.setMood(mood(cleared()), true); view.view.mix = 0; requestAnimationFrame(frame); setTimeout(() => $('load').classList.add('gone'), 250);
    window.rolly = { play_, openMap, story, get w() { return w; }, G, view, get mode() { return mode; }, step, emit };
  } catch (e) { console.error(e); $('lt').textContent = t('nogl'); }
  if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
