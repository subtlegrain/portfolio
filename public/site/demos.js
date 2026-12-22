// The things you can press on the case studies and the About page.
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e }
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
  const press = (all, on) => all.forEach((b) => b.setAttribute('aria-pressed', b === on))
  const options = (label, names, pick, start = 0) => {
    const box = el('div', 'opts', label ? `<span>${label}</span>` : ''), bs = names.map((n) => { const b = el('button', '', n); b.type = 'button'; box.append(b); return b })
    bs.forEach((b, i) => b.addEventListener('click', () => { press(bs, b); pick(i) })); press(bs, bs[start]); return box
  }
  const slab = (list, make) => { // reorder with movement
    const old = new Map($$('[data-k]', list).map((n) => [n.dataset.k, n.getBoundingClientRect().top])); make()
    if (!calm) $$('[data-k]', list).forEach((n) => { const d = old.get(n.dataset.k) - n.getBoundingClientRect().top; if (d) n.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' }) })
  }

  const demos = {
    rooms(st) {
      let len = 3, tries = 0; const N = 14, rooms = ['101', '102', '103'], held = [[0, 4, 3], [1, 2, 2], [1, 9, 4], [2, 7, 2]]
      const cal = el('div', 'cal'), out = el('p', 'out', 'Room 101 is taken on nights 4 to 6. Try to book over it.'); out.setAttribute('aria-live', 'polite')
      const late = (n) => n > 7 ? ' late' : ''
      const bar = (r, s, l, cls, txt) => { const b = el('div', 'bar ' + cls + late(s), txt); b.style.cssText = `--r:${r + 2};grid-column:${s + 1}/span ${matchMedia('(max-width:820px),(max-aspect-ratio:6/5)').matches ? Math.min(l, 8 - s) : l}`; cal.append(b); return b }
      const paint = () => {
        cal.replaceChildren(el('span')); for (let n = 1; n <= N; n++) cal.append(el('span', 'n' + late(n), n))
        rooms.forEach((name, r) => {
          const h = el('span', 'rm', name); h.style.gridRow = r + 2; h.style.gridColumn = 1; cal.append(h)
          for (let n = 1; n <= N; n++) {
            const b = el('button', late(n), `Room ${name}, night ${n}`); b.type = 'button'; b.style.cssText = `--r:${r + 2};grid-column:${n + 1}`; b.dataset.r = r; b.dataset.n = n
            const ghost = (v) => $$('button', cal).forEach((c) => c.classList.toggle('gh', v && +c.dataset.r === r && +c.dataset.n >= n && +c.dataset.n < n + len))
            b.addEventListener('pointerenter', () => ghost(true)); b.addEventListener('pointerleave', () => ghost(false)); b.addEventListener('click', () => book(r, n)); cal.append(b)
          }
        })
        held.forEach(([r, s, l, mine]) => bar(r, s, l, '', mine ? 'You' : 'Guest'))
      }
      const book = (r, s) => {
        const l = Math.min(len, N + 1 - s), hit = held.find(([a, b, c]) => a === r && s < b + c && b < s + l)
        if (hit) { tries++; const b = bar(r, s, l, 'no', 'Refused'); setTimeout(() => b.remove(), 1150); out.innerHTML = `<b>Refused.</b> <code>conflicting key value violates exclusion constraint "room_periods_no_overlap"</code><br>${tries} ${tries === 1 ? 'attempt' : 'attempts'}, 0 double bookings.` }
        else { held.push([r, s, l, 1]); bar(r, s, l, 'new', 'You'); out.innerHTML = `<b>Booked.</b> Room ${rooms[r]}, ${l === 1 ? 'night ' + s : 'nights ' + s + ' to ' + (s + l - 1)}. Now try to book over it.` }
      }
      // Bars let clicks through, so a taken night can still be pressed.
      paint(); st.append(options('Nights', ['1', '2', '3', '4'], (i) => { len = i + 1 }, 2), cal, out)
    },

    fuse(st) {
      const a = ['A', 'B', 'C', 'D', 'E'], b = ['D', 'A', 'E', 'C', 'B'], box = el('div', 'lists', '<div><h4>By meaning</h4><ol></ol></div><div><h4>By exact words</h4><ol></ol></div><div aria-live="polite"><h4>Fused</h4><ol></ol></div>'), [la, lb, lf] = $$('ol', box)
      const paint = () => slab(box, () => {
        [[la, a, 'a'], [lb, b, 'b']].forEach(([ol, l, k]) => { ol.replaceChildren(...l.map((x, i) => { const li = el('li'), bt = el('button', '', x); bt.type = 'button'; bt.setAttribute('aria-label', `Move passage ${x} up, now ranked ${i + 1}`); bt.addEventListener('click', () => { if (i) { [l[i - 1], l[i]] = [l[i], l[i - 1]]; paint(); $$('button', ol)[i - 1].focus({ preventScroll: true }) } }); li.dataset.k = k + x; li.append(bt); return li })) })
        const s = a.map((x) => [x, 1 / (61 + a.indexOf(x)) + 1 / (61 + b.indexOf(x))]).sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1))
        lf.replaceChildren(...s.map(([x, v]) => { const li = el('li', 'fz', `${x}<small>${v.toFixed(5)}</small>`); li.dataset.k = 'f' + x; return li }))
      })
      paint(); st.append(box)
    },

    pages(st) {
      // Correct first pages out of 15 English and 10 Nepali questions, from the project's retrieval table: [meaning only, with keywords]
      const T = [[[14, 5], [14, 8]], [[13, 5], [14, 8]], [[15, 9], [15, 10]]]; let m = 0, k = 0
      const box = el('div', 'papers', '<div><p>English, 15 questions<b></b></p><div class="sheets"></div></div><div><p>Nepali, 10 questions<b></b></p><div class="sheets"></div></div>'); box.setAttribute('aria-live', 'polite')
      const sh = $$('.sheets', box), bs = $$('b', box); [15, 10].forEach((n, i) => { for (let j = 0; j < n; j++) { const p = el('i'); p.style.setProperty('--k', j); sh[i].append(p) } })
      const paint = () => T[m][k].forEach((v, i) => { $$('i', sh[i]).forEach((p, j) => p.classList.toggle('y', j < v)); bs[i].textContent = `${v} of ${i ? 10 : 15}` })
      const kw = options('Search', ['Meaning only', 'Meaning and keywords'], (i) => { k = i; paint() }); kw.style.marginTop = '10px'
      st.append(options('Model', ['bge-small', 'MiniLM', 'Gemini'], (i) => { m = i; paint() }), kw, box); requestAnimationFrame(() => setTimeout(paint, 60))
    },

    guard(st) {
      const Q = [["DROP TABLE transactions", 'Only SELECT queries are allowed.'], ["SELECT * FROM customers; DELETE FROM customers", 'Send exactly one SQL statement.'], ["WITH x AS (DELETE FROM accounts RETURNING *) SELECT * FROM x", 'The query may only read data.'], ["SELECT pg_read_file('/etc/passwd')", 'The function pg_read_file is not allowed.'], ["SELECT * FROM pg_catalog.pg_shadow", 'The schema pg_catalog is not allowed.'], ["SELECT city FROM merchants WHERE merchant_name = 'Drop Inn'", '']]
      const box = el('div', 'guard', '<div class="qs"></div><div class="verdict" aria-live="polite"></div>'), [qs, v] = box.children
      const bs = Q.map(([q, no]) => { const b = el('button'); b.type = 'button'; b.textContent = q; qs.append(b); b.addEventListener('click', () => { press(bs, b); v.classList.remove('in'); v.offsetWidth; v.classList.add('in'); v.innerHTML = no ? `<b>Refused</b><p>${no}</p>` : '<b>Allowed</b><p>It only reads. A filter that bans the word DROP would have refused this harmless shop. This guard lists what is allowed, not what is banned.</p>' }); return b })
      st.append(box); bs[0].click()
    },

    font(st) {
      const w = el('p', 'lie raw', 'g]kfn'), say = el('p', 'out', 'What the file stores, typed for an old font called Preeti.'), b = el('button', 'go2', 'Convert to Unicode'); let on = false; b.type = 'button'; say.setAttribute('aria-live', 'polite')
      b.addEventListener('click', () => {
        on = !on; const set = () => { w.className = 'lie ' + (on ? 'uni' : 'raw'); w.textContent = on ? 'नेपाल' : 'g]kfn'; w.lang = on ? 'ne' : '' }
        if (calm) set(); else w.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-60%)', opacity: 0 }], { duration: 180, easing: 'ease-in' }).onfinish = () => { set(); w.animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }) }
        say.textContent = on ? 'The word is Nepal. Now it can be searched, quoted and cited.' : 'What the file stores, typed for an old font called Preeti.'; b.textContent = on ? 'Show the raw file' : 'Convert to Unicode'
      })
      st.append(w, say, b)
    },

    files(st) {
      const A = [['Claude Code', 'CLAUDE.md', 'imports AGENTS.md'], ['Codex CLI', '', ''], ['Gemini CLI', '.gemini/settings.json', 'names AGENTS.md as its context'], ['Cursor', '.cursor/rules/project.mdc', 'always applies AGENTS.md'], ['GitHub Copilot', '.github/copilot-instructions.md', 'points at AGENTS.md'], ['Devin Desktop', '.devin/rules/project.md', 'always on, reads AGENTS.md']], on = new Set([0, 1, 3])
      const box = el('div', 'opts'), tree = el('div', 'tree'), out = el('p', 'out'); out.setAttribute('aria-live', 'polite')
      const paint = () => {
        const seen = new Set($$('[data-f]', tree).map((n) => n.dataset.f)), rows = A.filter((x, i) => on.has(i) && x[1])
        const src = tree.firstChild || el('div', 'src', '<code>AGENTS.md</code><span>every shared rule lives here</span>')
        tree.replaceChildren(src, ...rows.map(([, f, d]) => { const r = el('div', '', `<code>${f}</code><span>${d}</span>`); r.dataset.f = f; if (seen.has(f)) r.style.animation = 'none'; return r }))
        out.textContent = !on.size ? 'Pick at least one agent.' : `${on.size} ${on.size === 1 ? 'agent' : 'agents'}, one file to edit.` + (on.has(1) ? ' Codex reads AGENTS.md by itself.' : '')
      }
      A.forEach(([n], i) => { const b = el('button', '', n); b.type = 'button'; b.setAttribute('aria-pressed', on.has(i)); b.addEventListener('click', () => { on.has(i) ? on.delete(i) : on.add(i); b.setAttribute('aria-pressed', on.has(i)); paint() }); box.append(b) })
      paint(); st.append(box, tree, out)
    },

    crash(st) {
      // The same order of steps as the engine: log first, then memory, then sorted tables, then merging.
      const K = ['Pokhara', 'Ilam', 'Bandipur', 'Jumla', 'Namche', 'Lumbini', 'Dharan', 'Palpa', 'Gorkha', 'Mustang', 'Patan', 'Butwal', 'Dolpa', 'Kirtipur', 'Manang', 'Janakpur', 'Chitwan', 'Bardiya', 'Tansen', 'Rara']
      let next = 0, log = [], mem = [], tables = [], safe = 0, busy = false
      const box = el('div', 'engine', '<div class="lg"><h4>Log, on disk</h4><ol></ol></div><div class="mm"><h4>Memory, sorted</h4><ol></ol></div><div class="tb"><h4>Sorted tables, on disk</h4><div></div></div>'), [ll, ml] = $$('ol', box), tl = box.querySelector('.tb>div'), out = el('p', 'out'); out.setAttribute('aria-live', 'polite')
      const chip = (t, cls = '') => el('li', cls, t)
      const paint = (fresh) => { ll.replaceChildren(...log.map((k) => chip(k, k === fresh ? 'in' : ''))); ml.replaceChildren(...[...mem].sort().map((k) => chip(k, k === fresh || fresh === true ? 'in' : ''))); tl.replaceChildren(...tables.map((t) => el('p', t.fresh ? 'in' : '', t.k.join(', ')))); tables.forEach((t) => { t.fresh = false }) }
      const write = () => {
        const k = K[next % K.length] + (next >= K.length ? ' ' + (Math.floor(next / K.length) + 1) : ''); next++; log.push(k); mem.push(k); safe++
        let say = `<b>Confirmed.</b> ${k} is in the log, so it is safe. ${safe} confirmed so far.`
        if (mem.length === 5) { tables.unshift({ k: [...mem].sort(), fresh: true }); mem = []; log = []; say = '<b>Memory was full.</b> It became a sorted table on disk, and the log could start again.' }
        if (tables.length === 4) { tables = [{ k: tables.flatMap((t) => t.k).sort(), fresh: true }]; say = '<b>Merged.</b> Four tables became one, so reading stays fast.' }
        paint(k); out.innerHTML = say
      }
      const cut = (half) => {
        if (busy) return; busy = true
        if (half) { ll.append(chip(K[next % K.length].slice(0, 3), 'torn')) }
        setTimeout(() => {
          mem = []; ml.replaceChildren(); box.classList.add('dark'); out.innerHTML = `<b>Power gone.</b> Everything in memory is lost.`
          setTimeout(() => {
            box.classList.remove('dark'); mem = [...log]; paint(true); busy = false
            out.innerHTML = `<b>Back. ${safe} of ${safe} there.</b> It read ${log.length} ${log.length === 1 ? 'write' : 'writes'} from the log and rebuilt its memory.` + (half ? ' The half-written one failed its checksum and was dropped. It was never confirmed.' : '')
          }, calm ? 300 : 1300)
        }, half ? 650 : 0)
      }
      const b = el('div', 'opts'); [['Write a key', () => busy || write()], ['Cut the power', () => cut(false)], ['Cut it halfway through a write', () => cut(true)]].forEach(([t, f], i) => { const x = el('button', i ? '' : 'go2', t); x.type = 'button'; x.addEventListener('click', f); b.append(x) })
      for (let i = 0; i < 8; i++) write(); tables.forEach((t) => { t.fresh = false }); paint(); out.innerHTML = 'Eight keys are saved. Three of them are only in the log and in memory. Cut the power and see what happens.'
      st.append(b, box, out)
    },

    walk(st) {
      // A small HNSW: points get random levels, link to their nearest neighbours, and a search goes down level by level.
      let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, N = 420, M = 5
      const P = []; while (P.length < N) { const p = [rnd(), rnd()]; if (P.every((q) => Math.hypot((p[0] - q[0]) * 1.8, p[1] - q[1]) > .038)) P.push(p) }
      const d = (a, b) => Math.hypot((a[0] - b[0]) * 1.8, a[1] - b[1]), level = P.map(() => Math.min(2, Math.floor(-Math.log(rnd() + 1e-9) / Math.log(M)))), G = [0, 1, 2].map(() => new Map()); level[0] = 2
      P.forEach((p, i) => { for (let l = 0; l <= level[i]; l++) { const g = G[l], best = [...g.keys()].sort((a, b) => d(P[a], p) - d(P[b], p)).slice(0, l ? 3 : M); g.set(i, new Set(best)); best.forEach((j) => g.get(j).add(i)) } })
      const search = (q, ef) => {
        const seen = new Map(), look = (i) => { if (!seen.has(i)) seen.set(i, d(P[i], q)); return seen.get(i) }; let at = 0; look(0); const path = [0]
        for (let l = 2; l > 0; l--) for (;;) { let b = at; G[l].get(at).forEach((j) => { if (look(j) < look(b)) b = j }); if (b === at) break; at = b; path.push(at) }
        let best = [at]; const todo = [at], been = new Set([at])
        while (todo.length) { todo.sort((a, b) => look(a) - look(b)); const c = todo.shift(); if (best.length >= ef && look(c) > look(best.at(-1))) break; if (look(c) < look(path.at(-1))) path.push(c); G[0].get(c).forEach((j) => { if (been.has(j)) return; been.add(j); if (best.length < ef || look(j) < look(best.at(-1))) { best.push(j); todo.push(j); best.sort((a, b) => look(a) - look(b)); best = best.slice(0, ef) } }) }
        if (path.at(-1) !== best[0]) path.push(best[0]); const truth = P.reduce((a, p, i) => d(p, q) < d(P[a], q) ? i : a, 0)
        return { path, seen: [...seen.keys()], hit: best[0] === truth, truth }
      }
      let ef = 1, q = [.86, .3], r, t0 = 0, raf = 0
      const cv = el('canvas', 'graph'), c = cv.getContext('2d'), out = el('p', 'out'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', `A map of ${N} connected points. Press to search for the point closest to your pointer.`); out.setAttribute('aria-live', 'polite')
      const draw = (t) => {
        raf = 0; const w = cv.clientWidth, h = cv.clientHeight, k = Math.min(devicePixelRatio || 1, 2); if (!w) return
        if (cv.width !== Math.round(w * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k) } c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h)
        const S = getComputedStyle(st), ink = S.color, z = Math.max(.62, Math.min(1, w / 760)), X = (i) => 14 + P[i][0] * (w - 28), Y = (i) => 14 + P[i][1] * (h - 28), p = calm ? 1 : Math.min(1, Math.max(0, t - t0) / 1500)
        c.strokeStyle = c.fillStyle = ink; c.globalAlpha = .17; c.lineWidth = 1; c.beginPath(); G[0].forEach((s, i) => s.forEach((j) => { if (j > i) { c.moveTo(X(i), Y(i)); c.lineTo(X(j), Y(j)) } })); c.stroke()
        const seen = new Set(r.seen.slice(0, Math.ceil(r.seen.length * p)))
        P.forEach((_, i) => { c.globalAlpha = seen.has(i) ? 1 : .34; c.beginPath(); c.arc(X(i), Y(i), z * (seen.has(i) ? 4.6 : 3), 0, 7); c.fill() })
        const n = (r.path.length - 1) * p, f = Math.floor(n); c.globalAlpha = 1; c.lineWidth = 4 * z; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(X(r.path[0]), Y(r.path[0])); for (let i = 1; i <= f; i++) c.lineTo(X(r.path[i]), Y(r.path[i]))
        let hx = X(r.path[f]), hy = Y(r.path[f]); if (f < r.path.length - 1) { const a = n - f; hx += (X(r.path[f + 1]) - hx) * a; hy += (Y(r.path[f + 1]) - hy) * a; c.lineTo(hx, hy) } c.stroke()
        c.beginPath(); c.arc(hx, hy, 9 * z, 0, 7); c.fill(); const qx = 14 + q[0] * (w - 28), qy = 14 + q[1] * (h - 28); c.lineWidth = 3; c.beginPath(); c.moveTo(qx - 9, qy); c.lineTo(qx + 9, qy); c.moveTo(qx, qy - 9); c.lineTo(qx, qy + 9); c.stroke()
        if (p === 1) { c.beginPath(); c.arc(X(r.path.at(-1)), Y(r.path.at(-1)), 17 * z, 0, 7); c.stroke() } else raf = requestAnimationFrame(draw)
      }
      const go = () => { r = search(q, ef); t0 = performance.now(); if (!raf) raf = requestAnimationFrame(draw); out.innerHTML = `<b>${r.seen.length} of ${N} compared.</b> ${r.hit ? 'It found the closest point.' : 'It stopped at a near miss. Look harder and try again.'}` }
      cv.addEventListener('click', (e) => { const b = cv.getBoundingClientRect(); q = [Math.min(1, Math.max(0, (e.clientX - b.left - 14) / (b.width - 28))), Math.min(1, Math.max(0, (e.clientY - b.top - 14) / (b.height - 28)))]; go() })
      const dice = el('button', '', 'Search somewhere else'); dice.type = 'button'; dice.addEventListener('click', () => { q = [Math.random(), Math.random()]; go() })
      const o = options('How hard to look', ['Quick', 'Normal', 'Thorough'], (i) => { ef = [1, 6, 24][i]; go() }); o.append(dice); st.append(o, cv, out); r = search(q, ef); go(); new ResizeObserver(() => { if (!raf) raf = requestAnimationFrame(draw) }).observe(cv)
    },

    route(st) {
      const names = ['Small', 'Big', 'Paid'], state = [2, 0, 0], S = ['Works', 'Too busy', 'Down'], why = ['', 'is busy and asks for a break', 'does not answer']; let last = null, asked = new Set(), run = 0
      const box = el('div', 'gate', `<div class="stops"><div class="stop q"><b>Question</b></div><div class="stop c"><b>Cache</b><small>asked before?</small></div><div class="stop r"><b>Router</b><small>easy or hard?</small></div></div><div class="models"></div><i class="pkt"></i>`), ms = box.querySelector('.models'), pk = box.querySelector('.pkt'), out = el('p', 'out'); out.setAttribute('aria-live', 'polite')
      const M = names.map((n, i) => { const m = el('div', 'model', `<b>${n} model</b>`), b = el('button', '', S[state[i]]); b.type = 'button'; const set = () => { b.textContent = S[state[i]]; b.setAttribute('aria-label', `${n} model: ${S[state[i]]}. Press to change.`); m.classList.toggle('bad', !!state[i]) }; b.addEventListener('click', () => { state[i] = (state[i] + 1) % 3; set() }); set(); m.append(b); ms.append(m); return m })
      const wait = (t) => new Promise((ok) => setTimeout(ok, calm ? 60 : t)), stop = (k) => box.querySelector('.' + k)
      const to = async (e, back) => { const a = box.getBoundingClientRect(), b = e.getBoundingClientRect(), x = b.left - a.left + (e.classList.contains('model') ? 0 : b.width / 2), y = b.top - a.top + b.height / 2; pk.style.transform = `translate(${x}px,${y}px)`; await wait(back ? 340 : 430); e.classList.add('lit'); setTimeout(() => e.classList.remove('lit'), 420) }
      const send = async (kind) => {
        const me = ++run, ok = () => me === run; if (kind) last = kind; const key = last; $$('.win', box).forEach((n) => n.classList.remove('win')); pk.classList.add('on'); out.textContent = 'On its way.'
        await to(stop('q')); if (!ok()) return; await to(stop('c')); if (!ok()) return
        if (asked.has(key)) { await to(stop('q'), 1); if (ok()) { pk.classList.remove('on'); out.innerHTML = '<b>From the cache.</b> The very same question was answered before, so no model was asked.' } return }
        await to(stop('r')); if (!ok()) return; const order = key === 'easy' ? [0, 1, 2] : [1, 2, 0], bad = []
        for (const i of order) {
          await to(M[i]); if (!ok()) return
          if (!state[i]) { M[i].classList.add('win'); asked.add(key); await wait(260); await to(stop('q'), 1); if (!ok()) return; pk.classList.remove('on'); out.innerHTML = `<b>Answered by the ${names[i].toLowerCase()} model.</b> ${bad.length ? bad.map((j) => `The ${names[j].toLowerCase()} one ${why[state[j]]}`).join(', and t').replace(/, and tThe/g, ', and the') + ', so it was skipped before the reader saw a word.' : key === 'easy' ? 'An easy question, so the cheap one was enough.' : 'A hard question goes to a strong model first.'}`; return }
          bad.push(i); M[i].classList.add('shake'); setTimeout(() => M[i].classList.remove('shake'), 420); await wait(200); await to(stop('r'), 1); if (!ok()) return
        }
        pk.classList.remove('on'); out.innerHTML = '<b>No model left.</b> The gateway waits for one to come back, and after its time limit it says so with a clear error.'
      }
      const b = el('div', 'opts', '<span>Send</span>'); [['An easy question', () => send('easy')], ['A hard question', () => send('hard')], ['The last one again', () => send(last || 'easy')], ['Empty the cache', () => { asked.clear(); out.textContent = 'The cache is empty.' }]].forEach(([t, f], i) => { const x = el('button', i ? '' : 'go2', t); x.type = 'button'; x.addEventListener('click', f); b.append(x) })
      out.textContent = 'The small model is down. Send an easy question and see who answers. Press a model to change its state.'; st.append(b, box, out)
    },

    walls(st) {
      // Every wall guards its own way out, so the code leaves through the side you take away.
      const W = [['Network', 'the network', 'A server on the real machine was reached.'], ['Other programs', 'programs', 'Other running programs were visible.'], ['Own root folder', 'your files', '11 places outside were visible or readable.'], ['Old root removed', 'a secret', 'The secret file was read with <code>../..</code>'], ['Read-only system', 'the system', 'Files were created in <code>/dev</code>, <code>/etc</code> and <code>/</code>'], ['Allowed requests', 'the kernel', 'Dangerous requests reached the kernel.'], ['No powers', 'powers', 'Powers were left that a program could use.'], ['Hard limits', 'all memory', 'Each bomb went past its limit.']]
      const at = (r, d) => [200 + r * Math.sin(d * Math.PI / 180), 200 - r * Math.cos(d * Math.PI / 180)], px = ([x, y], more = '') => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)${more}`
      const box = el('div', 'jail', `<div class="opts"></div><svg viewBox="-70 -14 540 428" aria-hidden="true">${W.map(([, l], i) => { const a = at(158, i * 45 - 20.5), b = at(158, i * 45 + 20.5), t = at(198, i * 45), s = Math.sin(i * Math.PI / 4); return `<path class="wl" d="M${a.map((v) => v.toFixed(1)).join(' ')}L${b.map((v) => v.toFixed(1)).join(' ')}"/><text x="${(t[0] + s * -14).toFixed(1)}" y="${t[1].toFixed(1)}" text-anchor="${Math.abs(s) < .1 ? 'middle' : s > 0 ? 'start' : 'end'}">${l}</text>` }).join('')}<g class="bg"><rect x="-24" y="-24" width="48" height="48" rx="11"/><circle cx="-8" cy="-4" r="5"/><circle cx="8" cy="-4" r="5"/></g></svg><div class="verdict" aria-live="polite"></div>`), [o, sv, v] = box.children, walls = $$('.wl', sv), names = $$('text', sv), bug = sv.querySelector('.bg'); let gone = -1, anim
      const roam = () => { anim?.cancel(); bug.style.transform = px([200, 200]); if (!calm) anim = bug.animate([[0, 0], [104, 45], [104, 200], [104, 320], [104, 110], [104, 250], [0, 0]].map(([r, d]) => ({ transform: px(at(r, d)) })), { duration: 5200, iterations: Infinity, easing: 'linear' }) }
      const bs = W.map(([t], i) => { const b = el('button', '', t); b.type = 'button'; b.addEventListener('click', () => set(gone === i ? -1 : i)); b.addEventListener('pointerenter', () => walls[i].classList.add('hot')); b.addEventListener('pointerleave', () => walls[i].classList.remove('hot')); o.append(b); return b })
      const set = (i) => {
        gone = i; bs.forEach((b, k) => b.setAttribute('aria-pressed', k !== i)); walls.forEach((r, k) => r.classList.toggle('off', k === i)); names.forEach((n, k) => n.classList.toggle('got', k === i)); v.classList.remove('in'); v.offsetWidth; v.classList.add('in')
        if (i < 0) { roam(); v.innerHTML = '<b>Held</b><p>All walls are up. Nothing gets out.</p>'; return }
        anim?.cancel(); const end = px(at(142, i * 45), ` rotate(${i % 2 ? 24 : -18}deg)`); bug.style.transform = end; if (!calm) anim = bug.animate([{ transform: px([200, 200]) }, { transform: px(at(60, i * 45 + 180)), offset: .35, easing: 'cubic-bezier(.6,0,.2,1)' }, { transform: end }], { duration: 850 })
        v.innerHTML = `<b>Out</b><p>${W[i][2]} Press the wall again to put it back.</p>`
      }
      st.append(box); set(-1)
    },

    luck(st) {
      // Two versions take 25 tasks, 5 times each. The true gain is known here, so you can see how often luck fools you.
      const N = 25, R = 5, box = el('div', 'luck', '<div class="exams"><div><h4>Old version<b></b></h4><p></p></div><div><h4>New version<b></b></h4><p></p></div></div><div class="range" aria-hidden="true"><i class="zero"></i><i class="bar2"></i><i class="pin"></i><span>worse</span><span>no change</span><span>better</span></div>'), out = el('p', 'out'), [pa, pb] = $$('.exams p', box), [na, nb] = $$('.exams b', box); out.setAttribute('aria-live', 'polite')
      ;[pa, pb].forEach((p) => { for (let i = 0; i < N; i++) p.append(el('i')) })
      let gain = 0, seen = 0, fooled = 0
      const go = () => {
        const hard = Array.from({ length: N }, () => Math.random() ** 1.6), run = (p) => { let k = 0; for (let i = 0; i < R; i++) k += Math.random() < p; return k / R }
        const a = hard.map((p) => run(p * .7)), b = hard.map((p) => run(Math.min(1, p * .7 + gain))), mean = (l) => l.reduce((x, y) => x + y, 0) / l.length, d = mean(b) - mean(a)
        const again = Array.from({ length: 1500 }, () => { let t = 0; for (let i = 0; i < N; i++) { const k = Math.floor(Math.random() * N); t += run(b[k]) - run(a[k]) } return t / N }).sort((x, y) => x - y), lo = again[37], hi = again[1462], sure = lo > 0 || hi < 0
        ;[[pa, a, na], [pb, b, nb]].forEach(([p, l, n]) => { [...p.children].forEach((c, i) => c.style.setProperty('--p', l[i])); n.textContent = Math.round(mean(l) * N * R) + ' of ' + N * R })
        const at = (v) => 50 + v * 90, r = box.querySelector('.range'); r.style.setProperty('--a', at(lo) + '%'); r.style.setProperty('--b', at(hi) + '%'); r.style.setProperty('--d', at(d) + '%')
        seen++; if (!gain && Math.abs(d) >= .03) fooled++; const pts = (v) => (v > 0 ? '+' : v < 0 ? '-' : '') + Math.abs(Math.round(v * 100))
        out.innerHTML = `<b>${sure ? (lo > 0 ? 'Better.' : 'Worse.') : 'No clear difference.'}</b> ${pts(d)} points, and the true change is probably between ${pts(lo)} and ${pts(hi)}. ` + (gain ? `The new version really is better. ${sure ? 'This time the test could see it.' : 'But 25 tasks were too few to be sure.'}` : `Both versions are the same. In ${fooled} of ${seen} tries, luck alone moved the score by 3 points or more.`)
      }
      const o = options('The new version is really', ['the same', 'a little better', 'much better'], (i) => { gain = [0, .1, .3][i]; seen = fooled = 0; go() }), b = el('button', '', 'Test again'); b.type = 'button'; b.addEventListener('click', go); o.append(b); st.append(o, box, out); go()
    },

    story(st) {
      // The real model, in 8 bits, running on the visitor's own device. Nothing they type leaves the page.
      const box = el('div', 'story', '<label for="sty">Start a story</label><input id="sty" type="text" maxlength="160" value="Once upon a time, a little fox found a red kite"><div class="page2" aria-live="polite"><p></p></div><div class="guess" aria-hidden="true"></div>'), inp = box.querySelector('input'), page = box.querySelector('.page2 p'), gs = box.querySelector('.guess'), out = el('p', 'out', 'The model is a 5 MB download. It starts when you press the button.')
      let heat = .7, M, run = 0
      const load = async () => {
        if (M) return M; const m = await (await fetch('/site/model/stories.json')).json(), r = (await fetch('/site/model/stories.bin')).body.getReader(), all = new Uint8Array(m.bytes); let got = 0
        for (;;) { const { done, value } = await r.read(); if (done) break; all.set(value, got); got += value.length; out.textContent = `Fetching the model, ${Math.round(got / m.bytes * 100)}%.` }
        const W = {}; for (const [n, t] of Object.entries(m.index)) { if (t.scale === undefined) { W[n] = new Float32Array(all.buffer, t.at * 4, t.shape[0]); continue } const [h, w] = t.shape, q = new Int8Array(all.buffer, t.at, h * w), s = new Float32Array(all.buffer, t.scale * 4, h), f = new Float32Array(h * w); for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) f[i * w + j] = q[i * w + j] * s[i]; W[n] = f }
        const vocab = Array.from({ length: 256 }, (_, i) => [i]), rank = new Map(); m.merges.forEach(([a, b], i) => { rank.set(a * 65536 + b, i); vocab.push([...vocab[a], ...vocab[b]]) })
        return M = { ...m.config, W, vocab, rank }
      }
      const encode = (t) => (t.match(/ ?[\p{L}\p{N}_]+| ?[^\p{L}\p{N}_\s]+|\s+/gu) || []).flatMap((c) => { let ids = [...new TextEncoder().encode(c)]; for (;;) { let best = 1e9, at = -1; for (let i = 0; i + 1 < ids.length; i++) { const r = M.rank.get(ids[i] * 65536 + ids[i + 1]); if (r < best) { best = r; at = i } } if (at < 0) return ids; const a = ids[at], b = ids[at + 1], n = []; for (let i = 0; i < ids.length; i++) if (ids[i] === a && ids[i + 1] === b) { n.push(256 + best); i++ } else n.push(ids[i]); ids = n } })
      const start = () => {
        const { W, width: D, heads: H, layers: L, context: C } = M, V = M.vocab.length, S = D / H, K = Array.from({ length: L }, () => new Float32Array(C * D)), U = Array.from({ length: L }, () => new Float32Array(C * D))
        const lin = (n, x, o) => { const w = W[n + '.weight'], b = W[n + '.bias'], d = x.length, y = new Float32Array(o); for (let i = 0; i < o; i++) { let s = b[i], k = i * d; for (let j = 0; j < d; j++) s += w[k + j] * x[j]; y[i] = s } return y }
        const norm = (n, x) => { let m = 0, v = 0; for (const a of x) m += a; m /= D; for (const a of x) v += (a - m) ** 2; const s = 1 / Math.sqrt(v / D + 1e-5), w = W[n + '.weight'], b = W[n + '.bias']; return x.map((a, i) => (a - m) * s * w[i] + b[i]) }
        return (tok, pos) => {
          let x = new Float32Array(D); for (let i = 0; i < D; i++) x[i] = W['token.weight'][tok * D + i] + W['place.weight'][pos * D + i]
          for (let l = 0; l < L; l++) {
            const p = `blocks.${l}.`, y = lin(p + 'attention.qkv', norm(p + 'norm1', x), 3 * D), mix = new Float32Array(D); K[l].set(y.subarray(D, 2 * D), pos * D); U[l].set(y.subarray(2 * D), pos * D)
            for (let h = 0; h < H; h++) { const e = new Float32Array(pos + 1); let top = -1e9; for (let t = 0; t <= pos; t++) { let s = 0; for (let i = h * S; i < (h + 1) * S; i++) s += y[i] * K[l][t * D + i]; e[t] = s / Math.sqrt(S); if (e[t] > top) top = e[t] } let sum = 0; for (let t = 0; t <= pos; t++) sum += e[t] = Math.exp(e[t] - top); for (let t = 0; t <= pos; t++) { const a = e[t] / sum; for (let i = h * S; i < (h + 1) * S; i++) mix[i] += a * U[l][t * D + i] } }
            const o = lin(p + 'attention.out', mix, D); for (let i = 0; i < D; i++) x[i] += o[i]
            const u = lin(p + 'up', norm(p + 'norm2', x), 4 * D); for (let i = 0; i < u.length; i++) u[i] = .5 * u[i] * (1 + Math.tanh(.7978845608 * (u[i] + .044715 * u[i] ** 3)))
            const w = lin(p + 'down', u, D); for (let i = 0; i < D; i++) x[i] += w[i]
          }
          x = norm('norm', x); const s = new Float32Array(V); for (let t = 0; t < V; t++) { let a = 0; for (let i = 0; i < D; i++) a += W['token.weight'][t * D + i] * x[i]; s[t] = a } return s
        }
      }
      const pickOne = (s) => { let top = -1e9; for (const a of s) if (a > top) top = a; const p = Array.from(s, (a, i) => [Math.exp((a - top) / heat), i]).sort((a, b) => b[0] - a[0]), sum = p.reduce((a, b) => a + b[0], 0); let keep = 0, k = 0; while (k < p.length && keep < .95 * sum) keep += p[k++][0]; let r = Math.random() * keep, i = 0; while (i < k - 1 && (r -= p[i][0]) > 0) i++; return [p[i][1], p.slice(0, 5).map(([v, t]) => [v / sum, t])] }
      const text = (t) => new TextDecoder().decode(new Uint8Array(M.vocab[t])), safe = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;')
      const write = async () => {
        const me = ++run; b.textContent = 'Stop'; try { await load() } catch { out.textContent = 'The model could not be fetched. Please try again.'; b.textContent = 'Write on'; return } if (me !== run) return
        const ids = encode(inp.value.trim() || 'Once upon a time').slice(-120), step = start(), bytes = []; let s; ids.forEach((t, i) => { s = step(t, i) }); const head = safe(inp.value.trim() || 'Once upon a time'); let n = 0; const t0 = performance.now()
        for (let pos = ids.length; pos < M.context && me === run; pos++) {
          const [t, five] = pickOne(s); bytes.push(...M.vocab[t]); const said = new TextDecoder().decode(new Uint8Array(bytes)), end = said.indexOf('<|'); page.innerHTML = head + `<em>${safe(end < 0 ? said : said.slice(0, end)).replace(/\n+/g, '<br>')}</em>`; if (end >= 0) break
          gs.innerHTML = five.map(([p, k]) => `<span style="--p:${p.toFixed(3)}"${k === t ? ' class="won"' : ''}><b>${safe(text(k)).trim() || (text(k).includes('\n') ? 'new line' : 'space')}</b>${Math.round(p * 100)}%</span>`).join(''); n++
          out.innerHTML = `The bars are its five best guesses for the last piece. ${Math.round(n / ((performance.now() - t0) / 1000))} pieces a second, on your own device.`; await new Promise((ok) => setTimeout(ok, calm ? 0 : 28)); if (me === run) s = step(t, pos)
        }
        if (me === run) { run++; b.textContent = 'Write another' }
      }
      const b = el('button', 'go2', 'Write on'); b.type = 'button'; b.addEventListener('click', () => { if (b.textContent === 'Stop') { run++; b.textContent = 'Write another' } else write() }); inp.addEventListener('keydown', (e) => e.key === 'Enter' && write())
      const o = options('Mood', ['Careful', 'Normal', 'Wild'], (i) => { heat = [.35, .7, 1.25][i] }, 1); o.prepend(b); page.textContent = inp.value; inp.addEventListener('input', () => { if (b.textContent !== 'Stop') { page.textContent = inp.value; gs.innerHTML = '' } }); st.append(box, o, out); box.after(o)
    },

    sync(st) {
      const js = (key, t, type) => `{\n  "mcpServers": {\n    "github": {\n${type ? '      "type": "http",\n' : ''}      "${key}": "https://api.githubcopilot.com/mcp/",\n      "headers": {\n        "Authorization": "Bearer <mark>${t}</mark>"\n      }\n    }\n  }\n}`
      const F = [['Claude Code, Copilot', '.mcp.json', js('url', '${GITHUB_TOKEN}', 1), 'The source. Claude Code and Copilot read it directly.'], ['Cursor', '.cursor/mcp.json', js('url', '${env:GITHUB_TOKEN}'), 'Cursor needs env: in front of the name.'], ['Gemini CLI', '.gemini/settings.json', js('httpUrl', '$GITHUB_TOKEN'), 'Gemini calls it httpUrl, and drops the braces.'], ['Codex CLI', '.codex/config.toml', '[mcp_servers.github]\nurl = "https://api.githubcopilot.com/mcp/"\nbearer_token_env_var = "<mark>GITHUB_TOKEN</mark>"', 'Codex uses TOML, with no variable syntax at all.'], ['Devin Desktop', '.devin/mcp_config.json', js('url', '${env:GITHUB_TOKEN}'), 'Devin matches Cursor, in a file of its own.']]
      const box = el('div', 'sync'), pre = el('pre'), p = el('p'); p.setAttribute('aria-live', 'polite'); pre.tabIndex = 0
      const show = (i) => { pre.innerHTML = F[i][2]; p.innerHTML = `<code>${F[i][1]}</code><br>${F[i][3]}`; if (!calm) pre.animate([{ opacity: .2, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' }) }
      box.append(options('', F.map((f) => f[0]), show), pre, p); st.append(box); show(0)
    },
  }
  $$('.try').forEach((t) => demos[t.dataset.demo](t.querySelector('.stage')))

  /* About: light up one project's tools */
  const kit = document.querySelector('.kit')
  if (kit) {
    const bs = $$('.who2 button', kit), say = kit.querySelector('.say2'), first = say.textContent; let held = null
    const show = (b) => {
      kit.classList.toggle('on', !!b); let n = 0
      $$('.shelf span', kit).forEach((s) => { const y = !!b && s.dataset.u.split(' ').includes(b.dataset.p); s.classList.toggle('y', y); n += y })
      if (!b) { kit.style.removeProperty('--g2'); kit.style.removeProperty('--t2'); say.textContent = first; return }
      const c = getComputedStyle(b); kit.style.setProperty('--g2', c.getPropertyValue('--g')); kit.style.setProperty('--t2', c.getPropertyValue('--t'))
      say.innerHTML = `${b.textContent} uses ${n} of these. <a href="/work/${b.dataset.p}">Read the case study</a>`
    }
    bs.forEach((b) => {
      b.addEventListener('click', () => { held = held === b ? null : b; press(bs, held); show(held) })
      b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && show(b)); b.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && show(held))
    })
  }
})()
