// Purpose-built 2D pinball physics: a rolling ball on a tilted plane, stepped at 600 Hz.
import L from './layout.json';
export const R = L.ball, H = 1 / 600, G = 14.5, VMAX = 33;
const segs = [];
const addPoly = (p, o) => { for (let i = 0; i < p.length - 1; i++) segs.push({ ax: p[i][0], ay: p[i][1], bx: p[i + 1][0], by: p[i + 1][1], r: .1, e: .42, ...o }); };
for (const w of L.walls) addPoly(w.p, { r: w.k === 'outer' ? 0 : .11, e: w.k === 'outer' ? .3 : .42, k: w.k });
for (const x of [-4.15, 3.4]) addPoly([[x, -5.7], [x, -9.7]], {});
for (const x of [-1.75, 1.0]) addPoly([[x, -8.3], [x, -9.7]], {});
L.slings.forEach((t, i) => {
  const [a, b, c] = t; addPoly([a, b, c], { r: .06 }); addPoly([a, c], { r: .06, sling: i + 1 });
});
for (const p of L.bumps) addPoly(p, { r: .08, e: .5 });
const lg = { ax: L.lgate[0][0], ay: L.lgate[0][1], bx: L.lgate[1][0], by: L.lgate[1][1], r: .06, e: .2 };
const gate = { ax: L.gate[0][0], ay: L.gate[0][1], bx: L.gate[1][0], by: L.gate[1][1], r: .06, e: .35 };
const bugSegs = L.bugs.map(([x, y], i) => ({ ax: x - .34, ay: y - .3, bx: x - .34, by: y + .3, r: .1, e: .55, bug: i + 1 }));
// arc-length table for the rain pipe / vine slide
const smooth = (p, n) => {
  const q = [p[0].map((v, i) => 2 * v - p[1][i]), ...p, p.at(-1).map((v, i) => 2 * v - p.at(-2)[i])], out = [];
  for (let i = 1; i < q.length - 2; i++) for (let k = 0; k < n; k++) {
    const t = k / n, [a, b, c, d] = q.slice(i - 1, i + 3);
    out.push(a.map((_, j) => .5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t ** 3)));
  }
  out.push(q.at(-2)); return out;
};
export const rampPts = smooth(L.ramp, 10);
const rl = [0]; for (let i = 1; i < rampPts.length; i++) rl.push(rl[i - 1] + Math.hypot(...rampPts[i].map((v, j) => v - rampPts[i - 1][j])));
export const rampLen = rl.at(-1);
export function rampAt(s) {
  let i = 1; while (i < rl.length - 1 && rl[i] < s) i++;
  const t = Math.min(1, Math.max(0, (s - rl[i - 1]) / (rl[i] - rl[i - 1]))), a = rampPts[i - 1], b = rampPts[i], d = rl[i] - rl[i - 1];
  return { p: a.map((v, j) => v + (b[j] - v) * t), d: a.map((v, j) => (b[j] - v) / d) };
}
const REST = -.52, UP = .5, WUP = 21, WDN = 11;
export class World {
  constructor(emit, o = {}) {
    this.bumpers = o.bumpers || L.bumpers; this.wind = o.wind || 0; this.props = (o.props || []).map((q, i) => ({ on: true, x0: q.x, ph: i * 1.7, dir: 1, cd: 0, stun: 0, lit: 0, ...q }));
    this.emit = emit; this.balls = []; this.flip = L.flippers.map(f => ({ ...f, a: REST, w: 0, on: false }));
    this.bugsUp = [true, true, true]; this.toad = { x: L.toad[0], y: L.toad[1], r: L.tr, vx: 0, open: false }; this.kick = false; this.t = 0; this.acc = 0; this.slow = 1;
  }
  spawnLane() { const b = { x: 4.62, y: -8.2, vx: 0, vy: 0, h: 0, lane: true, still: 0, id: Math.random() }; this.balls.push(b); return b; }
  spawn(x, y, vx, vy) { const b = { x, y, vx, vy, h: 0, lane: false, still: 0, id: Math.random() }; this.balls.push(b); return b; }
  step(dt) { this.acc = Math.min(this.acc + dt * this.slow, .05); while (this.acc >= H) { this.sub(); this.acc -= H; } }
  sub() {
    this.t += H;
    for (const f of this.flip) {
      const to = f.on ? UP : REST, d = to - f.a, w = f.on ? WUP : -WDN;
      if (Math.abs(d) <= Math.abs(w) * H) { f.a = to; f.w = 0; } else { f.a += w * H; f.w = w; }
    }
    for (const q of this.props) { q.cd -= H; if (q.mx) { if (q.stun > 0) q.stun -= H; else { q.ph += H * q.sp; const x = q.x0 + Math.sin(q.ph) * q.mx; q.dir = x >= q.x ? 1 : -1; q.x = x; } } }
    for (const b of this.balls) if (!b.held) b.ramp != null ? this.ride(b) : this.roll(b);
    const n = this.balls;
    for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) {
      const a = n[i], b = n[j]; if (a.held || b.held || a.ramp != null || b.ramp != null) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= 2 * R || d < 1e-6) continue;
      const nx = dx / d, ny = dy / d, o = (2 * R - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
      const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { a.vx += nx * v * .95; a.vy += ny * v * .95; b.vx -= nx * v * .95; b.vy -= ny * v * .95; if (v < -3) this.emit('clack', a, -v); }
    }
    if (n.some(b => b.dead)) { const d = n.filter(b => b.dead); this.balls = n.filter(b => !b.dead); d.forEach(b => this.emit('drain', b)); }
  }
  ride(b) {
    const q = rampAt(b.ramp); b.rv += (-G * q.d[1] - 9 * q.d[2]) * H; b.rv *= 1 - .1 * H;
    if (b.sure) b.rv = Math.max(b.rv, 7.5); b.rv = Math.min(b.rv, 17);
    b.ramp += b.rv * H; const e = rampAt(Math.max(0, b.ramp)); b.x = e.p[0]; b.y = e.p[1]; b.h = e.p[2]; b.vx = e.d[0] * b.rv; b.vy = e.d[1] * b.rv;
    if (!b.sure && b.ramp > 3.2) { b.sure = true; }
    if (b.ramp <= 0) { b.ramp = null; b.h = 0; b.y = L.ramp[0][1] - .25; b.vy = Math.min(b.vy, -2); b.noramp = this.t + .25; }
    else if (b.ramp >= rampLen) { b.ramp = null; b.h = 0; b.vx = 0; b.vy = -4; this.emit('ramp', b); }
  }
  roll(b) {
    b.vy -= G * H; const f = 1 - .06 * H; b.vx *= f; b.vy *= f;
    const v = Math.hypot(b.vx, b.vy); if (v > VMAX) { b.vx *= VMAX / v; b.vy *= VMAX / v; }
    const py = b.y; b.x += b.vx * H; b.y += b.vy * H;
    if (b.lane) { if (b.y < -8.2) { b.y = -8.2; if (b.vy < -1.5) this.emit('tick', b, -b.vy); b.vy = b.vy < -1.5 ? -b.vy * .25 : 0; b.vx = 0; b.ready = Math.abs(b.vy) < .3; } else b.ready = false; if (b.y > 5.4 || b.x < 4) { b.lane = false; this.emit('launched', b); } }
    for (const s of segs) this.cap(b, s);
    if (!b.lane) this.cap(b, gate);
    // left gate opens for balls climbing the orbit, closes for balls coming over the top
    if (b.x < -3 && b.y < 6.2) b.under = true; else if (b.x > -2.4) b.under = false;
    if (!b.under) this.cap(b, lg);
    for (let i = 0; i < 3; i++) if (this.bugsUp[i]) this.cap(b, bugSegs[i]);
    for (const f of this.flip) this.flipper(b, f);
    this.bumpers.forEach(([x, y], i) => this.disc(b, x, y, L.br, 11.5, 'bumper', i));
    if (!b.lane) for (let i = 0; i < this.props.length; i++) {
      const q = this.props[i]; if (!q.on) continue; const d = Math.hypot(b.x - q.x, b.y - q.y);
      if (q.k === 'mud') { if (d < q.r) { const s = 1 - 1.5 * H; b.vx *= s; b.vy *= s; if (!(q.cd > 0) && Math.hypot(b.vx, b.vy) > 3) { q.cd = .09; this.emit('mud', b, i); } } }
      else if (q.k === 'drop') { if (d < q.r + R + .08) { q.on = false; this.emit('prop', b, i); } }
      else this.disc(b, q.x, q.y, q.r, q.k === 'snail' ? 6 : 4, 'prop', i);
    }
    if (this.wind && !b.lane) b.vx += Math.sin(this.t * .7) * this.wind * H;
    const T = this.toad; T.x += 0; const dx = b.x - T.x, dy = b.y - T.y;
    if (T.open && dx * dx + dy * dy < (T.r + R) ** 2 && dy < -.45 * Math.abs(dx)) { this.emit('swallow', b); return; }
    this.disc(b, T.x, T.y, T.r, 3.2, 'toad', 0);
    // rain pipe entrance
    if (py < 1.12 && b.y >= 1.12 && b.x > 1.5 && b.x < 3.2 && b.vy > 4 && !(b.noramp > this.t)) { b.ramp = .1; b.rv = Math.max(v * .92, 0); b.sure = v > 11.5; this.emit('pipe', b, v); return; }
    // aim help: a shot that is nearly right bends towards the rain pipe
    if (b.y > -3.5 && b.y < 1 && b.vy > 9) { const tt = (1.1 - b.y) / b.vy, m = b.x + b.vx * tt - 2.38; if (Math.abs(m) < .95) b.vx -= m / Math.max(tt, .05) * 9 * H; }
    if (b.y > -3 && b.y < .2 && b.vy > 9 && b.vx < 0) { const tt = (.5 - b.y) / b.vy, m = b.x + b.vx * tt + 4.55; if (Math.abs(m) < .8) b.vx -= m / Math.max(tt, .05) * 9 * H; }
    // left orbit spinner
    if ((py - L.spinner[1]) * (b.y - L.spinner[1]) < 0 && b.x < -4.1) this.emit('spin', b, b.vy);
    if (b.x < -4.1 && py < 3.2 && b.y >= 3.2 && b.vy > 4) b.orb = this.t; if (b.orb && this.t - b.orb < 2.5 && b.x > 1 && b.y > 5) { b.orb = 0; this.emit('orbit', b); }
    // outlanes
    if (this.kick && b.y < -7.6 && b.x < -4.15) { this.kick = false; b.vx = 0; b.x = -4.57; b.vy = 25; this.emit('kick', b); }
    if (b.y < -9.5 && !b.lane) b.dead = true;
    if (b.y > -5.5 && !b.lane) { if (b.qx == null || Math.hypot(b.x - b.qx, b.y - b.qy) > .8) { b.qx = b.x; b.qy = b.y; b.qt = this.t; } else if (this.t - b.qt > 3) { b.vx += (b.x > 0 ? -1 : 1) * (4 + Math.random() * 4); b.vy += 6; b.qt = this.t; } }
    if (v < .35 && !b.lane) { b.still += H; if (b.still > 2) { b.vx += (Math.random() - .5) * 6; b.vy += 3; b.still = 0; } } else b.still = 0;
  }
  cap(b, s) {
    const dx = s.bx - s.ax, dy = s.by - s.ay, t = Math.max(0, Math.min(1, ((b.x - s.ax) * dx + (b.y - s.ay) * dy) / (dx * dx + dy * dy)));
    let nx = b.x - s.ax - t * dx, ny = b.y - s.ay - t * dy; const d = Math.hypot(nx, ny), m = R + s.r; if (d >= m || d < 1e-7) return;
    nx /= d; ny /= d; b.x += nx * (m - d); b.y += ny * (m - d); const vn = b.vx * nx + b.vy * ny; if (vn >= 0) return;
    if (s.sling && vn < -2.2) { b.vx -= vn * nx; b.vy -= vn * ny; b.vx += nx * 12; b.vy += ny * 12; this.emit('sling', b, s.sling - 1); return; }
    const e = vn > -1 ? 0 : s.e; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny;
    if (s.bug && vn < -1.3) this.emit('bug', b, s.bug - 1); else if (vn < -4) this.emit('wall', b, -vn);
  }
  disc(b, x, y, r, kick, ev, i) {
    let nx = b.x - x, ny = b.y - y; const d = Math.hypot(nx, ny); if (d >= r + R || d < 1e-6) return; nx /= d; ny /= d; b.x = x + nx * (r + R); b.y = y + ny * (r + R);
    const vn = b.vx * nx + b.vy * ny; if (vn >= 0) return; const out = Math.max(-vn * .5, kick); b.vx += nx * (out - vn); b.vy += ny * (out - vn); this.emit(ev, b, i, -vn);
  }
  flipper(b, f) {
    const c = Math.cos(f.a) * f.s, s = Math.sin(f.a), rx = b.x - f.x, ry = b.y - f.y, t = Math.max(0, Math.min(1, (rx * c + ry * s) / L.flen));
    let nx = rx - t * L.flen * c, ny = ry - t * L.flen * s; const d = Math.hypot(nx, ny), m = R + .25 - .1 * t; if (d >= m || d < 1e-6) return; nx /= d; ny /= d;
    b.x += nx * (m - d); b.y += ny * (m - d);
    const w = f.w * f.s, vx = -w * (b.y - f.y), vy = w * (b.x - f.x), vn = (b.vx - vx) * nx + (b.vy - vy) * ny; if (vn >= 0) return;
    const e = vn > -1.2 ? 0 : f.w ? .3 : .28; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny;
    // a touch of rubber grip keeps aimed shots honest
    if (f.w) { const tx = -ny, ty = nx, vt = (b.vx - vx) * tx + (b.vy - vy) * ty; b.vx -= tx * vt * .05; b.vy -= ty * vt * .05; }
    if (f.w && vn < -4) this.emit('flipHit', b, -vn);
  }
}
