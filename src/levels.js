// World 1, the Firefly Garden. One new idea per level, then a level that mixes them.
const sn = (x, y, mx, sp = .5) => ({ k: 'snail', x, y, mx, sp, r: .42 }), at = (k, r, pts, o = {}) => pts.map(([x, y]) => ({ k, x, y, r, ...o }));
const mo = pts => pts.map(([x, y], i) => ({ k: 'moth', x, y, r: .34, mx: .9, my: .55, sp: .8 + (i % 3) * .2 })), web = (x, y, a, len = 1) => ({ k: 'web', x, y, a, len, r: .1 }), bough = (x, y, a0, amp, len = 1.1, sp = 1.2) => ({ k: 'branch', x, y, a: a0, a0, amp, len, sp, r: .1 }), hole = (x, y, to, per = 6) => ({ k: 'hole', x, y, r: .46, to, per, open: false }), shiny = (pts, hp = 1) => pts.map(([x, y], i) => ({ k: 'shiny', v: ['spoon', 'button', 'bell'][i % 3], x, y, r: .4, hp })), roots = pts => at('root', .3, pts);
export const WORLD = 12;
export const LEVELS = [
  { goals: { bugs: 3 } },
  { goals: { drop: 10 }, props: at('drop', .3, [[-.4, .5], [-.2, 1.6], [.1, 2.7], [.4, 3.8], [-3, -.8], [-3.4, .4], [2.9, -1.3], [2, -.3], [-1.8, -4.2], [1.1, -4.2]]) },
  { goals: { mush: 40 }, bumpers: [[-2.55, 4.45], [-2.75, 2.15], [-1.05, 3.2], [.5, 1.7], [-1.2, .75]] },
  { goals: { pipe: 2 }, props: [sn(1.2, -.9, 1.5, .6)] },
  { goals: { snail: 12 }, props: [sn(-.4, .9, 1.25, .7), sn(-.4, -.6, 2.3, .45)] },
  { goals: { spin: 8, drop: 4 }, props: at('drop', .3, [[-4.55, .1], [-4.55, 1.2], [-4.55, 3.3], [-4.25, 5.3]]) },
  { goals: { acorn: 8 }, props: at('acorn', .36, [[-2.6, .6], [-1.5, .6], [-.4, .6], [.7, .6], [-2.05, -.45], [-.95, -.45], [.15, -.45], [1.25, -.45]], { hp: 2 }) },
  { goals: { lamp: 4 }, time: 13, props: at('lamp', .32, [[-3.2, -.5], [-1.2, .5], [.7, 1.4], [2.3, -1.1]]) },
  { goals: { drop: 12, mush: 30 }, props: [{ k: 'mud', x: -.4, y: .7, r: 1.25 }, { k: 'mud', x: 2.3, y: -1, r: .85 }, ...at('drop', .3, [[-1, .1], [.2, .1], [-1, 1.2], [.2, 1.2], [2, -.7], [2.6, -1.3], [.3, 3], [.4, 4], [-3.1, -.9], [-3.4, .3], [-1.8, -4.2], [1.1, -4.2]])] },
  { goals: { drop: 8, pipe: 2 }, wind: 9, props: at('drop', .3, [[-3.3, -.2], [-2.3, .3], [-1.3, .7], [-.3, 1], [.7, 1.2], [1.1, 0], [2.1, -.7], [3, -1.4]]) },
  { goals: { jar: 4 }, props: [...at('jar', .38, [[-3.1, -.4], [-1, .6], [.6, 2.3], [2.6, -1.1]], { hp: 4 }), sn(-.2, -.6, 1.5, .5)] },
  { goals: { boss: 7 }, boss: true },
  // World 2, the Moon Tree. Roots, trunk, crown.
  { goals: { moth: 6 }, props: mo([[-1.2, .3], [.6, 1.2], [1.6, -.9], [-2.2, -1.6], [.2, 3], [-3.2, -.2]]) },
  { goals: { web: 14 }, props: [web(-.9, 1.7, .35), web(1.5, .2, -.5), web(-2.6, -1.4, -.35)] },
  { goals: { moth: 5, pipe: 1 }, props: [...roots([[-1.4, -.2], [.1, .7], [1.5, -.4], [-.6, 2.1], [.9, 1.9]]), ...mo([[-.6, 1], [.9, .4], [2.3, .6], [-2.4, -.9], [.3, 3.2]])] },
  { goals: { egg: 10 }, egg: true },
  { goals: { hole: 4 }, props: [hole(-.9, 1.1, [2.6, 5.4, -2, 1], 7), hole(1.5, -.4, [-3.6, 5.2, 2, 0], 8)] },
  { goals: { moth: 8 }, props: [{ k: 'sap', x: -.7, y: .9, r: 1.05 }, { k: 'sap', x: 1.7, y: -.6, r: .8 }, { k: 'sap', x: -2.7, y: -1.2, r: .7 }, ...mo([[-.7, .9], [1.7, -.6], [-2.7, -1.2], [.4, 2.9], [-1.5, 2.4], [2.6, .7], [0, -.3], [-3.6, .2]])] },
  { goals: { moth: 7 }, props: [{ k: 'owl', x: -.2, y: 1.5, r: .55 }, ...mo([[-1.7, 1], [.9, 1.1], [-.4, 2.9], [-.4, -.3], [1.8, -.8], [-2.7, -1], [2.4, .8], [-1.6, 2.6]])] },
  { goals: { egg: 12, web: 10 }, egg: true, props: [web(-1, 1.6, .4), web(1.5, -.2, -.45)] },
  { goals: { moth: 8, spin: 6 }, props: [bough(-1.3, .9, .3, .7), bough(1.2, -.2, -.3, .8, 1.1, 1.5), ...mo([[-1.3, 1.7], [1.2, .6], [-.2, 2.9], [-2.6, -.8], [2.4, 1], [.1, -.4], [-1.7, -.2], [1.9, -1.2]])] },
  { goals: { shiny: 6 }, wind: 10, props: shiny([[-2.6, -.9], [-1.2, .8], [.2, -.1], [1.4, 1], [2.3, -.9], [-.4, 2.6]], 3) },
  { goals: { shiny: 8, hole: 1 }, props: [...shiny([[-2.7, -.6], [-1.5, .5], [-1.2, 1.9], [0, 2.8], [2.2, -.9], [1.1, .3], [2.7, .5], [.6, -.8]], 2), hole(-.3, 1, [2.6, 5.4, -2, 1], 5), bough(-.4, -.4 + 4.3, 0, .5, .9)] },
  { goals: { pica: 8 }, boss: true, egg: true, props: [] },
].map((l, i) => ({ ...l, table: i >= WORLD ? 1 : 0 }));
// panels shown before a level (index) or after the last one of a world
export const STORY = { 0: ['i1', 'i2', 'i3', 'i4'], 4: ['c2'], 8: ['c3'], end0: ['e1', 'e2', 'e3', 'e4'], 12: ['b1', 'b2', 'b3', 'b4', 'b5'], 15: ['d1'], 20: ['d2'], end1: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'] };
