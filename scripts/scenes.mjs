// One small moving picture for each project, showing what it does. Colours come from the project (--g ground, --m middle, --t dark).
// All parts of a picture share one clock. It stands still at a telling moment, and runs only while someone looks at it.
const R = (x, y, w, h, c, r = 8, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}" ${more}/>`
const T = (x, y, t, c = 't', size = 24, more = '') => `<text x="${x}" y="${y}" class="${c}" font-size="${size}" ${more}>${t}</text>`
const C = (x, y, r, c, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}" ${more}/>`
const L = (d, c, more = '') => `<path d="${d}" class="${c}" ${more}/>`
const G = (k, inner, more = '') => `<g class="k ${k}" ${more}>${inner}</g>`
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const paper = (x, y, w, h, c = 'w') => L(`M${x + 8} ${y}H${x + w - 34}L${x + w} ${y + 34}V${y + h - 8}q0 8-8 8H${x + 8}q-8 0-8-8V${y + 8}q0-8 8-8Z`, c) + L(`M${x + w - 34} ${y}V${y + 26}q0 8 8 8H${x + w}Z`, 'l')
const svg = (id, at, d, inner) => `<svg class="sc sc-${id}" viewBox="0 0 600 380" aria-hidden="true" style="--at:-${at}s;--d:${d}s">${inner}</svg>`

/* Hybrid search: a real walk. Points, their nearest neighbours, and the greedy path from one corner to the target. */
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const pts = []
while (pts.length < 46) { const p = [40 + rnd() * 520, 36 + rnd() * 308]; if (pts.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 42)) pts.push(p) }
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const near = pts.map((p, i) => pts.map((q, j) => [far(p, q), j]).filter(([, j]) => j !== i).sort((a, b) => a[0] - b[0]).slice(0, 4).map(([, j]) => j))
near.forEach((l, i) => l.forEach((j) => near[j].includes(i) || near[j].push(i)))
const goal = [486, 104]
const walk = [pts.map((p, i) => [far(p, [60, 330]), i]).sort((a, b) => a[0] - b[0])[0][1]]
for (;;) { const at = walk.at(-1), best = near[at].reduce((a, b) => far(pts[b], goal) < far(pts[a], goal) ? b : a, at); if (best === at) break; walk.push(best) }
const n1 = (v) => +v.toFixed(1)
const hop = `@keyframes hop{0%,8%{transform:translate(${n1(pts[walk[0]][0])}px,${n1(pts[walk[0]][1])}px)}${walk.slice(1).map((i, k) => `${n1(8 + (k + 1) * 60 / (walk.length - 1))}%{transform:translate(${n1(pts[i][0])}px,${n1(pts[i][1])}px)}`).join('')}100%{transform:translate(${n1(pts[walk.at(-1)][0])}px,${n1(pts[walk.at(-1)][1])}px)}}`

const file = (x, y, name) => G('df', R(x, y, 138, 74, 'w', 10) + R(x + 16, y + 47, 74, 9, 'l', 4) + T(x + 16, y + 34, name, 't', 24))
const box = (x, y, name) => R(x, y, 170, 84, 'w', 14) + T(x + 85, y + 50, name, 't mid', 25)

