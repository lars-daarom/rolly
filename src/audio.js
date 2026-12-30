// Everything you hear is synthesised: no files, works offline.
let c, master, mus, sfx, noiseB, timer, step = 0, next = 0; const S = { mode: 'menu', world: 0 };
export const audio = { sound: true, music: true };
export function unlock() {
  if (c) { if (c.state !== 'running') c.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; c = new AC();
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(c.destination);
  master = c.createGain(); master.gain.value = .8; master.connect(comp); mus = c.createGain(); sfx = c.createGain(); mus.connect(master); sfx.connect(master); apply();
  noiseB = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  next = c.currentTime + .1; timer = setInterval(tick, 60);
}
export function apply() { if (!c) return; mus.gain.setTargetAtTime(audio.music ? .34 : 0, c.currentTime, .05); sfx.gain.setTargetAtTime(audio.sound ? .9 : 0, c.currentTime, .02); }
export const suspend = v => { if (c) v ? c.suspend() : c.resume(); };
export const setMode = (m, w = S.world) => { S.mode = m; S.world = w; };
function osc(out, type, f, t, dur, g, f2, a = .003) {
  const o = c.createOscillator(), v = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(v).connect(out); o.start(t); o.stop(t + dur + .02);
}
function noise(out, t, dur, g, f, q = 1, type = 'bandpass', f2) {
  const s = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(); s.buffer = noiseB; b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dur); b.Q.value = q;
  v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(b).connect(v).connect(out); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
}
const hz = m => 440 * 2 ** ((m - 69) / 12);
const marimba = (out, m, t, g) => { osc(out, 'sine', hz(m), t, .42, g); osc(out, 'sine', hz(m) * 4, t, .09, g * .35); };
const last = {};
export function play(n, p = 0) {
  if (!c || c.state !== 'running') return; const t = c.currentTime; if (last[n] && t - last[n] < .035) return; last[n] = t; const o = sfx;
  ({
    flip() { noise(o, t, .05, .35, 1900, 1.2); osc(o, 'triangle', 190, t, .07, .3, 90); }, unflip() { noise(o, t, .03, .1, 1100, 1); },
    flipHit() { osc(o, 'triangle', 330, t, .09, .32, 130); noise(o, t, .04, .25, 2600, 1); },
    bumper() { const m = [72, 76, 79][p % 3]; osc(o, 'sine', hz(m - 12), t, .3, .5, hz(m)); osc(o, 'triangle', hz(m + 12), t, .16, .16); noise(o, t, .05, .2, 700, .8); },
    sling() { osc(o, 'triangle', 240, t, .16, .4, 520); noise(o, t, .06, .2, 1400); }, wall() { const g = Math.min(.28, p * .012); osc(o, 'triangle', 420 + Math.random() * 80, t, .05, g, 240); noise(o, t, .025, g * .7, 2100, 2); },
    clack() { osc(o, 'triangle', 900, t, .05, .25, 600); }, tick() { osc(o, 'sine', 160, t, .08, .25, 90); },
    bug() { [0, 4, 7].forEach((k, i) => marimba(o, 79 + k + p * 2, t + i * .05, .3)); noise(o, t, .16, .12, 5200, 6); },
    moth() { [88, 91, 95].forEach((m, i) => marimba(o, m + (p % 3), t + i * .045, .2)); noise(o, t, .12, .07, 6000, 2); }, web() { osc(o, 'triangle', 210, t, .32, .42, 640); osc(o, 'sine', 420, t, .3, .2, 1250); }, egg() { osc(o, 'triangle', 760, t, .06, .4, 480); osc(o, 'sine', 1500 + p * 40, t + .02, .12, .14); }, hole() { osc(o, 'sine', 520, t, .4, .45, 110); noise(o, t, .25, .16, 700, 1); }, pop() { osc(o, 'sine', 180, t, .14, .55, 900); }, peck() { noise(o, t, .03, .1, 1300, 3); osc(o, 'triangle', 700, t, .03, .09, 420); }, hoot() { osc(o, 'sine', 392, t, .22, .5, 350); osc(o, 'sine', 330, t + .26, .45, .5, 300); }, bell() { [1, 2.4, 3.9].forEach((f, i) => osc(o, 'sine', 1050 * f, t, .7 - i * .15, .24 / (i + 1))); }, clink() { [1800, 2700].forEach((f, i) => osc(o, 'sine', f, t + i * .015, .22, .2)); }, giggle() { [76, 81, 78, 83, 80, 86].forEach((m, i) => osc(o, 'triangle', hz(m), t + i * .06, .07, .26, hz(m + 3))); }, caw() { osc(o, 'sawtooth', 620, t, .16, .16, 420); noise(o, t, .14, .16, 1500, 2); },
    drop() { osc(o, 'sine', 900 + p * 70, t, .13, .32, 1700 + p * 90); marimba(o, 84 + [0, 2, 4, 7, 9, 12][p % 6], t + .03, .16); }, snail() { osc(o, 'triangle', 300, t, .1, .4, 170); osc(o, 'sine', 700, t + .07, .14, .22, 1100); },
    acorn() { noise(o, t, .07, .5, 1500, 1.4); osc(o, 'triangle', 520, t, .07, .4, 180); }, lamp() { [76, 83].forEach((m, i) => marimba(o, m, t + i * .06, .35)); }, lampoff() { osc(o, 'sine', 420, t, .2, .2, 190); }, glass() { [2300, 3100, 4100].forEach((f, i) => osc(o, 'sine', f, t + i * .02, .16, .12)); }, jar() { noise(o, t, .16, .3, 5200, 3); [84, 88, 91, 96].forEach((m, i) => marimba(o, m, t + i * .06, .3)); }, mud() { osc(o, 'sine', 170, t, .06, .1, 95); }, page() { noise(o, t, .16, .16, 1700, .7, 'bandpass', 3400); },
    toad() { osc(o, 'sawtooth', 95, t, .22, .2, 62); osc(o, 'sine', 130, t, .22, .45, 70); }, spin() { osc(o, 'square', 900 + p * 60, t, .035, .07); marimba(o, 84 + (p % 5), t, .1); },
    pipe() { noise(o, t, .5, .3, 500, 1.5, 'bandpass', 2600); osc(o, 'sine', 220, t, .5, .22, 880); }, ramp() { [72, 76, 79, 84].forEach((m, i) => marimba(o, m, t + i * .07, .34)); },
    launch() { noise(o, t, .32, .4, 400, 1, 'bandpass', 3000); osc(o, 'triangle', 120, t, .3, .5, 620); }, charge() { osc(o, 'triangle', 170 + p * 260, t, .06, .13); },
    drain() { [67, 63, 60, 55].forEach((m, i) => marimba(o, m, t + i * .13, .38)); }, save() { [72, 79, 84].forEach((m, i) => marimba(o, m, t + i * .06, .38)); },
    kick() { osc(o, 'square', 140, t, .25, .16, 700); noise(o, t, .1, .3, 900); }, swallow() { osc(o, 'sine', 420, t, .28, .5, 80); noise(o, t, .12, .2, 500); }, spit() { noise(o, t, .16, .45, 900, .8, 'bandpass', 2400); osc(o, 'sawtooth', 90, t, .3, .26, 210); },
    croak() { for (let i = 0; i < 7; i++) osc(o, 'sawtooth', 84 + i * 3, t + i * .045, .06, .3, 60); }, task() { [72, 76, 79, 84, 88].forEach((m, i) => { marimba(o, m, t + i * .075, .4); osc(o, 'triangle', hz(m), t + i * .075, .2, .08); }); },
    win() { [60, 64, 67, 72, 76, 79, 84, 88, 91].forEach((m, i) => { marimba(o, m, t + i * .08, .42); osc(o, 'sawtooth', hz(m), t + i * .08, .25, .05); }); noise(o, t + .5, 1.1, .2, 3000, .6); },
    over() { [72, 71, 67, 64, 60].forEach((m, i) => marimba(o, m, t + i * .2, .4)); }, ui() { marimba(o, 79, t, .28); osc(o, 'triangle', 300, t, .05, .15, 200); },
  })[n]?.();
}
// a small plucked garden band, 16 steps a bar, four bars
const CH = [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [-5, -1, 2, 7]], TUNE = ['0..4..7.9..7.4..', '4..2..0.-..0.2..', '5..9..C.9..7.5..', '7.4.2...b.2.4.2.'], TUNE2 = ['0..7..5.4...0...', '2..5..4.2...-...', '0..7..C.b...7...', '5.4.2.0.-..-0...'], VAL = { 0: 0, 2: 2, 4: 4, 5: 5, 7: 7, 9: 9, b: 11, C: 12, '-': -3 }, KEY = [60, 57, 62, 65];
function tick() {
  if (!audio.music || c.state !== 'running') { next = Math.max(next, c.currentTime + .1); return; }
  while (next < c.currentTime + .16) {
    const boss = S.mode === 'boss', bpm = boss ? 138 : S.mode === 'menu' ? 92 : 112, st = step % 16, bar = (step >> 4) % 4, k = KEY[S.world % 4] - (boss ? 3 : 0) - (S.world > 3 ? 2 : 0), t = next + (step % 2 ? 60 / bpm / 4 * .16 : 0), ch = CH[bar], sec = (step >> 6) % 3;
    if (st % 8 === 0 || st === 6 || (boss && st % 4 === 2)) { osc(mus, 'triangle', hz(k - 24 + ch[st === 6 ? 2 : 0]), t, .3, .6); }
    if (st % 4 === 2) ch.slice(1).forEach(n => osc(mus, 'triangle', hz(k + n), t, .11, .12));
    const q = (S.world > 3 ? TUNE2 : TUNE)[bar][st]; if (q !== '.' && (S.mode !== 'menu' || sec !== 1)) marimba(mus, k + 12 + VAL[q] - (boss && VAL[q] === 4 ? 1 : 0), t, .42);
    if (sec === 2 && st % 2 === 0) marimba(mus, k + 24 + ch[(st / 2) % 4], t, .13);
    if (S.mode !== 'menu') { noise(mus, t, st % 4 === 2 ? .07 : .025, st % 4 === 2 ? .16 : .08, 7000, .8, 'highpass'); if (st % 8 === 0) osc(mus, 'sine', 120, t, .13, .7, 45); if (st % 8 === 4) noise(mus, t, .09, .25, 1700, .8); }
    if (boss && st % 8 === 0) osc(mus, 'sawtooth', hz(k - 36 + ch[0]), t, .22, .3);
    next += 60 / bpm / 4; step++;
  }
}
