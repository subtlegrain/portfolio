(() => {
  document.documentElement.classList.add('js')
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
  const mouse = matchMedia('(hover:hover) and (pointer:fine)').matches
  const narrow = matchMedia('(max-width:820px),(max-aspect-ratio:6/5)')
  const $$ = (s, r = document) => [...r.querySelectorAll(s)]

  /* Marks: a project's real number, drawn one mark at a time. They reflow when their space changes and part around the pointer. */
  const aspect = { slab: 0, room: .78, page: .74, dot: 1, line: 0, ring: 1, bolt: .62, gem: 1, bubble: 1.12, wall: 0, tile: 1.1 }
  const mark = (c, shape, x, y, w, h, hollow, lw) => {
    const r = Math.min(w, h) / 2, X = x + w / 2, Y = y + h / 2, thin = Math.max(1.6, r * .24)
    c.beginPath()
    if (shape === 'dot' || shape === 'ring') {
      const t = shape === 'ring' ? r * .52 : hollow ? thin : 0
      c.arc(X, Y, r - t / 2, 0, 7)
      if (t) { c.lineWidth = t; c.stroke() } else c.fill()
    } else if (shape === 'page') { const f = w * .32; c.moveTo(x, y); c.lineTo(x + w - f, y); c.lineTo(x + w, y + f); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill() }
    else if (shape === 'bolt') { [[.66, 0], [.04, .58], [.44, .58], [.32, 1], [.96, .4], [.56, .4]].forEach(([a, b]) => c.lineTo(x + w * a, y + h * b)); c.fill() }
    else if (shape === 'gem') { const g = hollow ? thin * .7 : 0; c.moveTo(X, y + g); c.lineTo(x + w - g, Y); c.lineTo(X, y + h - g); c.lineTo(x + g, Y); c.closePath(); if (hollow) { c.lineWidth = thin; c.stroke() } else c.fill() }
    else if (shape === 'bubble') { const g = hollow ? thin / 2 : 0, b = y + h * .78 - g; c.roundRect(x + g, y + g, w - g * 2, b - y - g, r * .5); if (hollow) { c.lineWidth = thin; c.stroke(); c.beginPath() } c.moveTo(x + w * .2, b - 1); c.lineTo(x + w * .2, y + h); c.lineTo(x + w * .5, b - 1); c.fill() }
    else if (shape === 'wall') { c.lineWidth = lw; c.roundRect(x + lw / 2, y + lw / 2, Math.max(1, w - lw), Math.max(1, h - lw), Math.max(2, Math.min(w, h) * .07)); c.stroke() }
    else if (shape === 'tile') { const g = hollow ? thin / 2 : 0; c.roundRect(x + g, y + g, w - g * 2, h - g * 2, r * .42); if (hollow) { c.lineWidth = thin; c.stroke() } else c.fill() }
    else { c.roundRect(x, y, w, h, shape === 'room' ? [w / 2, w / 2, 0, 0] : shape === 'line' ? h / 2 : 4); c.fill() }
  }
  class Marks {
    constructor(el) {
      this.el = el; this.c = el.getContext('2d')
      this.n = +el.dataset.n; this.fill = +el.dataset.fill; this.shape = el.dataset.shape
      this.labels = (el.dataset.labels || '').split('|')
      this.p = Array.from({ length: this.n }, (_, i) => ({ k: 7 + ((i * 37) % 11) * .8, r: .42 + ((i * 53) % 29) / 50 }))
      this.mx = this.my = -1e4; this.born = calm ? -1e6 : performance.now()
      new ResizeObserver(() => this.size()).observe(el)
      const host = el.closest('a') || el
      if (mouse && !calm) {
        host.addEventListener('pointermove', (e) => { this.at = [e.clientX, e.clientY]; this.run() })
        host.addEventListener('pointerleave', () => { this.at = null; this.run() })
      }
      this.size(true)
    }
    size(first) {
      const w = this.el.clientWidth, h = this.el.clientHeight, d = Math.min(devicePixelRatio || 1, 2)
      if (!w || !h) return
      this.w = w; this.h = h; this.el.width = w * d; this.el.height = h * d; this.c.setTransform(d, 0, 0, d, 0, 0)
      this.color = getComputedStyle(this.el).color
      this.place()
      if (first || calm || this.p[0].x === undefined) this.p.forEach((q) => { q.x = q.tx; q.y = q.ty; q.w = q.tw; q.h = q.th })
      this.draw(performance.now()); this.run()
    }
    place() {
      const { w, h, n, shape } = this, a = aspect[shape]
      if (shape === 'slab') return this.p.forEach((q, i) => { const s = h / n; q.tw = w * (.4 + .6 * i / (n - 1)); q.th = s - Math.min(8, s * .12); q.tx = 0; q.ty = i * s })
      if (shape === 'line') {
        const cols = w > 420 ? 2 : 1, rows = Math.ceil(n / cols), s = h / rows, cw = w / cols
        return this.p.forEach((q, i) => { q.tw = (cw - (cols > 1 ? 22 : 0)) * q.r; q.th = Math.max(1.5, s * .56); q.tx = Math.floor(i / rows) * cw; q.ty = (i % rows) * s })
      }
      if (shape === 'wall') { const s = Math.min(w, h) / (n * 2 + 7); this.lw = s * .5; return this.p.forEach((q, i) => { q.tx = q.ty = i * s; q.tw = w - 2 * i * s; q.th = h - 2 * i * s }) }
      let best = 0, cols = 1
      for (let c = 1; c <= n; c++) { const s = Math.min(w / c / a, h / Math.ceil(n / c)); if (s > best) { best = s; cols = c } }
      const rows = Math.ceil(n / cols), sx = w / cols, sy = h / rows, g = n > 300 ? .74 : .84
      const mh = Math.min(best, sy) * g, mw = Math.min(sx * g, mh * a * (g < .8 ? 1 : 1.04))
      this.p.forEach((q, i) => { q.tw = mw; q.th = mh; q.tx = cols > 1 ? (i % cols) * (w - mw) / (cols - 1) : 0; q.ty = rows > 1 ? Math.floor(i / cols) * (h - mh) / (rows - 1) : h - mh })
    }
    run() { if (!this.on) { this.on = true; this.last = performance.now(); requestAnimationFrame((t) => this.tick(t)) } }
    tick(t) {
      const dt = Math.min(.05, Math.max(.001, (t - this.last) / 1000)); this.last = t
      const R = Math.max(70, Math.min(this.w, this.h) * .24), solid = this.shape === 'slab' || this.shape === 'line'
      let busy = t - this.born < 1300
      if (this.at) { const b = this.el.getBoundingClientRect(); this.mx = this.at[0] - b.left; this.my = this.at[1] - b.top } else this.mx = this.my = -1e4
      for (const q of this.p) {
        let { tx, ty, tw, th } = q
        const dx = tx + tw / 2 - this.mx, dy = ty + th / 2 - this.my, dist = solid ? Math.abs(dy) : Math.hypot(dx, dy)
        if (this.shape === 'wall') { if (this.mx > -999) { const f = this.p.indexOf(q) / this.n * .05; tx += (this.mx - this.w / 2) * f; ty += (this.my - this.h / 2) * f } }
        else if (dist < R && this.mx > -999) {
          const f = (1 - dist / R) ** 2
          if (solid) tw = Math.min(this.w - tx, tw + (this.w * .3) * f)
          else { const push = f * R * .42; tx += dx / (dist || 1) * push; ty += dy / (dist || 1) * push }
        }
        const e = calm ? 1 : 1 - Math.exp(-dt * q.k)
        q.x += (tx - q.x) * e; q.y += (ty - q.y) * e; q.w += (tw - q.w) * e; q.h += (th - q.h) * e
        if (Math.abs(tx - q.x) + Math.abs(ty - q.y) + Math.abs(tw - q.w) > .3) busy = true
      }
      this.draw(t)
      if (busy) requestAnimationFrame((u) => this.tick(u)); else this.on = false
    }
    draw(t) {
      const { c, shape, n } = this, age = t - this.born
      c.clearRect(0, 0, this.w, this.h); c.fillStyle = c.strokeStyle = this.color
      this.p.forEach((q, i) => {
        const o = Math.min(1, Math.max(0, (age - i / n * 800) / 260)); if (!o) return
        const s = .5 + .5 * o, w = q.w * (shape === 'line' || shape === 'slab' ? o : s), h = q.h * (shape === 'line' || shape === 'slab' ? 1 : s)
        const x = shape === 'line' || shape === 'slab' ? q.x : q.x + (q.w - w) / 2, y = q.y + (q.h - h) / 2
        c.globalAlpha = o; mark(c, shape, x, y, w, h, i >= this.fill, this.lw)
        if (shape === 'slab' && this.w > 260) {
          c.globalAlpha = o * Math.min(1, (this.w - 260) / 120); c.fillStyle = getComputedStyle(this.el.closest('.ground')).backgroundColor
          c.font = `700 ${Math.min(h * .5, 44)}px Anek`; c.textBaseline = 'middle'; c.fillText(this.labels[i], x + 16, y + h * .54); c.fillStyle = this.color
        }
      })
      c.globalAlpha = 1
    }
  }
  const marks = $$('canvas.marks').map((el) => new Marks(el))
  document.fonts?.ready.then(() => marks.forEach((m) => m.draw(performance.now())))

  /* Moving pictures: they run only while you look at them, then settle back on their still frame */
  const settle = (el) => {
    const pic = el.querySelector('.sc'); if (!pic || !el.classList.contains('play')) return
    el.classList.remove('play')
    pic.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' }).finished.then((a) => {
      if (!el.classList.contains('play')) pic.getAnimations({ subtree: true }).forEach((k) => { if (k.animationName) k.currentTime = 0 })
      a.cancel(); pic.animate([{ opacity: 0 }, { opacity: 1 }], 260)
    }).catch(() => {})
  }
  if (!calm) {
    const io = new IntersectionObserver((l) => l.forEach((e) => e.isIntersecting ? e.target.classList.add('play') : settle(e.target)), { rootMargin: '-22% 0px -22% 0px' })
    $$('.withpic .pic').forEach((e) => io.observe(e))
  }

  /* Work: know which card is on top. Only its picture moves, and the card under it steps back as the next one arrives */
  const cards = $$('.card2')
  if (cards.length) {
    const stops = $$('.stop2'), rail = $$('.rail a'), deck = document.querySelector('.deck'); let now = -1
    const fit = () => {
      deck.classList.remove('loose')
      if (innerWidth <= 820 || cards.some((c) => { const t = c.firstElementChild; return t.scrollHeight > t.clientHeight + 1 })) deck.classList.add('loose')
      cards.forEach((c) => c.style.setProperty('--ch', c.offsetHeight + 'px'))
    }
    let wide = 0; const refit = () => { if (innerWidth !== wide || mouse) { wide = innerWidth; fit() } }; refit(); document.fonts?.ready.then(fit); addEventListener('resize', refit)
    const look = () => {
      const tops = stops.map((e) => e.getBoundingClientRect().top), line = innerHeight * .5; let k = 0
      tops.forEach((t, i) => { if (t < line) k = i })
      cards.forEach((c, i) => { const p = i + 1 < tops.length ? Math.min(1, Math.max(0, 1 - (tops[i + 1] - 80) / (innerHeight - 80))) : 0; c.style.transform = p && !calm ? `scale(${(1 - p * .06).toFixed(4)})` : ''; c.style.visibility = p === 1 ? 'hidden' : '' })
      if (k === now) return
      if (now >= 0 && !calm) settle(cards[now]); now = k; if (!calm) cards[k].classList.add('play')
      rail.forEach((a, i) => i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); glide()
    }
    const tab = document.querySelector('.tab'), glide = () => { const a = rail[now]; if (!a) return; document.body.style.setProperty('--cur', getComputedStyle(cards[now]).getPropertyValue('--g')); tab.style.height = a.offsetHeight + 'px'; tab.style.transform = `translateY(${a.offsetTop}px)` }
    addEventListener('resize', glide); document.fonts?.ready.then(glide)
    look(); addEventListener('scroll', look, { passive: true }); addEventListener('resize', look)
    cards.forEach((c, i) => {
      const [a, b] = $$('[role=tab]', c), pick = (t, f) => { [a, b].forEach((x) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).classList.toggle('on', on) }); if (f) t.focus() }
      ;[a, b].forEach((t) => { t.addEventListener('click', () => pick(t)); t.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pick(t === a ? b : a, true) } }) })
    })
  }

  /* The name: letters widen under the pointer while each word keeps its place beside the photo's subject */
  const name = document.querySelector('.name')
  if (name) {
    const twin = document.querySelector('.over')
    const words = ['.w1 b', '.w2 b'].map((s) => { const b = name.querySelector(s), t = $$(s + ' i', twin); return { b, ls: $$('i', b).map((l, i) => ({ el: l, set: (v) => { l.style.setProperty('--fs', v); t[i].style.setProperty('--fs', v) } })), base: 100 } })
    const fit = () => words.forEach((o) => {
      const room = o.b.parentElement.clientWidth - (narrow.matches ? 0 : 26)
      let lo = 75, hi = 125
      for (let k = 0; k < 9; k++) { const mid = (lo + hi) / 2; o.ls.forEach((l) => l.set(mid + '%')); o.b.offsetWidth > room ? hi = mid : lo = mid }
      o.base = lo; o.cur = o.ls.map(() => lo); o.ls.forEach((l) => l.set(lo + '%'))
    })
    fit(); document.fonts?.ready.then(fit); addEventListener('resize', fit)
    if (mouse && !calm) {
      let mx = -1, my = 0, going = false
      const step = () => {
        let busy = false
        const reads = words.map((o) => o.ls.map((l) => { const r = l.el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }))
        words.forEach((o, w) => {
          if (!o.cur) return
          const pull = reads[w].map(([x, y]) => mx < 0 ? 0 : Math.exp(-(((x - mx) / (innerWidth * .07)) ** 2)) * Math.exp(-(((y - my) / (innerHeight * .28)) ** 2)))
          const mean = pull.reduce((a, b) => a + b, 0) / pull.length
          o.ls.forEach((l, i) => {
            const goal = Math.max(75, Math.min(125, o.base + (pull[i] - mean) * 44))
            o.cur[i] += (goal - o.cur[i]) * .16
            if (Math.abs(goal - o.cur[i]) > .15) busy = true
            l.set(o.cur[i].toFixed(2) + '%')
          })
        })
        if (busy) requestAnimationFrame(step); else going = false
      }
      const go = () => { if (!going && !narrow.matches) { going = true; requestAnimationFrame(step) } }
      addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; go() }, { passive: true })
      document.documentElement.addEventListener('pointerleave', () => { mx = -1; go() })
    }
  }

  /* Landing garden: the photo's flowers spill over the page. Pointing at a project bursts them into that project's marks. */
  const poster = document.querySelector('.poster')
  if (poster) {
    const [back, front] = $$('.garden', poster), cb = back.getContext('2d'), cf = front.getContext('2d')
    const petal = new Path2D('M0-4C-20-14-22-42-6-46Q0-41 6-46C22-42 20-14 0-4Z'), flower = new Path2D()
    for (let a = 0; a < 5; a++) flower.addPath(petal, new DOMMatrix().rotate(a * 72))
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const field = poster.querySelector('.field'), plot = field.querySelector('.plot'), links = $$('.index a', poster)
    let W, H, blooms = [], bits = [], at = null, born = performance.now() + (calm ? -1e6 : 750), last = 0, mx = -1e4, my = -1e4, vx = 0, vy = 0, raf = 0
    const rel = (el) => { const a = el.getBoundingClientRect(), b = poster.getBoundingClientRect(); return { l: a.left - b.left, t: a.top - b.top, r: a.right - b.left, b: a.bottom - b.top } }
    const plant = () => {
      seed = 7; W = poster.clientWidth; H = poster.clientHeight
      const d = Math.min(devicePixelRatio || 1, 2)
      for (const [el, c] of [[back, cb], [front, cf]]) { el.width = W * d; el.height = H * d; c.setTransform(d, 0, 0, d, 0, 0) }
      const ph = rel(poster.querySelector('.photo')), slim = narrow.matches, u = Math.min(W, 1700) / 1440
      const keep = [...$$('.intro > p', poster), ...links].map(rel)
      const w1 = poster.querySelector('.w1 b').getBoundingClientRect(), nt = w1.top - poster.getBoundingClientRect().top, band = [nt + w1.height * .02, nt + w1.height * .98]
      blooms = (slim ? [[.02, 0, 300, 0], [.98, 1.02, 360, 1]] : [[.93, .585, 470 * u, 0], [.015, 1.0, 430 * u, 0], [.03, -.02, 300 * u, 1], [.995, .02, 230 * u, 1]]).map(([x, y, s, t], i) => {
        const X = x * W, Y = slim ? (i ? H : ph.t - 175) : y * H
        return { hx: X, hy: Y, x: X, y: Y, s, a: i * 1.3 + .4, va: 0, ox: 0, oy: 0, w: .22, d: i * 90, c: '#a01232', ghost: 1, k: 0 }
      })
      const g = blooms.length
      for (let tries = 0; tries < 2600 && blooms.length < g + (slim ? 20 : 50); tries++) {
        const big = blooms.length < g + (slim ? 5 : 12), z = big ? rnd() : rnd() * .6
        const s = (slim ? .8 : u) * (big ? 62 + z * 74 : 15 + rnd() * rnd() * 40)
        let x, y
        if (slim) { x = rnd() * W; y = ph.t + (rnd() - .5) * 90; if (rnd() < .5) y = ph.b + (rnd() - .4) * 60 }
        else { const out = (rnd() * rnd()) * (big ? .34 : .95), left = rnd() < .5; const inn = rnd() * (ph.r - ph.l) * .17; x = left ? ph.l + inn - out * ph.l : ph.r - inn + out * (W - ph.r); y = rnd() * H }
        if (keep.some((k) => x + s * .55 > k.l && x - s * .55 < k.r && y + s * .55 > k.t && y - s * .55 < k.b)) continue
        if (slim && Math.abs(x - W * .55) < W * .2 && y < ph.b + 10 && y > ph.b - 90) continue
        if (blooms.some((b) => !b.ghost && Math.hypot(b.hx - x, b.hy - y) < (b.s + s) * .46)) continue
        const far = slim ? .2 : Math.min(1, (x < W / 2 ? ph.l - x : x - ph.r) / (W * .22))
        const tone = rnd()
        blooms.push({ hx: x, hy: y, x, y, s, a: rnd() * 6, va: 0, ox: 0, oy: 0, w: .3 + rnd() * .7, d: 700 * (1 - y / H) + rnd() * 500, front: !slim && big && (y < band[0] - s * .12 || y > band[1] + s * .12),
          c: far > .5 ? (tone < .6 ? '#8f1230' : '#cf3a5a') : ['#ff8fa6', '#f4b8c4', '#e5486b', '#fff1dc'][Math.floor(tone * 3.35)], k: 0 })
      }
      if (at) aim()
    }
    const aim = () => {
      const n = +at.dataset.n, shape = at.dataset.shape, p = rel(plot), w = p.r - p.l, h = p.b - p.t, a = aspect[shape] || 1
      const goal = []
      if (shape === 'wall') { const s = Math.min(w, h) / (n * 2 + 7); for (let i = 0; i < n; i++) goal.push([p.l + i * s, p.t + i * s, w - 2 * i * s, h - 2 * i * s, s * .5]) }
      else if (shape === 'slab') for (let i = 0; i < n; i++) goal.push([p.l, p.t + i * h / n, w * (.4 + .6 * i / (n - 1)), h / n * .86])
      else if (shape === 'line') for (let i = 0; i < n; i++) goal.push([p.l + (i % 2) * (w / 2 + 8), p.t + Math.floor(i / 2) * h / 40, (w / 2 - 8) * (.42 + ((i * 53) % 29) / 50), h / 40 * .55])
      else {
        let best = 0, cols = 1
        for (let c = 2; c <= n; c++) { const s = Math.min(w / c / a, h / Math.ceil(n / c)); if (s > best) { best = s; cols = c } }
        const rows = Math.ceil(n / cols), mh = best * (n > 300 ? .74 : .84), mw = Math.min(w / cols * .9, mh * a)
        for (let i = 0; i < n; i++) goal.push([p.l + (i % cols) * (w - mw) / (cols - 1), p.t + Math.floor(i / cols) * (h - mh) / Math.max(1, rows - 1), mw, mh])
      }
      const from = bits.length ? bits : blooms.map((b) => ({ x: b.x - 6, y: b.y - 6, w: 12, h: 12 }))
      bits = goal.map(([tx, ty, tw, th, lw], i) => { const o = from[i % from.length]; return { lw, x: o.x, y: o.y, w: o.w * .6, h: o.h * .6, tx, ty, tw, th, k: calm ? 1e4 : 5.5 + ((i * 37) % 13) * .55, hollow: i >= +at.dataset.fill } })
    }
    const pick = (a) => {
      if (at === a) return
      at = a; links.forEach((l) => l.classList.toggle('at', l === a)); poster.classList.toggle('on', !!a)
      if (a) {
        const c = getComputedStyle(a); poster.style.setProperty('--g2', c.getPropertyValue('--g')); poster.style.setProperty('--t2', c.getPropertyValue('--t')); poster.style.setProperty('--m2', c.getPropertyValue('--m')); poster.ink = c.getPropertyValue('--m').trim()
        field.querySelector('.ln2').textContent = a.dataset.line; field.querySelector('b').textContent = a.dataset.big; field.querySelector('span').textContent = a.dataset.unit
        poster.style.viewTransitionName = 'p-' + a.dataset.slug; aim()
      } else { ['--g2', '--t2'].forEach((v) => poster.style.removeProperty(v)); poster.style.viewTransitionName = ''; bits = [] }
      wake()
    }
    const draw = (t) => {
      raf = 0
      const dt = Math.min(.05, Math.max(.001, (t - last) / 1000)); last = t
      cb.clearRect(0, 0, W, H); cf.clearRect(0, 0, W, H)
      let busy = false
      for (const b of blooms) {
        const goal = at ? 0 : t - born > b.d ? 1 : 0
        b.k += (goal - b.k) * (calm ? 1 : 1 - Math.exp(-dt * (at ? 11 : 5)))
        if (Math.abs(goal - b.k) > .01 || t - born < 1500) busy = true
        const dx = b.x - mx, dy = b.y - my, dist = Math.hypot(dx, dy), R = 130
        if (dist < R && !calm) { const f = (1 - dist / R) ** 2; b.ox += (dx / (dist || 1) * 260 + vx * 9) * f * dt; b.oy += (dy / (dist || 1) * 260 + vy * 9) * f * dt; b.va += (vx - vy) * f * .012 }
        b.ox *= Math.exp(-dt * 2.2); b.oy *= Math.exp(-dt * 2.2); b.va *= Math.exp(-dt * 1.6)
        const sway = calm ? 0 : Math.sin(t / 1700 * b.w + b.hx)
        b.x = b.hx + b.ox + sway * 4; b.y = b.hy + b.oy + sway * 3; b.a += b.va * dt * 6
        if (b.k < .01) continue
        const c = b.front ? cf : cb, s = b.s / 100 * b.k
        c.save(); c.translate(b.x, b.y); c.rotate(b.a + sway * .09 - (1 - b.k) * 2); c.scale(s, s); c.fillStyle = b.c; c.fill(flower)
        if (b.s > 24 && !b.ghost) {
          const dark = b.c === '#8f1230' || b.c === '#cf3a5a'; c.fillStyle = dark ? '#7a0c26' : '#a01232'; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill()
          c.strokeStyle = c.fillStyle; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, -12, 13, -30); c.stroke()
          c.fillStyle = b.c === '#fff1dc' ? '#ee8a4a' : '#ffd98a'; for (const [px, py] of [[13, -33], [7.5, -29], [18.5, -28], [7, -21], [16, -20]]) { c.beginPath(); c.arc(px, py, 2.9, 0, 7); c.fill() }
        }
        c.restore()
      }
      if (at) {
        const shape = at.dataset.shape; cb.fillStyle = cb.strokeStyle = poster.ink
        for (const q of bits) {
          const e = 1 - Math.exp(-dt * q.k)
          q.x += (q.tx - q.x) * e; q.y += (q.ty - q.y) * e; q.w += (q.tw - q.w) * e; q.h += (q.th - q.h) * e
          if (Math.abs(q.tx - q.x) + Math.abs(q.ty - q.y) + Math.abs(q.tw - q.w) > .2) busy = true
          mark(cb, shape, q.x, q.y, q.w, q.h, q.hollow, q.lw)
        }
      }
      vx *= .9; vy *= .9
      if (busy || (!at && !calm)) wake()
    }
    const wake = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(draw) }
    plant(); wake(); document.fonts?.ready.then(() => { plant(); wake() })
    addEventListener('resize', () => { plant(); wake() }); document.addEventListener('visibilitychange', () => { last = performance.now(); wake() })
    if (mouse) {
      addEventListener('pointermove', (e) => { const b = poster.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (mx > -999) { vx = Math.max(-60, Math.min(60, x - mx)); vy = Math.max(-60, Math.min(60, y - my)) } mx = x; my = y }, { passive: true })
      links.forEach((l) => l.addEventListener('pointerenter', () => !narrow.matches && pick(l)))
      poster.querySelector('.index').addEventListener('pointerleave', () => pick(null))
    }
    links.forEach((l) => { l.addEventListener('focus', () => !narrow.matches && l.matches(':focus-visible') && pick(l)); l.addEventListener('blur', () => pick(null)) })
    addEventListener('pageshow', (e) => e.persisted && pick(null))
  }

  /* Hibiscus cursor: the dot is exact, the flower follows and opens over anything you can press */
  if (mouse && !calm) {
    const dot = document.createElement('div'), bloom = document.createElement('div')
    dot.className = 'dot'; bloom.className = 'bloom'; bloom.innerHTML = document.querySelector('.fl').outerHTML
    document.body.append(dot, bloom)
    let x = 0, y = 0, bx = 0, by = 0, on = false, going = false
    const move = () => { bx += (x - bx) * .22; by += (y - by) * .22; bloom.style.transform = `translate(${bx}px,${by}px)`; if (Math.abs(x - bx) + Math.abs(y - by) > .2) requestAnimationFrame(move); else going = false }
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return
      x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px)`
      if (!on) { on = true; bx = x; by = y; document.documentElement.classList.add('cur') }
      bloom.classList.toggle('on', !!e.target.closest?.('a,button,[role=button]')); bloom.classList.toggle('off', !!e.target.closest?.('.index,.drop'))
      if (!going) { going = true; requestAnimationFrame(move) }
    }, { passive: true })
    document.documentElement.addEventListener('pointerleave', () => { on = false; document.documentElement.classList.remove('cur') })
    addEventListener('pointerdown', () => bloom.classList.add('dn')); addEventListener('pointerup', () => bloom.classList.remove('dn'))
  }

  /* Copying the address lets a few petals fall */
  const petal = document.querySelector('.fl path').getAttribute('d')
  const fall = (el) => {
    if (calm) return
    const b = el.getBoundingClientRect()
    for (let i = 0; i < 11; i++) {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), x = b.left + b.width * (i + .5) / 11 - 13, y = b.top - 6, side = (i % 2 ? 1 : -1) * (30 + (i * 37) % 60)
      p.setAttribute('viewBox', '-24 -50 48 50'); p.setAttribute('class', 'fallen'); p.innerHTML = `<path d="${petal}"/>`; document.body.append(p)
      p.style.fill = ['#cf3a5a', '#ff8fa6', '#b3193b'][i % 3]
      p.animate([{ transform: `translate(${x}px,${y}px) rotate(0) scale(.3)`, opacity: 0 }, { transform: `translate(${x + side * .4}px,${y - 60 - (i * 29) % 50}px) rotate(${side}deg) scale(1)`, opacity: 1, offset: .22, easing: 'ease-in' }, { transform: `translate(${x + side}px,${y + 190 + (i * 53) % 120}px) rotate(${side * 5}deg) scale(.8)`, opacity: 0 }], { duration: 1500 + (i * 71) % 500, easing: 'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => p.remove()
    }
  }
  $$('[data-copy]').forEach((b) => {
    const at = b.querySelector('.lb') || b, label = at.textContent; b.setAttribute('aria-live', 'polite')
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(b.dataset.copy); at.textContent = 'Copied'; if (b.dataset.copy.includes('@g')) fall(b) } catch { at.textContent = 'Not copied' }
      setTimeout(() => { at.textContent = label }, 1800)
    })
  })
  /* Contact: the words on the postcard become the letter. The page sends nothing itself: it hands the text to the visitor's mail app */
  const card = document.querySelector('.pcard')
  if (card) {
    const [w1, w2, w3, w4] = ['w1', 'w2', 'w3', 'w4'].map((i) => document.getElementById(i)), wh = card.querySelector('.wh'), job = () => w2.selectedIndex < 3
    const letter = () => ({ subject: `About ${w2.value}`, body: `Hi Sudip,\n\nI'm ${w1.value} and I'd like to talk about ${w2.value}.${job() ? ` It would be ${w3.value}.` : ''}\n\n${w4.value.trim()}`.trimEnd() + '\n' })
    const show = () => { wh.hidden = !job() }; w2.addEventListener('change', show); show()
    card.addEventListener('submit', (e) => { e.preventDefault(); const l = letter(); fall(card.querySelector('[type=submit]')); location.href = `mailto:${card.dataset.to}?subject=${encodeURIComponent(l.subject)}&body=${encodeURIComponent(l.body)}` })
    const copy = card.querySelector('[data-letter]'), at = copy.querySelector('.lb'), was = at.textContent; copy.setAttribute('aria-live', 'polite')
    copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(letter().body); at.textContent = 'Copied'; fall(copy) } catch { at.textContent = 'Not copied' } setTimeout(() => { at.textContent = was }, 1800) })
    const d = document.querySelector('[data-date]'); d.textContent = new Date().toLocaleDateString('en-GB', { timeZone: 'Asia/Kathmandu', day: 'numeric', month: 'short', year: 'numeric' })
    if (mouse && !calm) {
      const box = card.parentElement
      box.addEventListener('pointermove', (e) => { const b = box.getBoundingClientRect(); card.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 5 + 'deg'); card.style.setProperty('--rx', (.5 - (e.clientY - b.top) / b.height) * 4 + 'deg') })
      box.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg') })
    }
  }

  /* About: a vine grows down the page as you read, and every stop on the way flowers */
  const vine = document.querySelector('.vine')
  if (vine) {
    const li = $$('.trunk li'), NS = 'http://www.w3.org/2000/svg', make = (d, c = '') => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); if (c) p.setAttribute('class', c); vine.append(p); return p }
    let stem, len, stopsAt, leaves
    const plant = () => {
      vine.replaceChildren(); const top = vine.getBoundingClientRect().top, y = li.map((e) => e.getBoundingClientRect().top - top + 18), slim = narrow.matches, k = slim ? 13 : 58; let d = `M80 ${y[0]}`
      for (let i = 1; i < y.length; i++) { const h = y[i] - y[i - 1], s = i % 2 ? 1 : -1; d += `C${80 + s * k} ${y[i - 1] + h * .3} ${80 - s * k} ${y[i] - h * .3} 80 ${y[i]}` }
      stem = make(d); len = stem.getTotalLength(); stem.style.strokeDasharray = len; stopsAt = y; leaves = []
      const n = Math.round(len / (slim ? 62 : 48))
      for (let i = 1; i < n; i++) {
        const l = len * i / n, a = stem.getPointAtLength(l), b = stem.getPointAtLength(l + 2); if (y.some((v) => Math.abs(v - a.y) < 40)) continue
        const side = i % 2 ? 1 : -1, ang = Math.atan2(b.y - a.y, b.x - a.x) * 57.3 + side * 52, z = (slim ? .6 : .85) + (i * 37 % 10) / 28, g = document.createElementNS(NS, 'g'); g.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${z.toFixed(2)})`)
        const p = make('M0 0C8-15 30-16 44 0C30 13 9 13 0 0Z', 'leaf'); g.append(p); vine.append(g); leaves.push([a.y, p])
      }
      grow()
    }
    const grow = () => {
      const top = vine.getBoundingClientRect().top, head = calm ? 1e9 : innerHeight * .66 - top, y0 = stopsAt[0], y1 = stopsAt.at(-1), f = Math.min(1, Math.max(0, (head - y0) / (y1 - y0)))
      // Find the length whose height matches the reading line, so the tip stays level with the reader
      let lo = 0, hi = len; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; stem.getPointAtLength(m).y < y0 + f * (y1 - y0) ? lo = m : hi = m }
      stem.style.strokeDashoffset = f >= 1 ? 0 : len - lo; const tip = y0 + f * (y1 - y0); leaves.forEach(([y, p]) => p.classList.toggle('in', y < tip - 6)); li.forEach((e, i) => e.classList.toggle('in', head >= stopsAt[i] - 4))
    }
    plant(); document.fonts?.ready.then(plant); addEventListener('scroll', grow, { passive: true }); let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; plant() } })
    if (!calm) { const io = new IntersectionObserver((l) => l.forEach((e) => { if (!e.isIntersecting) settle(e.target) })); $$('.offer').forEach((o) => { io.observe(o); if (mouse) { o.addEventListener('pointerenter', () => o.classList.add('play')); o.addEventListener('pointerleave', () => settle(o)) } }); if (!mouse) { const near = new IntersectionObserver((l) => l.forEach((e) => e.isIntersecting ? e.target.classList.add('play') : settle(e.target)), { rootMargin: '-40% 0px -40% 0px' }); $$('.offer').forEach((o) => near.observe(o)) } }
  }

  /* Menu */
  const bar = document.querySelector('.nav nav'), slide = bar.querySelector('.slide'), tabs = $$(':scope > a, .has > a', bar), here = bar.querySelector(':scope > [aria-current], .has > [aria-current]')
  const slideTo = (a) => {
    tabs.forEach((t) => t.classList.toggle('lit', t === a)); slide.style.opacity = a && !a.matches('.home') ? 1 : 0
    if (!a || a.matches('.home')) return
    const p = bar.getBoundingClientRect(), b = a.getBoundingClientRect()
    slide.style.width = b.width + 'px'; slide.style.transform = `translateX(${b.left - p.left}px)`
  }
  slide.style.transition = 'none'; slideTo(here); slide.offsetWidth; slide.style.transition = ''
  document.fonts?.ready.then(() => slideTo(here)); addEventListener('resize', () => slideTo(here))
  tabs.forEach((t) => { t.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && slideTo(t)); t.addEventListener('focus', () => slideTo(t)) })
  bar.addEventListener('pointerleave', () => slideTo(here)); bar.addEventListener('focusout', (e) => !bar.contains(e.relatedTarget) && slideTo(here))
  addEventListener('keydown', (e) => { if (e.key === 'Escape') bar.classList.add('shut') }); bar.addEventListener('pointerleave', () => bar.classList.remove('shut')); bar.addEventListener('focusin', (e) => e.target.matches('.has > a') && bar.classList.remove('shut'))
  /* Work: the preview plays the picture of the project you point at */
  const peek = bar.querySelector('.peek')
  if (peek) {
    let ready
    const load = () => ready ||= new Promise((ok) => { const t = document.createElement('script'); t.src = '/site/scenes.js'; t.onload = ok; document.head.append(t) })
    const show = async (slug, name, line) => {
      await load(); if (peek.dataset.on === slug) return
      peek.className = `peek ground play p-${slug}`; peek.dataset.on = slug; peek.firstElementChild.innerHTML = window.scenes[slug]
      if (name) { peek.querySelector('b').textContent = name; peek.querySelector('span').textContent = line }
    }
    const has = peek.closest('.has')
    has.addEventListener('pointerenter', () => show(peek.dataset.slug), { once: true }); has.addEventListener('focusin', () => show(peek.dataset.slug), { once: true })
    $$('.col a', has).forEach((a) => ['pointerenter', 'focus'].forEach((e) => a.addEventListener(e, () => show(a.dataset.slug, a.dataset.name, a.dataset.line))))
  }
  /* Contact: on a touch screen the button opens the panel instead of leaving the page */
  const say = bar.querySelector('.say')
  if (say) {
    const b = say.firstElementChild, open = (v) => { say.classList.toggle('open', v); b.setAttribute('aria-expanded', v) }
    b.addEventListener('click', (e) => { if (!mouse) { e.preventDefault(); const v = !say.classList.contains('open'); open(v); if (!v) b.blur() } })
    addEventListener('pointerdown', (e) => { if (!say.contains(e.target)) open(false) }); addEventListener('keydown', (e) => e.key === 'Escape' && open(false))
  }
  const petals = $$('.home .pe path', bar)
  const read = () => {
    const room = document.documentElement.scrollHeight - innerHeight
    if (room < innerHeight * .8) return petals.forEach((p) => p.style.removeProperty('--o'))
    const f = Math.min(1, scrollY / (room - 4)) * 5
    petals.forEach((p, i) => p.style.setProperty('--o', (.26 + .74 * Math.min(1, Math.max(0, f - i))).toFixed(2)))
  }
  read(); addEventListener('scroll', read, { passive: true }); addEventListener('resize', read)

  /* The flower rides down the steps as you scroll past them */
  $$('.flow').forEach((flow) => {
    const li = $$('li', flow), ride = flow.querySelector('.rider')
    const go = () => {
      const b = flow.querySelector('ol').getBoundingClientRect(), f = flow.getBoundingClientRect(), slim = getComputedStyle(li[0]).marginBottom === '0px' && li[1] && li[1].getBoundingClientRect().top > li[0].getBoundingClientRect().bottom - 2
      const p = calm ? 1 : Math.min(1, Math.max(0, (innerHeight * .82 - b.top) / (innerHeight * .42 + b.height * .5))), at = p * li.length
      li.forEach((l, i) => { l.style.setProperty('--f', Math.min(1, Math.max(0, at - i)).toFixed(3)); l.style.setProperty('--e', at >= i + 1 ? 1 : 0) })
      const k = Math.min(li.length - 1, Math.floor(at)), r = li[k].getBoundingClientRect(), q = Math.min(1, at - k)
      ride.style.left = (slim ? r.left - f.left + 2 : r.left - f.left + r.width * q) + 'px'; ride.style.top = (slim ? r.top - f.top + r.height * q : r.top - f.top) + 'px'; ride.style.setProperty('--r', (at * 80).toFixed(1) + 'deg')
    }
    go(); addEventListener('scroll', go, { passive: true }); addEventListener('resize', go)
  })
  const clocks = $$('[data-clock]')
  if (clocks.length) {
    const f = () => { const t = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit' }); clocks.forEach((c) => { c.textContent = t }) }; f(); setInterval(f, 5000)
    const gap = 345 + new Date().getTimezoneOffset(), g = Math.abs(gap), h = Math.floor(g / 60), m = g % 60 // Nepal is 5 h 45 min ahead of UTC
    if (g) $$('[data-gap]').forEach((e) => { e.textContent = `, ${[h && h + ' h', m && m + ' min'].filter(Boolean).join(' ')} ${gap > 0 ? 'ahead of' : 'behind'} you` })
  }
})()
