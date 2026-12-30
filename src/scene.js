import { Engine } from '@babylonjs/core/Engines/engine';
import { Scene } from '@babylonjs/core/scene';
import { TargetCamera } from '@babylonjs/core/Cameras/targetCamera';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { VertexBuffer } from '@babylonjs/core/Buffers/buffer';
import { ShaderMaterial } from '@babylonjs/core/Materials/shaderMaterial';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { ShaderStore } from '@babylonjs/core/Engines/shaderStore';
import { Vector3, Quaternion, Matrix } from '@babylonjs/core/Maths/math.vector';
import { Color4 } from '@babylonjs/core/Maths/math.color';
import { Viewport } from '@babylonjs/core/Maths/math.viewport';
import L from './layout.json';
import L2 from './layout2.json';
const V = (x, y, h = 0) => new Vector3(x, h, y);
const G = ShaderStore.ShadersStore;
G.bakedVertexShader = `precision highp float;attribute vec3 position;attribute vec4 day,night;uniform mat4 viewProjection;uniform float time,mixN;varying vec3 c;
void main(){vec3 p=position;float o=smoothstep(5.3,6.5,max(abs(p.x),max(-p.z-4.6,length(vec2(p.x,p.z-4.)))));float s=o*clamp(p.y,0.,2.5)*.045;p.x+=sin(time*1.3+p.x*.9+p.z*.7)*s;p.z+=cos(time*1.1+p.x*.6)*s;c=mix(day.rgb,night.rgb,mixN);gl_Position=viewProjection*vec4(p,1.);}`;
G.bakedFragmentShader = `precision highp float;varying vec3 c;uniform vec3 tint;void main(){gl_FragColor=vec4(c*tint,1.);}`;
G.groundVertexShader = `precision highp float;attribute vec3 position;attribute vec2 uv;uniform mat4 viewProjection;varying vec2 u;varying vec2 w;void main(){u=uv;w=position.xz;gl_Position=viewProjection*vec4(position,1.);}`;
G.groundFragmentShader = `precision highp float;varying vec2 u,w;uniform sampler2D day,night;uniform float mixN,time;uniform vec3 tint;uniform vec2 pond;
void main(){vec2 d=(w-pond)*vec2(1.,1.2);float r=length(d);float k=smoothstep(1.95,1.7,r);vec2 q=u+k*vec2(sin(w.y*7.+time*1.7),cos(w.x*6.+time*1.4))*.0016;
vec3 c=mix(texture2D(day,q).rgb,texture2D(night,q).rgb,mixN);c+=k*pow(max(0.,sin(w.x*9.+time)*sin(w.y*11.-time*1.3)),14.)*.35;gl_FragColor=vec4(c*tint,1.);}`;
G.toyVertexShader = `precision highp float;attribute vec3 position,normal;attribute vec4 color;uniform mat4 world,viewProjection;varying vec3 n,p,c;void main(){vec4 q=world*vec4(position,1.);p=q.xyz;n=mat3(world[0].xyz,world[1].xyz,world[2].xyz)*normal;c=color.rgb;gl_Position=viewProjection*q;}`;
G.toyFragmentShader = `precision highp float;varying vec3 n,p,c;uniform vec3 eye,key,keyC,sky,bounce,tint;uniform float gloss,flash;
void main(){vec3 N=normalize(n),E=normalize(eye-p);if(dot(N,E)<0.)N=-N;vec3 a=c*c;float d=max(0.,dot(N,key)*.75+.25);vec3 l=keyC*d*d*1.25+mix(bounce,sky,N.y*.5+.5);vec3 o=a*l;
vec3 H=normalize(key+E);float s=pow(max(0.,dot(N,H)),mix(12.,160.,gloss));vec3 R=reflect(-E,N);float w=smoothstep(.55,.62,R.y)*smoothstep(.98,.9,R.y);float f=pow(1.-max(0.,dot(N,E)),3.);
o+=keyC*s*gloss*.9+sky*(w*.12+f*.55)*(gloss*.8+.2);o=mix(o,vec3(1.,.95,.8),flash);o=o/(1.+max(vec3(0.),o-.75)*.7);gl_FragColor=vec4(sqrt(o)*tint,1.);}`;
G.quadVertexShader = `precision highp float;attribute vec3 position;attribute vec4 color;attribute vec3 k;uniform mat4 viewProjection;varying vec4 c;varying vec3 u;void main(){c=color;u=k;gl_Position=viewProjection*vec4(position,1.);}`;
G.quadFragmentShader = `precision highp float;varying vec4 c;varying vec3 u;
void main(){float r=length(u.xy),a;vec3 col=c.rgb;if(u.z<.5)a=pow(max(0.,1.-r),1.6);else if(u.z<1.5){a=smoothstep(1.,.93,r);col=mix(col*1.25,col*.6,smoothstep(.72,.8,r));col+=.25*smoothstep(.5,.0,length(u.xy-vec2(-.25,.3)));}
else if(u.z<2.5){float v=u.y+abs(u.x)*.8;a=smoothstep(.62,.55,v)*smoothstep(-.22,-.15,v)*smoothstep(1.,.92,abs(u.x));}else if(u.z<3.5)a=smoothstep(1.,.95,r)*smoothstep(.7,.78,r);else {float g=atan(u.y,u.x);a=smoothstep(1.,.85,r/(.62+.38*cos(g*5.)));}
a*=c.a;if(a<.004)discard;gl_FragColor=vec4(col,a);}`;
const WORLDS = [
  { n: 0, tint: [1.04, 1, .94], keyC: [1.5, 1.2, .8], sky: [.5, .52, .5], bounce: [.3, .24, .12], bg: '#2f7440' },
  { n: 1, tint: [1.12, 1.1, 1.06], keyC: [1.25, .85, .5], sky: [.3, .42, .72], bounce: [.22, .16, .12], bg: '#0b2a38' },
  { n: .42, tint: [1.2, 1.0, 1.06], keyC: [1.4, .98, .85], sky: [.55, .45, .6], bounce: [.28, .18, .16], bg: '#3c5a55' },
  { n: 0, tint: [1.06, 1.1, 1.1], keyC: [1.5, 1.42, 1.2], sky: [.58, .66, .74], bounce: [.26, .3, .16], bg: '#4a9a50' },
];
class Quads {
  constructor(sc, n, add, group) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 12); this.c = new Float32Array(n * 16); this.k = new Float32Array(n * 12); const ix = [];
    for (let q = 0; q < n; q++) ix.push(q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3);
    const m = this.m = new Mesh('q', sc); m.setVerticesData('position', this.p, true); m.setVerticesData('color', this.c, true, 4); m.setVerticesBuffer(this.kb = new VertexBuffer(sc.getEngine(), this.k, 'k', true, false, 3)); m.setIndices(ix); m.alwaysSelectAsActiveMesh = true; m.doNotSyncBoundingInfo = true;
    const t = m.material = new ShaderMaterial('q', sc, 'quad', { attributes: ['position', 'color', 'k'], uniforms: ['viewProjection'], needAlphaBlending: true }); t.backFaceCulling = false; t.disableDepthWrite = true; t.alphaMode = add ? 1 : 2; m.alphaIndex = group; m.hasVertexAlpha = true;
  }
  add(x, y, z, ax, ay, az, bx, by, bz, r, g, b, a, kind) {
    if (this.i >= this.n) return; const o = this.i++ * 4;
    for (let q = 0; q < 4; q++) { const s = q === 0 || q === 3 ? -1 : 1, t = q < 2 ? -1 : 1, v = (o + q) * 3, w = (o + q) * 4; this.p[v] = x + ax * s + bx * t; this.p[v + 1] = y + ay * s + by * t; this.p[v + 2] = z + az * s + bz * t; this.k[v] = s; this.k[v + 1] = t; this.k[v + 2] = kind; this.c[w] = r; this.c[w + 1] = g; this.c[w + 2] = b; this.c[w + 3] = a; }
  }
  flat(x, y, h, r, col, a, kind, rot = 0) { const c = Math.cos(rot) * r, s = Math.sin(rot) * r; this.add(x, h, y, c, 0, s, -s, 0, c, ...col, a, kind); }
  done() { for (let v = this.i * 12; v < this.last * 12; v++) this.p[v] = 0; this.last = this.i; this.m.updateVerticesData('position', this.p); this.m.updateVerticesData('color', this.c); this.kb.update(this.k); this.i = 0; }
}
export async function createView(canvas, onProgress) {
  const engine = new Engine(canvas, true, { preserveDrawingBuffer: false, stencil: false, powerPreference: 'high-performance', audioEngine: false }, false);
  const sc = new Scene(engine); sc.skipPointerMovePicking = true; sc.autoClear = true; sc.detachControl(); sc.skipFrustumClipping = true;
  const get = async u => { const r = await fetch(u); if (!r.ok) throw Error(u); onProgress(); return r; };
  const AT = { int16: Int16Array, uint8: Uint8Array, uint32: Uint32Array, float32: Float32Array }, parts = {}, tables = [];
  const bytes = (m, d, k) => m.setVerticesBuffer(new VertexBuffer(engine, d, k, false, false, 4, false, 0, 4, VertexBuffer.UNSIGNED_BYTE, true));
  const mats = [], uni = { tint: new Vector3(1, 1, 1), keyC: new Vector3(1, 1, 1), sky: new Vector3(1, 1, 1), bounce: new Vector3(1, 1, 1), n: 0 };
  // one baked table per world; world 2 streams in while the menu is already up
  async function loadTable(n) {
    const sfx = n ? n + 1 : '', body = new Uint8Array(await (await get(`art/world${sfx}.bin`)).arrayBuffer());
    const raw = body[0] === 0x1f && body[1] === 0x8b ? await new Response(new Blob([body]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : body.buffer;
    const hl = new DataView(raw).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, hl))), base = 4 + hl, rd = ([o, c, t]) => new AT[t](raw, base + o, c); let e0;
    for (const e of head) e.n === 'table' ? e0 = e : parts[e.n] = { e, rd };
    const table = new Mesh('table', sc); table.setVerticesData('position', Float32Array.from(rd(e0.p), v => v / 900)); bytes(table, rd(e0.d), 'day'); bytes(table, rd(e0.e), 'night'); table.setIndices(rd(e0.i));
    const bm = table.material = new ShaderMaterial('b', sc, 'baked', { attributes: ['position', 'day', 'night'], uniforms: ['viewProjection', 'time', 'mixN', 'tint'] }); bm.backFaceCulling = false; table.alwaysSelectAsActiveMesh = true;
    const floor = new Mesh('floor', sc); floor.setVerticesData('position', [-5.2, 0, -9.8, 5.2, 0, -9.8, 5.2, 0, 9.2, -5.2, 0, 9.2]); floor.setVerticesData('uv', [0, 0, 1, 0, 1, 1, 0, 1]); floor.setIndices([0, 1, 2, 0, 2, 3]); floor.alwaysSelectAsActiveMesh = true;
    const gm = floor.material = new ShaderMaterial('g', sc, 'ground', { attributes: ['position', 'uv'], uniforms: ['viewProjection', 'time', 'mixN', 'tint', 'pond'], samplers: ['day', 'night'] }); gm.backFaceCulling = false; gm.setVector2('pond', n ? { x: 99, y: 99 } : { x: L.toad[0], y: L.toad[1] });
    if (n) { table.setEnabled(false); floor.setEnabled(false); }
    await Promise.all(['day', 'night'].map(k => new Promise((ok, no) => { const t = new Texture(`art/floor${sfx}_${k}.webp`, sc, false, true, Texture.TRILINEAR_SAMPLINGMODE, () => { onProgress(); ok(); }, (m) => no(Error(m))); t.anisotropicFilteringLevel = 8; t.wrapU = t.wrapV = 0; gm.setTexture(k, t); })));
    tables[n] = { table, floor, bm, gm };
  }
  await loadTable(0);
  const geo = {};
  const part = (name, gloss = .5, parent) => {
    let m; if (geo[name]) m = geo[name].clone(name); else { const { e, rd } = parts[name]; m = geo[name] = new Mesh(name, sc); m.setVerticesData('position', rd(e.f)); m.setVerticesData('normal', rd(e.q)); bytes(m, rd(e.c), 'color'); m.setIndices(rd(e.i)); m.setEnabled(false); m = m.clone(name); }
    m.setEnabled(true); m.parent = parent || null; m.alwaysSelectAsActiveMesh = true;
    const t = m.material = new ShaderMaterial(name, sc, 'toy', { attributes: ['position', 'normal', 'color'], uniforms: ['world', 'viewProjection', 'eye', 'key', 'keyC', 'sky', 'bounce', 'tint', 'gloss', 'flash'] }); t.backFaceCulling = false; t.setFloat('gloss', gloss); t.setFloat('flash', 0); t.setVector3('key', new Vector3(-.5, .75, .15).normalize()); mats.push(t); return m;
  };
  const node = p => { const n = new TransformNode('n', sc); n.parent = p || null; return n; };
  // actors
  let bumpers = [], bumpAt = [], props = [];
  const flips = L.flippers.map(f => { const n = node(); n.position = V(f.x, f.y); const m = part('flipper', .6, n); if (f.s < 0) m.scaling.x = -1; return n; });
  const bugs = L.bugs.map(([x, y]) => { const m = part('bug', .9); m.position = V(x, y); return m; });
  const lily = part('lily', .2), toad = node(), tb = part('toad', .5, toad), lip = part('toadLip', .3, toad), mouth = part('toadMouth', .3, toad), crown = part('crown', .9, toad); lip.position = new Vector3(0, .74, -1.03); mouth.position = new Vector3(0, .58, -.98); crown.position = new Vector3(0, 1.32, .02);
  const te = [-1, 1].map(q => { const n = node(toad); n.position = new Vector3(q * .5, 1.44, -.56); const e = part('toadEye', 1, n), l = part('lid', .45, n); return { n, e, l, q }; }); let lidA = .5;
  // world 2: Pica on the moon, built once her parts have arrived
  let W2 = null, tw = 0;
  function initTree() {
    if (W2) return; const pica = node(), body = part('pica', .75, pica), head = node(pica), hd = part('picaHead', .8, head); head.position = new Vector3(0, 1.28, -.32);
    const eyes = [-1, 1].map(q => { const e = part('picaEye', 1, head), l = part('picaLid', .5, head); e.position = new Vector3(q * .24, .5, -.44); l.position = e.position.clone(); return { e, l, q }; });
    const wings = [-1, 1].map(q => { const n = node(pica), m = part('picaWing', .5, n); n.position = new Vector3(q * .72, 1.08, .05); if (q < 0) m.scaling.x = -1; return { n, q }; });
    const moon = part('moon', .1); moon.position = new Vector3(L2.toad[0], .5, L2.toad[1]); const eggs = part('egg', .85); eggs.rotationQuaternion = new Quaternion(); W2 = { pica, body, head, hd, eyes, wings, moon, egg: eggs, q: new Quaternion(), hop: 0, lid: .4 }; setTable(tw);
  }
  function setTable(n) {
    tw = n; tables.forEach((t, i) => { t.table.setEnabled(i === n); t.floor.setEnabled(i === n); }); const l = n ? L2 : L;
    bugs.forEach((m, i) => { m.position.x = l.bugs[i][0]; m.position.z = l.bugs[i][1]; m.rotation.y = n ? Math.PI : 0; }); spinner.position.x = l.spinner[0]; lily.setEnabled(!n); plunger.setEnabled(!n);
    if (W2) { W2.pica.setEnabled(!!n); W2.moon.setEnabled(!!n); W2.egg.setEnabled(false); }
  }
  const spinner = part('spinner', .6); spinner.position = V(L.spinner[0], L.spinner[1], .5);
  const gates = [part('gate', .5), part('gate', .5)]; gates[0].position = V(5, 5.05); gates[0].rotation.y = -Math.atan2(.75, .75); gates[1].position = V(-3.2, 6.5); gates[1].rotation.y = Math.atan2(.86, .54) ; gates[1].scaling.x = 1.2;
  const plunger = part('plunger', .5); plunger.position = V(4.62, -9.75);
  const rollys = [0, 1, 2, 3].map(() => { const n = node(), s = part('rolly', .75, n), f = part('rollyFace', .95, n); s.rotationQuaternion = new Quaternion(); f.rotationQuaternion = new Quaternion(); n.setEnabled(false); return { n, s, f, e: 0, q: new Quaternion(), id: 0 }; });
  const shadow = new Quads(sc, 34, false, 1), lamps = new Quads(sc, 130, false, 2), fx = new Quads(sc, 220, false, 5);
  // camera
  const cam = new TargetCamera('c', V(0, -20, 20), sc); cam.minZ = 3; cam.maxZ = 90; cam.fov = .5; let up = new Vector3(0, 1, 0), right = new Vector3(1, 0, 0);
  const pose = { game: null, menu: null }, view = { mix: 0, target: 0, shake: 0, insetTop: .1, insetBot: .02 };
  function solve(pts, pitch, asp, top, bot, side) {
    const c = Math.cos(pitch), s = Math.sin(pitch), th = Math.tan(cam.fov / 2); let best;
    // camera sits at target - dir*d ; find the nearest distance where every point fits
    const fit = (d, ty) => { let x = 0, a = -9, b = 9; for (const [px, py, h] of pts) { const ry = py - ty, zc = d + ry * c - h * s, yc = ry * s + h * c; x = Math.max(x, Math.abs(px) / (zc * th * asp)); a = Math.max(a, yc / (zc * th)); b = Math.min(b, yc / (zc * th)); } return { x, a, b }; };
    let lo = 8, hi = 90, ty = 0;
    for (let i = 0; i < 40; i++) { const d = (lo + hi) / 2; let l = -14, h = 14; for (let j = 0; j < 30; j++) { ty = (l + h) / 2; const f = fit(d, ty); (1 - 2 * top - f.a) - (f.b - (-1 + 2 * bot)) > 0 ? h = ty : l = ty; } const f = fit(d, ty); f.x <= side && f.a <= 1 - 2 * top + .002 && f.b >= -1 + 2 * bot - .002 ? (hi = d, best = { d, ty }) : lo = d; }
    best ||= { d: 60, ty: 0 }; return { pos: V(0, best.ty - best.d * c, best.d * s), at: V(0, best.ty) };
  }
  function resize() {
    const r = canvas.parentElement.getBoundingClientRect(), px = r.width * r.height, dpr = Math.min(window.devicePixelRatio || 1, Math.sqrt(2.5e6 / px), 2.5) * view.q; engine.setHardwareScalingLevel(1 / dpr); engine.resize(true);
    const asp = r.width / r.height;
    pose.game = solve([[5.15, -8.9, 0], [5.4, -4, .6], [5.4, 4, .8], [0, 9.3, .8]], asp < .6 ? 1.02 : 1.0, asp, view.insetTop, view.insetBot, 1);
    pose.menu = { pos: V(-.6, -11.5, 6.4), at: V(.2, 1.2, 1.1) };
  }
  view.q = 1;
  const cp = new Vector3(), ca = new Vector3(), tmp = new Quaternion(), ax = new Vector3(), S2 = new Vector3();
  const faceQ = Quaternion.RotationAxis(new Vector3(1, 0, 0), .75);
  let W = WORLDS[0], flashB = [0, 0, 0, 0, 0, 0], flashT = 0, bugA = [1, 1, 1], time = 0; const P = [];
  const lerp = (a, b, k) => a + (b - a) * k;
  function burst(x, y, h, n, col, sp = 4, kind = 0, size = .14) { for (let i = 0; i < n && P.length < 170; i++) { const a = Math.random() * 6.28, v = sp * (.4 + Math.random() * .6); P.push({ x, y, h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vh: sp * (.5 + Math.random()), l: 1, d: 1.2 + Math.random(), col: Array.isArray(col[0]) ? col[i % col.length] : col, kind, s: size * (.6 + Math.random() * .8), r: Math.random() * 6 }); } }
  const ff = Array.from({ length: 26 }, (_, i) => ({ x: (Math.random() - .5) * 15, y: -8 + Math.random() * 19, h: .8 + Math.random() * 2, p: Math.random() * 9 }));
  const FR = [], BR = new Vector3(1.5, 1.2, .7), DK = new Vector3(.2, .24, .3), glow = (x, y, h, s, a, core) => fx.add(x, h, y, right.x * s, right.y * s, right.z * s, up.x * s, up.y * s, up.z * s, 1, core ? 1 : .84, core ? .8 : .35, a, 0);
  const st = { spin: 0, spinV: 0, wake: 0, open: 0, squash: 0, chew: 0, crown: false, charge: 0, dead: 0 };
  function update(dt, w, g) {
    time += dt; const k = 1 - Math.exp(-dt * 1.6); uni.n = lerp(uni.n, W.n, k);
    for (const u of ['tint', 'keyC', 'sky', 'bounce']) { uni[u].x = lerp(uni[u].x, W[u][0], k); uni[u].y = lerp(uni[u].y, W[u][1], k); uni[u].z = lerp(uni[u].z, W[u][2], k); }
    const c = W.c ||= Color4.FromHexString(W.bg + 'ff'); sc.clearColor.r = lerp(sc.clearColor.r, c.r, k); sc.clearColor.g = lerp(sc.clearColor.g, c.g, k); sc.clearColor.b = lerp(sc.clearColor.b, c.b, k);
    const tb_ = tables[tw]; for (const m of [tb_.bm, tb_.gm]) { m.setFloat('time', time); m.setFloat('mixN', uni.n); m.setVector3('tint', uni.tint); }
    // camera
    view.mix += (view.target - view.mix) * (1 - Math.exp(-dt * 2.6)); const e = view.mix * view.mix * (3 - 2 * view.mix); Vector3.LerpToRef(pose.menu.pos, pose.game.pos, e, cp); Vector3.LerpToRef(pose.menu.at, pose.game.at, e, ca);
    if (e < .98) { cp.x += Math.sin(time * .18) * .7 * (1 - e); }
    view.shake *= Math.exp(-dt * 9); cp.x += Math.sin(time * 71) * view.shake * .12; cp.z += Math.cos(time * 63) * view.shake * .12; cam.position.copyFrom(cp); cam.setTarget(ca); right = cam.getDirection(Vector3.Right()); up = cam.getDirection(Vector3.Up());
    for (const m of mats) { m.setVector3('eye', cp); m.setVector3('tint', uni.tint); m.setVector3('keyC', uni.keyC); m.setVector3('sky', uni.sky); m.setVector3('bounce', uni.bounce); }
    // bumpers, flippers
    bumpers.forEach((m, i) => { const f = flashB[i] = Math.max(0, flashB[i] - dt * 4), b = Math.sin(f * 9) * f; m.scaling.set(1 + b * .2, 1 - b * .28, 1 + b * .2); m.material.setFloat('flash', f * f * .45); shadow.flat(bumpAt[i][0] + .1, bumpAt[i][1] - .06, .012, 1.05, [0, .05, .04], .55, 0); });
    flips.forEach((n, i) => { n.rotation.y = -w.flip[i].a * w.flip[i].s; });
    bugs.forEach((m, i) => { bugA[i] = lerp(bugA[i], w.bugsUp[i] ? 1 : 0, 1 - Math.exp(-dt * 12)); m.position.y = -.75 * (1 - bugA[i]); m.rotation.z = Math.sin(time * 2 + i) * .04; m.setEnabled(bugA[i] > .04); });
    // the toad
    const T = w.toad, tree = tw === 1;
    if (!tree) {
    toad.position.set(T.x, .1, T.y); lily.position.set(T.x, 0, T.y - .05); const awake = st.wake = lerp(st.wake, g.boss ? 1 : 0, 1 - Math.exp(-dt * 6)); st.open = lerp(st.open, T.open ? 1 : 0, 1 - Math.exp(-dt * 14)); st.squash *= Math.exp(-dt * 6); st.chew = Math.max(0, st.chew - dt);
    const br = Math.sin(time * (g.boss ? 3.4 : 1.5)) * .022 + Math.sin(time * 26) * st.squash * .16 + (st.chew > 0 ? Math.sin(time * 20) * .05 : 0); toad.scaling.set(1.06 + br, 1.06 - br * 1.3 + awake * .06, 1.06 + br); tb.material.setFloat('flash', flashT = Math.max(0, flashT - dt * 3.5));
    mouth.scaling.set(.72 * st.open + .001, .8 * st.open + .001, .5 * st.open + .001); lip.setEnabled(st.open < .3); crown.setEnabled(st.crown);
    const bl = w.balls[0], look = g.menu ? Math.sin(time * .5) * .35 : bl ? Math.atan2(bl.x - T.x, T.y - bl.y) : 0, bt = time % (awake > .5 || g.menu ? 3.7 : 5.5), blink = bt < .16 || st.chew > 0; lidA = lerp(lidA, blink ? -.75 : g.menu ? 1.0 : lerp(.68, 1.5, awake) - Math.min(.3, st.squash * .4), 1 - Math.exp(-dt * (blink ? 30 : 12)));
    te.forEach(({ e, l, q }) => { e.rotation.y = -Math.max(-.6, Math.min(.6, look)); e.rotation.x = g.menu ? -.45 : 0; l.rotation.x = lidA; l.rotation.z = -q * .18 * awake; });
    shadow.flat(T.x + .1, T.y - .1, .02, 1.75, [0, .08, .1], .5, 0);
    } else {
      // Bufo is the launcher: cheeks swell with the charge, then PTOOEY
      const lane = w.balls.find(b => b.lane), rdy = lane && lane.ready, c = st.charge; st.spit = Math.max(0, (st.spit || 0) - dt * 2.6); st.open = lerp(st.open, st.spit > 0 ? 1 : rdy ? .42 - c * .3 : 0, 1 - Math.exp(-dt * 16));
      const puff = c * .24 + Math.sin(st.spit * 9) * st.spit * .2, br = Math.sin(time * 2) * .015; toad.position.set(4.62, .42, -9.12); toad.scaling.set(.56 * (1.02 + puff + br), .56 * (1.05 - puff * .4 - br), .56 * (1.02 + puff)); tb.material.setFloat('flash', 0);
      mouth.scaling.set(.72 * st.open + .001, .8 * st.open + .001, .5 * st.open + .001); lip.setEnabled(st.open < .3); crown.setEnabled(false);
      const blink = time % 3.9 < .15; lidA = lerp(lidA, blink ? -.75 : 1.2 + c * .4, 1 - Math.exp(-dt * (blink ? 30 : 12))); te.forEach(({ e, l, q }) => { e.rotation.y = lane ? 0 : .5; e.rotation.x = .35; l.rotation.x = lidA; l.rotation.z = -q * .1; });
      if (W2) {
        const P2 = W2, bl = w.balls.find(b => !b.egg && !b.lane), look = bl ? Math.max(-.8, Math.min(.8, Math.atan2(bl.x - T.x, T.y - bl.y))) : Math.sin(time * .5) * .3; st.squash *= Math.exp(-dt * 5); P2.hop = Math.max(0, P2.hop - dt * 1.7); const h = Math.sin(P2.hop * Math.PI) * 1.1, wake = st.wake = lerp(st.wake, g.boss ? 1 : 0, 1 - Math.exp(-dt * 5)), won = g.freed ? 1 : 0; st.fly = lerp(st.fly || 0, won, 1 - Math.exp(-dt * 1.2));
        P2.pica.position.set(T.x + st.fly * 1.9, .72 + h + Math.sin(time * 1.6) * .025 + st.fly * .3, T.y + .15); P2.pica.rotation.z = Math.sin(time * 24) * st.squash * .16; P2.pica.scaling.set(1 + st.squash * .06, 1 - st.squash * .1, 1); P2.head.rotation.y = -look * (.35 + wake * .5); P2.head.rotation.x = .5 + wake * .12 + Math.sin(time * 1.6) * .03; const flash = flashT = Math.max(0, flashT - dt * 3.5); P2.body.material.setFloat('flash', flash * .5); P2.hd.material.setFloat('flash', flash * .5);
        const flap = P2.hop > 0 || st.fly > .05 && st.fly < .95 ? Math.sin(time * 26) * .8 : T.open ? .35 + Math.sin(time * 5) * .18 : 0, shut = g.boss && !T.open; P2.sh = lerp(P2.sh || 0, shut ? 1 : 0, 1 - Math.exp(-dt * 12));
        for (const o of P2.wings) { o.n.rotation.z = o.q * (flap - .28 * (1 - wake)); o.n.rotation.y = o.q * (P2.sh * 1.75 + (1 - wake) * .75); }
        const bk = time % 4.3 < .15; P2.lid = lerp(P2.lid, bk || st.squash > .5 ? -.7 : lerp(.95, 1.5, wake), 1 - Math.exp(-dt * (bk ? 30 : 10))); for (const o of P2.eyes) { o.l.rotation.x = P2.lid; o.l.rotation.z = -o.q * (wake * .35 * (1 - st.fly)); }
        P2.moon.position.y = .5 + st.fly * st.fly * 9; P2.moon.position.z = L2.toad[1] + st.fly * st.fly * 5; P2.moon.scaling.setAll(.98); P2.moon.rotation.y = time * .15; P2.moon.material.setFloat('flash', .35); const mg = (1 - uni.n) * .35 + .4; lamps.flat(L2.toad[0], L2.toad[1], .03, 3.2, [1, .92, .62], mg * .55 * (1 - st.fly), 0); fx.add(P2.moon.position.x, P2.moon.position.y + .3, P2.moon.position.z, right.x * 2.6, right.y * 2.6, right.z * 2.6, up.x * 2.6, up.y * 2.6, up.z * 2.6, 1, .94, .7, mg * .6, 0);
        const eg = w.balls.find(b => b.egg); P2.egg.setEnabled(!!eg); if (eg) { const v = Math.hypot(eg.vx, eg.vy), wob = g.wobble ? Math.sin(time * 19) * Math.max(0, Math.sin(time * 1.7)) * .16 : 0; if (v > .01) { ax.set(eg.vy / v, 0, -eg.vx / v); Quaternion.RotationAxisToRef(ax, v * dt * w.slow / L.ball, tmp); tmp.multiplyToRef(P2.q, P2.q); P2.q.normalize(); } P2.egg.rotationQuaternion.copyFrom(P2.q); P2.egg.position.set(eg.x + wob * .3, L.ball + (eg.h || 0), eg.y); P2.egg.scaling.set(1.2 * (1 + wob), 1.2 * (1 - wob), 1.2); shadow.flat(eg.x + .07, eg.y - .05, .03, .5, [0, .03, .03], .75, 0); if (g.goal === 'egg') lamps.flat(eg.x, eg.y, .028, .62, [1, .9, .45], .55 + .4 * Math.sin(time * 6), 3); }
      }
    }
    st.spinV *= Math.exp(-dt * 1.1); st.spin += st.spinV * dt; spinner.rotation.x = st.spin; gates[0].position.y = 0; plunger.scaling.z = 1.05 - st.charge * .5;
    // the ball(s)
    for (const r of rollys) r.use = false;
    for (const b of w.balls) {
      if (b.egg) continue; let r = rollys.find(r => r.id === b.id) || rollys.find(r => !r.use && !w.balls.some(q => q.id === r.id)); if (!r) continue; if (r.id !== b.id) { r.id = b.id; r.e = 0; } r.use = true; r.n.setEnabled(!b.held); if (b.held) continue;
      const v = Math.hypot(b.vx, b.vy); r.n.position.set(b.x, L.ball + (b.h || 0), b.y); const calm = v < 2.4 || (b.lane && b.ready); r.e = lerp(r.e, calm ? 1 : 0, 1 - Math.exp(-dt * (calm ? 7 : 22)));
      if (v > .01 && !calm) { ax.set(b.vy / v, 0, -b.vx / v); Quaternion.RotationAxisToRef(ax, v * dt * w.slow / L.ball, tmp); tmp.multiplyToRef(r.q, r.q); r.q.normalize(); } else Quaternion.SlerpToRef(r.q, faceQ, 1 - Math.exp(-dt * 10), r.q);
      r.s.rotationQuaternion.copyFrom(r.q); r.f.rotationQuaternion.copyFrom(r.q); r.f.scaling.setAll(Math.max(.001, r.e)); r.f.setEnabled(r.e > .03); const j = calm ? 1 + Math.sin(time * 6) * .02 : 1; r.n.scaling.set(1.2, 1.2 * j, 1.2);
      shadow.flat(b.x + .07 + (b.h || 0) * .2, b.y - .05 - (b.h || 0) * .15, .03, .5 + (b.h || 0) * .1, [0, .03, .03], .75 / (1 + (b.h || 0) * .5), 0);
      if (v > 15 && P.length < 150) P.push({ x: b.x, y: b.y, h: .3 + (b.h || 0), vx: 0, vy: 0, vh: 0, l: .6, d: 2.6, col: [1, .78, .35], kind: 0, s: .34, r: 0, still: 1 });
    }
    for (const r of rollys) if (!r.use) { r.n.setEnabled(false); r.id = 0; }
    // lamps on the floor
    const lit = [1, .84, .3], off = [.16, .3, .2], pulse = .5 + .5 * Math.sin(time * 6);
    for (let i = 0; i < 5; i++) { const a = Math.PI * (.9 - i * .2), x = L.cx + Math.cos(a) * 2.12, y = -2.55 + Math.sin(a) * 2.12, on = i < g.task, cur = i === g.task; lamps.flat(x, y, .02, i === 4 ? .27 : .2, on ? lit : cur ? [1, .55 + .3 * pulse, .2] : off, on ? 1 : cur ? .55 + .45 * pulse : .8, 1); if (on || cur) lamps.flat(x, y, .025, .55, [1, .7, .2], .3 * (on ? 1 : pulse), 0); }
    const mx = x => tw ? 2 * L.cx - x : x, arrow = (x0, y0, x1, y1, n) => { x0 = mx(x0); x1 = mx(x1); const r = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2; for (let i = 0; i < n; i++) { const q = i / (n - 1), a = Math.max(0, Math.sin(time * 6 - i * 1.1)); lamps.flat(lerp(x0, x1, q), lerp(y0, y1, q), .022, .3, [1, .88, .35], .35 + .65 * a, 2, r); } };
    if (g.playing) {
      const id = g.goal; if (id === 'pipe') arrow(1.15, -2.3, 2.2, .5, 4); if (id === 'spin') arrow(-3.1, -1.75, -4.25, .8, 4); if (id === 'boss' || id === 'pica') arrow(.1, -.2, .33, 4.1, 5);
      if (id === 'mush') bumpAt.forEach(([x, y], i) => lamps.flat(x, y, .02, .95 + .06 * pulse, [1, .85, .35], .4 + .6 * Math.max(0, Math.sin(time * 6 - i * 2)), 3)); if (id === 'bugs') w.L.bugs.forEach(([x, y], i) => w.bugsUp[i] && lamps.flat(x - (tw ? -.85 : .85), y, .022, .26, [1, .88, .35], .35 + .65 * Math.max(0, Math.sin(time * 6 - i)), 2, tw ? Math.PI / 2 : -Math.PI / 2));
      if (w.kick) lamps.flat(-4.57, -5.2, .02, .22, [.45, .95, .45], .75 + .25 * pulse, 1); if (g.save > 0) { const a = g.save < 3 ? (Math.sin(time * 14) > 0 ? 1 : .25) : 1; lamps.flat(L.cx, -8.35, .02, .3, [.4, .9, 1], a, 1); lamps.flat(L.cx, -8.35, .025, .8, [.3, .8, 1], .35 * a, 0); }
    }
    // level props
    for (const o of props) {
      const p = o.p, m = o.m; o.f = Math.max(0, o.f - dt * 4); if (!p.on) { o.s = lerp(o.s, 0, 1 - Math.exp(-dt * 16)); if (o.s < .03) { m.setEnabled(false); continue; } } else if (o.s < 1) o.s = lerp(o.s, 1, 1 - Math.exp(-dt * 8)); const z = o.s, want = g.goal === p.k, bump = Math.sin(o.f * 9) * o.f * .22;
      m.position.set(p.x, 0, p.y); m.scaling.set(z * (1 + bump), z * (1 - bump), z * (1 + bump));
      if (p.k === 'mud' || p.k === 'sap') { m.scaling.set(p.r, 1, p.r); continue; }
      if (p.k === 'web' || p.k === 'branch') { const c = Math.sin(o.f * 16) * o.f; m.position.set(p.x - Math.sin(p.a) * c * .22, 0, p.y + Math.cos(p.a) * c * .22); m.rotation.y = -p.a; m.scaling.set(p.len, 1.15 + c * .3, 1); m.material.setFloat('flash', o.f * .4); for (const q of [-.6, 0, .6]) shadow.flat(p.x + Math.cos(p.a) * q * p.len + .05, p.y + Math.sin(p.a) * q * p.len - .06, .02, .55, [0, .03, .04], .35, 0); if (want) for (const q of [-.9, .9]) lamps.flat(p.x + Math.cos(p.a) * q * p.len, p.y + Math.sin(p.a) * q * p.len, .02, .3, [1, .88, .4], .4 + .5 * Math.max(0, Math.sin(time * 5 - p.x)), 3); continue; }
      if (p.k === 'root') { m.scaling.set(1.05, 1.1, 1.05); shadow.flat(p.x + .07, p.y - .06, .02, .6, [0, .03, .03], .6, 0); continue; }
      if (p.k === 'moth') { const f = Math.sin(time * 17 + p.x0 * 5) * .75; m.position.y = .75 + Math.sin(time * 3 + p.x0) * .14; m.scaling.scaleInPlace(1.35); m.rotation.y = Math.sin(p.ph) * .6; m.rotation.x = .25; o.kids[0].rotation.z = f; o.kids[1].rotation.z = -f; shadow.flat(p.x + .22, p.y - .2, .02, .45, [0, .03, .04], .45 * z, 0); lamps.flat(p.x, p.y, .02, .62, [1, .9, .6], .3 * z, 0); continue; }
      if (p.k === 'hole') { o.o = lerp(o.o || 0, p.open ? 1 : 0, 1 - Math.exp(-dt * 11)); m.scaling.setAll(1.02); const l = o.kids[0], pk = o.kids[1]; l.position.x = o.o * .95; l.position.y = o.o * .12; l.rotation.z = -o.o * .5; l.scaling.setAll(1 - o.o * .25); const hit = p.open ? 0 : Math.max(0, Math.sin(time * 22)); pk.rotation.x = -hit * .35; if (!p.open && dt && Math.random() < dt * 5) P.push({ x: p.x, y: p.y, h: .4, vx: (Math.random() - .5) * 3, vy: (Math.random() - .5) * 3, vh: 3, l: 1, d: 2.4, col: [.75, .55, .4], kind: 4, s: .09, r: 0 }); if (want && p.open) { lamps.flat(p.x, p.y, .03, .95 + .06 * pulse, [1, .88, .35], .6 + .4 * pulse, 3); } continue; }
      if (p.k === 'drop') { m.position.y = .12 + Math.sin(time * 3 + p.x * 2) * .07; m.scaling.scaleInPlace(1.12); shadow.flat(p.x + .05, p.y - .05, .02, .34, [0, .05, .05], .55 * z, 0); lamps.flat(p.x, p.y, .018, .5, [.45, .85, 1], .3 * z, 0); continue; }
      shadow.flat(p.x + .07, p.y - .06, .02, p.r * 1.75, [0, .04, .03], .6 * z, 0); m.material.setFloat('flash', o.f * .4);
      if (want) lamps.flat(p.x, p.y, .02, p.r * 1.7, [1, .85, .35], .3 + .45 * Math.max(0, Math.sin(time * 5 - p.x)), 3);
      if (p.k === 'snail') { o.r = lerp(o.r, p.dir > 0 ? 0 : Math.PI, 1 - Math.exp(-dt * 7)); m.rotation.y = o.r; const c = p.stun > 0; m.scaling.x *= (c ? .82 : 1) + Math.sin(time * 5) * .03; m.position.x += c ? Math.sin(time * 40) * .02 : 0; m.scaling.scaleInPlace(1.15); }
      if (p.k === 'shiny') { m.rotation.y = p.x * 2 + Math.sin(time * 1.4 + p.x) * .15; m.scaling.scaleInPlace(1.05); if (Math.sin(time * 1.9 + p.x * 3) > .93) glow(p.x, p.y, .55, .4, .8, 1); if (o.p.hp < 2) m.rotation.z = Math.sin(time * 11) * .07; }
      if (p.k === 'owl') { const a = Math.max(0, (p.awake || 0)); p.awake = a - dt; o.a = lerp(o.a || 0, a > 0 ? 1 : 0, 1 - Math.exp(-dt * 14)); m.scaling.scaleInPlace(1.12 + (1 - o.a) * Math.sin(time * 1.7) * .02); for (const l of o.lids) l.rotation.x = lerp(-.65, 1.25, o.a); }
      if (p.k === 'acorn') m.rotation.z = Math.sin(time * 2 + p.x) * .05;
      if (p.k === 'lamp') { const on = p.lit > 0 && (p.lit > 5 || Math.sin(time * 14) > -.2); m.scaling.scaleInPlace(1.3); o.g.material.setVector3('tint', on ? BR : DK); if (on) { lamps.flat(p.x, p.y, .024, 1.5, [1, .75, .3], .6, 0); glow(p.x, p.y, .85, .75, .6); } }
      if (p.k === 'jar') { const a = .5 + .2 * Math.sin(time * 5 + p.x); m.material.setFloat('flash', o.f * .5); m.scaling.scaleInPlace(1.12); lamps.flat(p.x, p.y, .024, 1.1, [1, .8, .35], .45, 0); glow(p.x, p.y, .5, .7, a * .6); if (p.hp < 2) m.rotation.z = Math.sin(time * 9) * .06; }
    }
    if (w.wind && dt) { const f = Math.sin(w.t * .7); if (Math.random() < Math.abs(f) * dt * 26) P.push({ x: f > 0 ? -6 : 6, y: -7 + Math.random() * 15, h: .8 + Math.random(), vx: f * 9, vy: Math.random() - .5, vh: 0, l: 1, d: .55, col: Math.random() < .5 ? [.95, .5, .15] : [.85, .72, .2], kind: 4, s: .2, r: 0, drift: 1 }); }
    // rescued fireflies spiral up and out of the frame
    for (let i = FR.length - 1; i >= 0; i--) { const q = FR[i]; q.t += dt; if (q.t < 0) continue; if (q.t > 2.6) { FR.splice(i, 1); continue; } const a = q.p + q.t * 4, rr = .3 + q.t * .8, x = q.x + Math.cos(a) * rr, y = q.y + Math.sin(a) * rr * .6 + q.t * q.t * 1.3, h = .5 + q.t * 1.5; glow(x, y, h, .42, Math.min(1, (2.6 - q.t) * 2)); glow(x, y, h, .13, 1, 1); }
    // particles and fireflies
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.l -= dt * p.d; if (p.l <= 0) { P.splice(i, 1); continue; } if (p.drift) { p.x += p.vx * dt; p.y += p.vy * dt; p.h += Math.sin(time * 6 + p.y) * dt; } else if (!p.still) { p.x += p.vx * dt; p.y += p.vy * dt; p.vh -= 11 * dt; p.h = Math.max(.05, p.h + p.vh * dt); p.vx *= .985; p.vy *= .985; } const s = p.s * (p.still ? p.l * 1.2 : Math.min(1, p.l * 2)), a = p.still ? p.l * .5 : 1; fx.add(p.x, p.h, p.y, right.x * s, right.y * s, right.z * s, up.x * s, up.y * s, up.z * s, ...p.col, a, p.kind); }
    const fa = .3 + uni.n * .7; for (const f of ff) { const x = f.x + Math.sin(time * .4 + f.p) * 1.1, y = f.y + Math.cos(time * .33 + f.p * 2) * 1.1, h = f.h + Math.sin(time * .9 + f.p) * .3, a = Math.max(0, Math.sin(time * 1.4 + f.p * 3)) * fa; if (a < .02) continue; const s = .2; fx.add(x, h, y, right.x * s, right.y * s, right.z * s, up.x * s, up.y * s, up.z * s, 1, .95, .5, a, 0); }
    shadow.done(); lamps.done(); fx.done();
  }
  const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  function snap() { uni.n = W.n; for (const u of ['tint', 'keyC', 'sky', 'bounce']) uni[u].copyFromFloats(...W[u]); sc.clearColor.copyFrom(W.c ||= Color4.FromHexString(W.bg + 'ff')); }
  // the story garden: q = 0 is pitch dusk, q = 1 every firefly is home
  function setMood(q, now, wi = 0) {
    if (wi) { const a = { tint: [.92, .92, .98], keyC: [.95, .85, .8], sky: [.28, .5, .72], bounce: [.12, .16, .2] }, b = { tint: [1.1, 1.08, 1.04], keyC: [1.15, 1.2, 1.3], sky: [.42, .56, .85], bounce: [.22, .22, .26] }; W = { n: 1 - q, c: new Color4(...mix3([.02, .07, .13], [.09, .22, .36], q), 1) }; for (const u of ['tint', 'keyC', 'sky', 'bounce']) W[u] = mix3(a[u], b[u], q); if (now) snap(); return; }
    const a = { n: .92, tint: [.82, .9, 1.02], keyC: [.95, .8, .75], sky: [.32, .44, .78], bounce: [.16, .16, .2] }, b = WORLDS[0]; W = { n: lerp(a.n, 0, q), c: new Color4(...mix3([.03, .11, .17], [.18, .45, .25], q), 1) }; for (const u of ['tint', 'keyC', 'sky', 'bounce']) W[u] = mix3(a[u], b[u], q); if (now) snap(); }
  const kill = m => { m.getChildMeshes?.(true).forEach(kill); const i = mats.indexOf(m.material); if (i >= 0) mats.splice(i, 1); const t = m.material; m.dispose(true); t.dispose(); };
  let mk; function build(w) {
    bumpers.forEach(kill); props.forEach(o => kill(o.m)); bumpAt = w.bumpers; if ((w.L === L2 ? 1 : 0) !== tw) setTable(w.L === L2 ? 1 : 0); st.fly = 0; bumpers = bumpAt.map(([x, y]) => { const m = part(tw ? 'fungus' : 'bumper', .75); m.position = V(x, y); return m; });
    mk = p => { const m = part(p.k === 'shiny' ? p.v : { drop: 'dew', lamp: 'lantern', hole: 'knot' }[p.k] || p.k, { drop: 1, jar: .95, mud: .75, snail: .8 }[p.k] ?? .5); const o = { p, m, f: 0, s: 1, r: 0, g: p.k === 'lamp' ? part('glass', .6, m) : null };
      if (p.k === 'moth') o.kids = [1, -1].map(q => { const n = part('mothWing', .2, m); n.scaling.x = q; return n; });
      if (p.k === 'hole') { o.kids = [part('bark', .3, m), part('pecker', .6, m)]; o.kids[1].position.set(0, .1, .78); }
      if (p.k === 'owl') { o.lids = [-1, 1].map(q => { const e = part('owlEye', 1, m), l = part('owlLid', .4, m); e.position.set(q * .19, .74, -.38); l.position.set(q * .19, .74, -.38); return l; }); }
      return o; }; props = w.props.map(mk);
  }
  const I = Matrix.Identity();
  return {
    engine, sc, view, st, burst, resize, update, render: () => sc.render(),
    project(x, y, h = 0) { const p = Vector3.Project(V(x, y, h), I, sc.getTransformMatrix(), new Viewport(0, 0, 1, 1)); return p; },
    hitBumper: i => { flashB[i] = 1; }, hitToad: (f = .5) => { flashT = f; st.squash = 1; }, hop: () => { if (W2) W2.hop = 1; }, load2: () => loadTable(1).then(initTree), hasTree: () => !!W2, setWorld: (i, now) => { W = WORLDS[i % 4]; if (now) snap(); }, setMood, build, addProp: p => props.push(mk(p)), revive: p => { const o = props.find(o => o.p === p); if (o) { o.m.setEnabled(true); o.s = .05; } },
    hitProp: i => { if (props[i]) props[i].f = 1; }, free: (x, y, n = 1) => { for (let i = 0; i < n && FR.length < 40; i++) FR.push({ x, y, t: -i * .07, p: Math.random() * 6.3 }); }, bugPop: i => burst((tw ? L2 : L).bugs[i][0] + (tw ? .3 : -.3), (tw ? L2 : L).bugs[i][1], .5, 12, [[1, .3, .25], [1, .95, .8]], 3.5),
  };
}
