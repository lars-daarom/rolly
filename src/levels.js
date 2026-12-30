// World 1, the Firefly Garden. One new idea per level, then a level that mixes them.
const sn = (x, y, mx, sp = .5) => ({ k: 'snail', x, y, mx, sp, r: .42 }), at = (k, r, pts, o = {}) => pts.map(([x, y]) => ({ k, x, y, r, ...o }));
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
];
// panels shown before a level (index) or after the last one
export const STORY = { 0: ['i1', 'i2', 'i3', 'i4'], 4: ['c2'], 8: ['c3'], end: ['e1', 'e2', 'e3', 'e4'] };
