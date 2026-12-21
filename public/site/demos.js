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