export const scenes = {
  'content-generation-system': svg('cgs', 5.6, 8,
    paper(62, 118, 150, 196, 'l') + paper(46, 98, 150, 196, 'w') + times(6, (i) => R(70, 160 + i * 20, [94, 76, 98, 60, 90, 48][i], 8, 'l', 4)) +
    G('fly', paper(46, 98, 150, 196, 'm')) +
    R(300, 34, 254, 312, 'w', 18) + L('M300 52q0-18 18-18H536q18 0 18 18V78H300Z', 't f') + times(3, (i) => C(324 + i * 18, 56, 5, 'g')) +
    G('dl d1', R(324, 102, 170, 22, 't f', 6)) + G('dl d2', R(324, 142, 206, 9, 'l', 4)) + G('dl d3', R(324, 162, 206, 9, 'l', 4)) + G('dl d4', R(324, 182, 140, 9, 'l', 4)) +
    G('pop p1', R(324, 212, 28, 28, 'm', 7) + L('M331 226l6 6 9-12', 'ck')) + G('dl d5', R(366, 222, 130, 9, 'l', 4)) +
    G('pop p2', R(324, 252, 28, 28, 'm', 7) + L('M331 266l6 6 9-12', 'ck')) + G('dl d6', R(366, 262, 104, 9, 'l', 4)) +
    G('pop p3', R(324, 292, 28, 28, 'm', 7) + L('M331 306l6 6 9-12', 'ck')) + G('dl d7', R(366, 302, 146, 9, 'l', 4))),

  'hotel-pms': svg('pms', 2.5, 7,
    ['101', '102', '103'].map((n, r) => T(36, 158 + r * 78, n, 't', 26) + times(7, (i) => R(98 + i * 67, 114 + r * 78, 60, 66, 'l', 10))).join('') +
    R(165, 114, 194, 66, 'w', 10) + T(186, 156, 'Guest', 't', 25) + R(98, 270, 127, 66, 'w', 10) + T(118, 312, 'Guest', 't', 25) + R(433, 192, 127, 66, 'w', 10) + T(453, 234, 'Guest', 't', 25) +
    G('drop1', R(232, 114, 194, 66, 'm', 10) + T(254, 156, 'New', 'g', 25)) +
    G('hit', times(5, (i) => `<path d="M329 104v-22" class="ln" transform="rotate(${-56 + i * 28} 329 128)"/>`))),

  socraticrag: svg('soc', 5.6, 8,
    paper(40, 34, 236, 312, 'w') + R(68, 70, 128, 18, 't f', 5) + times(4, (i) => R(68, 108 + i * 20, [176, 160, 178, 120][i], 8, 'l', 4)) + times(5, (i) => R(68, 252 + i * 18, [170, 178, 150, 176, 96][i], 8, 'l', 4)) +
    R(68, 196, 180, 36, 'l', 6) + G('dl s0', R(68, 196, 180, 36, 'm', 6)) + R(80, 210, 150, 8, 'w', 4) +
    G('pop s1', L('M330 262h150q16 0 16 16v36q0 16-16 16H352l-30 18 8-30v-40q0-16 0-16Z', 'w') + T(350, 306, 'A hint', 't', 26)) +
    G('pop s2', L('M356 168h172q16 0 16 16v36q0 16-16 16H378l-30 18 8-30v-40q0-16 0-16Z', 'w') + T(376, 212, 'A bigger hint', 't', 24)) +
    G('pop s3', L('M382 64h164q16 0 16 16v46q0 16-16 16H404l-30 18 8-30V80q0-16 0-16Z', 't f') + T(404, 112, 'Your answer', 'g', 25))),

  'bank-agents': svg('bank', 3.4, 8,
    L('M300 134 440 48l140 86Z', 't f') + R(312, 142, 256, 20, 'm', 3) + R(300, 318, 280, 26, 't f', 4) + R(404, 176, 72, 142, 't f', 4) + times(4, (i) => R([322, 370, 484, 532][i], 170, 26, 142, 'w', 4)) + C(440, 104, 13, 'g') +
    G('drp', R(26, 122, 150, 58, 'm', 29) + T(58, 160, 'DROP', 'g', 27)) + G('sel', R(26, 216, 176, 58, 'w', 29) + T(58, 254, 'SELECT', 't', 27)) +
    G('bar b1', R(34, 262, 40, 60, 'w', 6)) + G('bar b2', R(86, 222, 40, 100, 'w', 6)) + G('bar b3', R(138, 176, 40, 146, 'w', 6))),

  'rag-support-agent': svg('rag', 4.6, 8,
    L('M52 36H330q16 0 16 16v40q0 16-16 16H96l-32 22 6-22h-18q-16 0-16-16V52q0-16 16-16Z', 'w') + T(64, 82, 'Can I bring my dog?', 't', 27) +
    paper(386, 30, 178, 232, 'w') + T(408, 82, 'Policies', 't', 22) +
    G('dl d2', R(400, 150, 150, 24, 'm', 6)) + times(6, (i) => R(408, 110 + i * 22, [132, 112, 128, 96, 124, 84][i], 9, 'l', 4)) +
    G('pop p2', L('M398 162C330 162 330 300 318 300', 'ln thin')) +
    G('pop p1', L('M52 194H330q16 0 16 16v90q0 16-16 16H124l-26 22 2-22h-48q-16 0-16-16V210q0-16 16-16Z', 't f') + T(64, 240, 'Yes, dogs and cats can', 'g', 25) + T(64, 272, 'stay in garden rooms.', 'g', 25)) +
    G('pop p3', R(170, 286, 148, 40, 'w', 20) + T(244, 313, '[1] page 2', 't mid', 21))),

  dotrules: svg('rul', 2.2, 6,
    [[72], [153], [234]].map(([y], r) => `<path d="M216 190C268 190 262 ${y + 37} 300 ${y + 37}H478" class="ln thin"/>`).join('') +
    [72, 153, 234].map((y, r) => `<path d="M216 190C268 190 262 ${y + 37} 300 ${y + 37}H478" class="k run r${r}" pathLength="100"/>`).join('') +
    paper(36, 62, 182, 256, 't f') + T(58, 134, 'AGENTS.md', 'g', 26) + times(6, (i) => R(58, 162 + i * 22, [120, 134, 96, 128, 110, 70][i], 9, 'm', 4)) +
    ['Claude', 'Codex', 'Gemini', 'Cursor', 'Copilot', 'Devin'].map((n, i) => file(i % 2 ? 444 : 296, [72, 153, 234][Math.floor(i / 2)], n)).join('')),

  dotmcp: svg('mcp', 3.1, 7,
    ['github', 'postgres', 'browser'].map((n, i) => {
      const y = 36 + i * 108
      return R(44, y, 512, 92, 'w', 16) + T(70, y + 40, n, 't', 26) + R(70, y + 56, 116, 11, 'l', 5) + G('raw', T(270, y + 57, ['ghp_x8Kq2v', 'pw=marigold', 'key-71fA9c'][i], 'mt', 25)) + G('msk', times(8, (k) => C(280 + k * 19, y + 48, 7, 'm'))) + G('pop c' + i, times([5, 3, 7][i], (k) => C(462 + (k % 4) * 21, y + 36 + Math.floor(k / 4) * 24, 7.5, 't f')))
    }).join('') + G('scan', R(0, 14, 46, 352, 'm', 23, 'opacity=".34"') + R(20, 14, 6, 352, 'm', 3))),

  'lsm-engine': svg('lsm', 3.2, 8,
    R(36, 34, 208, 200, 'l', 16) + T(56, 66, 'Log, on disk', 't', 21) + R(314, 34, 250, 200, 'w', 16) + T(334, 66, 'Memory', 't', 21) +
    times(4, (i) => G('fall f' + i, R(56, 84 + i * 36, 168, 26, 't f', 6))) +
    times(4, (i) => G('mem m' + i, R(334, 84 + [2, 0, 3, 1][i] * 36, [170, 110, 210, 140][i], 26, 'm', 6))) +
    R(36, 262, 250, 36, 'l', 8) + R(36, 308, 250, 36, 'l', 8) + times(6, (i) => R(50 + i * 38, 273, 26, 14, 'w', 4)) + times(6, (i) => R(50 + i * 38, 319, 26, 14, 'w', 4)) + T(304, 311, 'Sorted tables, on disk', 't', 21) +
    G('zap', L('M470 16 372 178h64l-34 116 118-158h-66l38-120Z', 't f'))),

  'hybrid-search': svg('hyb', 4.2, 7,
    near.map((l, i) => l.filter((j) => j > i).map((j) => `<path d="M${n1(pts[i][0])} ${n1(pts[i][1])}L${n1(pts[j][0])} ${n1(pts[j][1])}" class="ln thin"/>`).join('')).join('') +
    `<path d="M${walk.map((i) => pts[i].map(n1).join(' ')).join('L')}" class="k trail" pathLength="100"/>` +
    pts.map(([x, y], i) => C(n1(x), n1(y), walk.includes(i) ? 11 : 8, walk.includes(i) ? 't f' : 'w')).join('') +
    G('ring', C(0, 0, 25, 'ro'), `style="--x:${n1(pts[walk.at(-1)][0])}px;--y:${n1(pts[walk.at(-1)][1])}px"`) + G('hop', C(0, 0, 17, 'm'))),

  'llm-gateway': svg('gate', 5.9, 8,
    [76, 190, 304].map((y) => `<path d="M168 190H238C312 190 300 ${y} 388 ${y}" class="ln thin"/>`).join('') +
    L('M36 142h112q18 0 18 18v52q0 18-18 18H78l-30 24 4-24H36q-14-2-14-18v-52q0-18 14-18Z', 'w') + times(3, (i) => R(46, 166 + i * 17, [94, 72, 84][i], 8, 'l', 4)) +
    C(240, 190, 34, 't f') + L('M226 190h26M242 178l12 12-12 12', 'ck') +
    G('no', box(388, 34, 'Small')) + box(388, 148, 'Big') + box(388, 262, 'Paid') + G('x', C(552, 38, 21, 'm') + L('M543 29l18 18M561 29l-18 18', 'ck')) + G('yes', R(388, 148, 170, 84, 't f', 14) + T(473, 198, 'Big', 'g mid', 25)) +
    G('pk', C(0, 0, 14, 'm')) + times(5, (i) => G('tok t' + i, C(0, 0, 8, 'm')))),

  'agent-sandbox': svg('box', 2.6, 8,
    times(4, (i) => R(118 + i * 24, 14 + i * 22, 364 - i * 48, 352 - i * 44, 'wall w' + i, 28 - i * 4)) +
    R(18, 158, 64, 52, 'w', 8) + L('M18 166q0-14 12-14h16l8 10H18Z', 'w') + C(550, 184, 30, 'w') + L('M520 184h60M550 154c-18 18-18 42 0 60M550 154c18 18 18 42 0 60', 'ln thin') +
    G('hitw', R(190, 80, 220, 220, 'flash', 16)) + G('bug', R(-19, -19, 38, 38, 'm', 9) + C(-7, -3, 4, 'w') + C(7, -3, 4, 'w'))),
  // Two exams side by side: 25 tasks each, and below them the range that says how sure we can be
  'agent-evals': svg('evl', 6.6, 8,
    [[40, 'Old prompt', [0, 1, 4, 8, 23, 6]], [322, 'New prompt', [0, 1, 4, 5, 8, 11, 13, 16, 18, 20, 23]]].map(([x, t, ok], k) => T(x, 40, t, 't', 24) + times(25, (i) => R(x + (i % 5) * 48, 56 + Math.floor(i / 5) * 40, 40, 32, 'l', 7)) +
      times(5, (c) => G('dl e' + c, ok.filter((i) => i % 5 === c).map((i) => R(x + c * 48, 56 + Math.floor(i / 5) * 40, 40, 32, k ? 't f' : 'm', 7) + L(`M${x + c * 48 + 12} ${73 + Math.floor(i / 5) * 40}l6 6 11-13`, 'ck')).join('')))).join('') +
    L('M40 322H560', 'ln thin') + L('M188 304v36', 'ln') + T(188, 372, 'no change', 't mid', 20) + T(560, 372, 'better', 't', 20, 'text-anchor="end"') + G('rng', R(172, 309, 316, 26, 'm', 13) + C(330, 322, 9, 'w'))),

  // The model guesses the next word again and again
  'llm-from-scratch': svg('llm', 3.4, 8,
    R(36, 40, 528, 84, 'w', 18) + T(62, 93, 'Once upon a', 't', 36) + G('nw n1', T(262, 93, 'time', 'mt2', 36)) + G('nw n2', T(344, 93, 'there', 'mt2', 36)) + G('nw n3', T(440, 93, 'was', 'mt2', 36)) +
    [['time', .94, 'day', .3, 'hill', .16], ['there', .86, 'a', .42, 'in', .24], ['was', .9, 'lived', .5, 'were', .2]].map((w, k) => G('gs g' + (k + 1), [0, 1, 2].map((i) => R(176, 158 + i * 68, 388, 50, 'l', 12) + R(176, 158 + i * 68, Math.round(388 * w[i * 2 + 1]), 50, i ? 'mm' : 't f', 12) + T(158, 192 + i * 68, w[i * 2], 't', 28, 'text-anchor="end"')).join(''))).join('')),
}

const css = `/* Moving pictures: written by scripts/scenes.mjs */
.sc{width:100%;height:auto;overflow:visible;font-family:Anek,sans-serif;font-weight:700}
.sc .w{fill:#fffdf8}.sc .l{fill:color-mix(in oklab,var(--g) 74%,var(--m))}.sc .m{fill:var(--m)}.sc .f,.sc text.t{fill:var(--t)}.sc .g{fill:var(--g)}.sc .mid{text-anchor:middle}
.sc .mt{fill:var(--m);font:600 24px ui-monospace,Menlo,monospace}
.sc .ck{fill:none;stroke:#fffdf8;stroke-width:4.5;stroke-linecap:round;stroke-linejoin:round}.sc .ln{fill:none;stroke:var(--t);stroke-width:6;stroke-linecap:round}.sc .thin{stroke:color-mix(in oklab,var(--g) 60%,var(--m));stroke-width:3.5}
.sc .ro{fill:none;stroke:var(--t);stroke-width:5}.sc .wall{fill:none;stroke:var(--m);stroke-width:9}.sc .w0{stroke:var(--t)}.sc .w3{fill:#fffdf8}.sc .flash{fill:none;stroke:var(--t);stroke-width:9}
.k{animation:var(--d) linear var(--at) infinite paused;transform-box:fill-box}
.play .k{animation-play-state:running}
.fly{animation-name:fly}@keyframes fly{0%,6%{transform:none;opacity:0;animation-timing-function:cubic-bezier(.5,0,.2,1)}10%{opacity:1}24%{transform:translate(306px,0) scale(.5);opacity:1}27%,100%{transform:translate(306px,0) scale(.3);opacity:0}}
.dl{transform-origin:0 50%;animation-name:dl1}@keyframes dl1{0%,24%{transform:scaleX(0);animation-timing-function:cubic-bezier(.16,1,.3,1)}32%,94%{transform:none;opacity:1}99%,100%{opacity:0}}
.d2{animation-name:dl2}@keyframes dl2{0%,30%{transform:scaleX(0);animation-timing-function:cubic-bezier(.16,1,.3,1)}38%,94%{transform:none;opacity:1}99%,100%{opacity:0}}
.d3{animation-name:dl3}@keyframes dl3{0%,34%{transform:scaleX(0);animation-timing-function:cubic-bezier(.16,1,.3,1)}42%,94%{transform:none;opacity:1}99%,100%{opacity:0}}
.d4{animation-name:dl4}@keyframes dl4{0%,38%{transform:scaleX(0);animation-timing-function:cubic-bezier(.16,1,.3,1)}46%,94%{transform:none;opacity:1}99%,100%{opacity:0}}
.d5,.p1{animation-name:dl5}@keyframes dl5{0%,46%{transform:scale(0);animation-timing-function:cubic-bezier(.16,1,.3,1)}54%,94%{transform:none;opacity:1}99%,100%{opacity:0}}
.d6,.p2{animation-name:dl6}@keyframes dl6{0%,52%{transform:scale(0);animation-timing-function:cubic-bezier(.16,1,.3,1)}60%,94%{transform:none;opacity:1}99%,100%{opacity:0}}
.d7,.p3{animation-name:dl7}@keyframes dl7{0%,58%{transform:scale(0);animation-timing-function:cubic-bezier(.16,1,.3,1)}66%,94%{transform:none;opacity:1}99%,100%{opacity:0}}
.pop{transform-origin:50% 50%}
.drop1{animation-name:drop1;transform-origin:50% 50%}@keyframes drop1{0%{transform:translate(0,-150px);opacity:0;animation-timing-function:cubic-bezier(.6,0,.9,.6)}8%{opacity:1}20%{transform:translate(0,-38px);animation-timing-function:ease-out}30%,40%{transform:translate(18px,-74px) rotate(7deg);animation-timing-function:cubic-bezier(.5,0,.2,1)}58%{transform:translate(0,156px);animation-timing-function:cubic-bezier(.3,0,.2,1)}66%,94%{transform:translate(0,156px);opacity:1}100%{transform:translate(0,156px);opacity:0}}
.hit{animation-name:hit}@keyframes hit{0%,19%{opacity:0}20%,38%{opacity:1}44%,100%{opacity:0}}
.s0{animation-name:dl1}.s1{animation-name:dl3}.s2{animation-name:dl5}.s3{animation-name:dl7}.s1,.s2,.s3{transform-origin:0 100%}
.sel{animation-name:sel;transform-origin:50% 50%}@keyframes sel{0%{transform:translateX(-220px);animation-timing-function:cubic-bezier(.2,.7,.3,1)}10%,46%{transform:none;opacity:1;animation-timing-function:cubic-bezier(.6,0,.4,1)}58%{transform:translate(326px,0) scale(.36);opacity:1}60%,100%{transform:translate(326px,0) scale(.2);opacity:0}}
.drp{animation-name:drp;transform-origin:50% 50%}@keyframes drp{0%{transform:translateX(-220px);animation-timing-function:cubic-bezier(.2,.7,.3,1)}8%,16%{transform:none;opacity:1;animation-timing-function:cubic-bezier(.6,0,.9,.5)}26%{transform:translate(126px,12px);animation-timing-function:ease-out}42%{transform:translate(64px,-30px) rotate(-13deg);opacity:1;animation-timing-function:ease-in}56%{transform:translate(20px,250px) rotate(-60deg);opacity:0}100%{transform:translate(20px,250px);opacity:0}}
.bar{transform-origin:50% 100%;animation-name:bar}@keyframes bar{0%,62%{transform:scaleY(0);opacity:1;animation-timing-function:cubic-bezier(.16,1,.3,1)}74%,95%{transform:none;opacity:1}100%{opacity:0}}
.run{fill:none;stroke:var(--t);stroke-width:7;stroke-linecap:round;stroke-dasharray:9 200;animation-name:run}@keyframes run{0%{stroke-dashoffset:10}55%,100%{stroke-dashoffset:-104}}.r1{animation-delay:calc(var(--at) - .25s)}.r2{animation-delay:calc(var(--at) - .5s)}
.df{animation-name:df;transform-origin:50% 50%}@keyframes df{0%,26%{transform:none}34%{transform:scale(1.07)}44%,100%{transform:none}}
.scan{animation-name:scan}@keyframes scan{0%,6%{transform:translateX(20px);animation-timing-function:cubic-bezier(.5,0,.5,1)}46%,54%{transform:translateX(534px);animation-timing-function:cubic-bezier(.5,0,.5,1)}94%,100%{transform:translateX(20px)}}
.raw{animation-name:raw}@keyframes raw{0%,24%{opacity:1}30%,92%{opacity:0}98%,100%{opacity:1}}.msk{animation-name:msk}@keyframes msk{0%,24%{opacity:0}30%,92%{opacity:1}98%,100%{opacity:0}}
.c0,.c1,.c2{animation-name:cnt}@keyframes cnt{0%,36%{transform:scale(0);animation-timing-function:cubic-bezier(.16,1,.3,1)}46%,92%{transform:none;opacity:1}98%,100%{opacity:0}}
.fall{animation-name:fa0}@keyframes fa0{0%{transform:translateY(-120px);opacity:0;animation-timing-function:cubic-bezier(.3,0,.2,1)}6%,92%{transform:none;opacity:1}98%,100%{opacity:0}}
.f1{animation-name:fa1}@keyframes fa1{0%,8%{transform:translateY(-150px);opacity:0;animation-timing-function:cubic-bezier(.3,0,.2,1)}14%,92%{transform:none;opacity:1}98%,100%{opacity:0}}
.f2{animation-name:fa2}@keyframes fa2{0%,16%{transform:translateY(-180px);opacity:0;animation-timing-function:cubic-bezier(.3,0,.2,1)}22%,92%{transform:none;opacity:1}98%,100%{opacity:0}}
.f3{animation-name:fa3}@keyframes fa3{0%,24%{transform:translateY(-210px);opacity:0;animation-timing-function:cubic-bezier(.3,0,.2,1)}30%,92%{transform:none;opacity:1}98%,100%{opacity:0}}
.mem{transform-origin:0 50%;animation-name:me0}@keyframes me0{0%,4%{transform:translateX(-280px);opacity:0;animation-timing-function:cubic-bezier(.3,0,.2,1)}10%,42%{transform:none;opacity:1}46%,56%{transform:translateX(-280px);opacity:0;animation-timing-function:cubic-bezier(.3,0,.2,1)}64%,92%{transform:none;opacity:1}98%,100%{opacity:0}}
.m1{animation-name:me1}@keyframes me1{0%,12%{transform:translateX(-280px);opacity:0;animation-timing-function:cubic-bezier(.3,0,.2,1)}18%,42%{transform:none;opacity:1}46%,60%{transform:translateX(-280px);opacity:0;animation-timing-function:cubic-bezier(.3,0,.2,1)}68%,92%{transform:none;opacity:1}98%,100%{opacity:0}}
.m2{animation-name:me2}@keyframes me2{0%,20%{transform:translateX(-280px);opacity:0;animation-timing-function:cubic-bezier(.3,0,.2,1)}26%,42%{transform:none;opacity:1}46%,64%{transform:translateX(-280px);opacity:0;animation-timing-function:cubic-bezier(.3,0,.2,1)}72%,92%{transform:none;opacity:1}98%,100%{opacity:0}}
.m3{animation-name:me3}@keyframes me3{0%,28%{transform:translateX(-280px);opacity:0;animation-timing-function:cubic-bezier(.3,0,.2,1)}34%,42%{transform:none;opacity:1}46%,68%{transform:translateX(-280px);opacity:0;animation-timing-function:cubic-bezier(.3,0,.2,1)}76%,92%{transform:none;opacity:1}98%,100%{opacity:0}}
.zap{animation-name:zap;transform-origin:50% 0}@keyframes zap{0%,38%{transform:scaleY(.1);opacity:0}40%,50%{transform:none;opacity:1}55%,100%{opacity:0}}
.trail{fill:none;stroke:var(--t);stroke-width:7;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:100 100;animation-name:trail}@keyframes trail{0%,8%{stroke-dashoffset:100}68%,94%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
.hop{animation-name:hop}${hop}
.ring{animation-name:ring;transform-box:view-box}@keyframes ring{0%,66%{transform:translate(var(--x),var(--y)) scale(.3);opacity:0;animation-timing-function:cubic-bezier(.16,1,.3,1)}76%,94%{transform:translate(var(--x),var(--y));opacity:1}100%{transform:translate(var(--x),var(--y));opacity:0}}
.pk{animation-name:pk}@keyframes pk{0%{transform:translate(150px,190px);opacity:0}4%{opacity:1}12%{transform:translate(240px,190px)}22%{transform:translate(386px,76px)}27%{transform:translate(386px,76px)}36%{transform:translate(244px,190px)}48%,52%{transform:translate(388px,190px);opacity:1}54%,100%{transform:translate(388px,190px);opacity:0}}
.no{animation-name:no}@keyframes no{0%,22%{transform:none;opacity:1}24%{transform:translateX(7px)}26%{transform:translateX(-7px)}28%{transform:translateX(4px)}30%,92%{transform:none;opacity:.5}100%{opacity:1}}
.x{animation-name:x;transform-origin:50% 50%}@keyframes x{0%,22%{transform:scale(0);animation-timing-function:cubic-bezier(.16,1,.3,1)}30%,92%{transform:none;opacity:1}98%,100%{opacity:0}}
.yes{animation-name:yes}@keyframes yes{0%,50%{opacity:0}54%,92%{opacity:1}98%,100%{opacity:0}}
.tok{animation-name:tok}@keyframes tok{0%,54%{transform:translate(388px,190px);opacity:0}56%{opacity:1}76%{transform:translate(168px,190px);opacity:1}78%,100%{transform:translate(168px,190px);opacity:0}}.t1{animation-delay:calc(var(--at) - .22s)}.t2{animation-delay:calc(var(--at) - .44s)}.t3{animation-delay:calc(var(--at) + .22s)}.t4{animation-delay:calc(var(--at) + .44s)}
.bug{animation-name:bug;transform-box:view-box}@keyframes bug{0%{transform:translate(300px,190px)}12%{transform:translate(214px,150px)}14%{transform:translate(214px,150px) scaleX(.8)}30%{transform:translate(386px,226px)}32%{transform:translate(386px,226px) scaleX(.8)}48%{transform:translate(280px,104px)}50%{transform:translate(280px,104px) scaleY(.8)}68%{transform:translate(330px,276px)}70%{transform:translate(330px,276px) scaleY(.8)}100%{transform:translate(300px,190px)}}
.mm{fill:var(--m)}.mt2{fill:var(--m)}
.e0{animation-name:dl1}.e1{animation-name:dl2}.e2{animation-name:dl3}.e3{animation-name:dl4}.e4{animation-name:dl5}
.rng{animation-name:rng;transform-origin:50% 50%}@keyframes rng{0%,56%{transform:scaleX(0);opacity:0;animation-timing-function:cubic-bezier(.16,1,.3,1)}70%{transform:translateX(26px);opacity:1}78%,94%{transform:none;opacity:1}100%{opacity:0}}
.n1{animation-name:nw1}@keyframes nw1{0%,16%{transform:translateY(74px);opacity:0;animation-timing-function:cubic-bezier(.3,0,.2,1)}24%,94%{transform:none;opacity:1}100%{opacity:0}}
.n2{animation-name:nw2}@keyframes nw2{0%,44%{transform:translateY(74px);opacity:0;animation-timing-function:cubic-bezier(.3,0,.2,1)}52%,94%{transform:none;opacity:1}100%{opacity:0}}
.n3{animation-name:nw3}@keyframes nw3{0%,72%{transform:translateY(74px);opacity:0;animation-timing-function:cubic-bezier(.3,0,.2,1)}80%,94%{transform:none;opacity:1}100%{opacity:0}}
.g1{animation-name:gs1}@keyframes gs1{0%{opacity:0}4%,24%{opacity:1}28%,100%{opacity:0}}
.g2{animation-name:gs2}@keyframes gs2{0%,28%{opacity:0}32%,52%{opacity:1}56%,100%{opacity:0}}
.g3{animation-name:gs3}@keyframes gs3{0%,56%{opacity:0}60%,94%{opacity:1}100%{opacity:0}}
.hitw{animation-name:hitw}@keyframes hitw{0%,12%{opacity:0}13%{opacity:.9}20%,30%{opacity:0}31%{opacity:.9}38%,48%{opacity:0}49%{opacity:.9}56%,68%{opacity:0}69%{opacity:.9}76%,100%{opacity:0}}
`
// Every class name stays inside the pictures.
export const sceneCss = css.replace(/(^|[}\n])(\.[^{}]+)\{/g, (_, a, sel) => a + sel.split(',').map((x) => /^\.(sc|play)\b/.test(x) ? x : '.sc ' + x).join(',') + '{')
