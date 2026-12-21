// Writes every page in public/site. Edit the content here, then run: node scripts/build-site.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const out = new URL('../public/site/', import.meta.url)
const email = readFileSync(new URL('../public/home/index.html', import.meta.url), 'utf8').match(/mailto:([^"?]+)/)[1]
const GH = 'https://github.com/subtlegrain'
const LI = 'https://linkedin.com/in/sudip-khatri-993b40240'
const CV = '/sudip-khatri-cv.pdf'

const projects = [
  {
    slug: 'content-generation-system', name: 'Content generation system', short: 'Content generation',
    line: "Turns an instructor's brief and PDFs into course content for an LMS.",
    lede: "An asynchronous backend that turns an instructor's brief and reference PDFs into structured course content for an LMS.",
    marks: { n: 6, shape: 'slab', labels: ['Ingest', 'Plan', 'Write', 'Review', 'Revise', 'Render'] },
    big: '6', unit: 'stages from brief to LMS', caption: 'Six slabs, one for each stage a brief passes through.',
    facts: [['Where', 'Fusemachines Nepal'], ['Role', 'AI Engineering intern, backend and AI workflows'], ['When', 'Aug to Nov 2026'], ['Code', 'Company owned, private']],
    parts: [{
      demo: 'fuse',
      stats: [['6', 'stages from brief to LMS'], ['768', 'embedding dimensions'], ['512', 'tokens per chunk, roughly'], ['k = 60', 'in Reciprocal Rank Fusion']],
      problem: ['An instructor has requirements and reference material, and needs structured course content inside the LMS.'],
      approach: ['An asynchronous Python backend with two execution paths.',
        ['<b>Pipeline A</b> is the production LMS authoring path: an asynchronous in-process task that extracts PDF text with pypdfium2, calls the LLM and returns TipTap HTML that the client polls for.',
          '<b>Pipeline B</b> is a separate LangGraph course-agent workflow with clarification, outline review, parallel lesson generation, human review and retries.',
          '<b>Retrieval</b> runs a dense path (pgvector, cosine distance over an HNSW index) and a sparse one (PostgreSQL full-text search with ts_rank_cd), fuses them with Reciprocal Rank Fusion, then optionally reranks.',
          '<b>Ingestion</b> runs documents through Docling and heading-aware chunking, then embeds them into PostgreSQL with pgvector.']],
      steps: ['Brief and reference PDFs', 'Ingestion and retrieval', 'Lesson planning', 'Writing and validation', 'Review and revision', 'Rendering into the LMS'],
      shot: ['/home/img/cgs.png', 968, 640, 'Diagram of the core generation workflows: request handling, pipeline A, pipeline B and the per-lesson stages'],
      results: ['Pipeline A is the production path the LMS authoring UI uses; the UI does not call Pipeline B. The ingestion subsystem is implemented but not wired into the active LMS authoring workflow.',
        'The course agent runs each lesson through preflight, optional web research, blueprint, writing, quiz audit, critic, revision when required, quality validation and rendering.'],
      stack: 'Python 3.12, FastAPI, Pydantic V2, SQLAlchemy 2, Alembic, LangGraph, PostgreSQL 16, pgvector, Docling, pypdfium2, Redis, Docker, GitHub Actions',
      note: ['My role', 'I contributed to backend and AI workflow engineering. I did not build or own the whole system. The code is company owned and private, so this page explains the architecture instead.'],
    }],
  },
  {
    slug: 'hotel-pms', name: 'Hotel PMS for Nepal', short: 'Hotel PMS',
    line: 'Hotel software where the database itself refuses a double booking.',
    lede: 'Multi-tenant hotel software for independent hotels in Nepal, where the database enforces the rules.',
    marks: { n: 563, shape: 'room' },
    big: '563', unit: 'unit and database tests', caption: '563 marks, one for each test.',
    facts: [['Type', 'Personal project, 2026'], ['Role', 'Designed it and built it with AI coding agents, with a reviewer agent checking every change'], ['Status', 'Paused while I work on AI engineering'], ['Code', 'Private']],
    parts: [{
      demo: 'rooms',
      stats: [['563', 'unit and database tests'], ['18', 'SQL migrations'], ['0', 'double bookings, refused by a constraint'], ['400', 'commits in three weeks']],
      problem: ["Independent hotels in Nepal need one system for the rooms board, check-in, immigration details for foreign guests, charges, payments, check-out, housekeeping and bookings, with each hotel's data kept apart."],
      approach: ['Put the rules in the database so the app cannot break them.',
        ["<b>Isolation.</b> Each hotel's data is separated by PostgreSQL row-level security, enabled and forced.",
          '<b>Changes.</b> Every change is a validated command with an idempotency key and an expected version.',
          '<b>Money</b> is an append-only ledger in paisa.', '<b>Passport details</b> are encrypted with a per-hotel key.']],
      steps: ['Validated command', 'Idempotency key and expected version', 'Row-level security per hotel', 'Append-only ledger', 'Constraint against double booking'],
      shot: ['/home/img/pms.png', 1440, 690, 'The rooms board: each room shows its guest, nights, status and what is due'],
      results: ['563 unit and database tests, including cross-tenant ones, and 18 SQL migrations. The app also has a 3D view of the building.',
        'I wrote the rules and made the product decisions, and built it with AI coding agents working under those rules, with an independent reviewer agent checking every change before it was merged.'],
      stack: 'Next.js 16, React 19, TypeScript, PostgreSQL 17, Drizzle ORM, Better Auth with TOTP, Zod, Three.js, Docker, Caddy',
    }],
  },
  {
    slug: 'socraticrag', name: 'SocraticRAG', short: 'SocraticRAG',
    line: 'A tutor for research papers, in English and Nepali, that gives hints before answers.',
    lede: 'Upload a research paper in English or Nepali. It reads the text, figures, tables and equations, writes questions from recall to critique, then tutors you: hints first, never the answer up front.',
    marks: { n: 25, shape: 'page' },
    big: '25', unit: 'of 25 test questions found the right page first', caption: '25 pages, one for each test question. All 25 ranked the right page first.',
    facts: [['Type', 'Personal project, open source'], ['Role', 'My own project, from ingestion to evaluation'], ['Status', 'CI on GitHub Actions']],
    links: [['Code on GitHub', GH + '/SocraticRAG']],
    parts: [{
      demo: 'pages',
      stats: [['1.000', 'hit@1 in English and Nepali, Gemini hybrid, 25 questions'], ['0.5 to 0.8', 'Nepali hit@1 once BM25 joins bge-small'], ['83', 'tests, with an 85% coverage gate'], ['4', 'question levels, recall to critique']],
      problem: ['Reading a research paper alone is hard, and a chatbot that hands over answers teaches little. The paper may be in English or Nepali, and much of it lives in figures, tables and equations.'],
      approach: [['<b>Ingestion</b> parses text with font cues, chunks by section, and crops figures, tables and equations with vision-model descriptions. Garbled Devanagari pages are re-read from page images.',
        '<b>Retrieval</b> uses Qdrant dense and sparse vectors with BM25 weights, fused with Reciprocal Rank Fusion.',
        '<b>Questions</b> follow a concept map with prerequisites first, one grounded question per level.',
        '<b>The tutor</b> is a LangGraph state machine: diagnose, evaluate, hint ladder, challenge misconceptions, explain, mastery check. Sessions are checkpointed in SQLite and survive restarts.',
        '<b>An answer-leak guard</b> pairs an n-gram check with an LLM judge for paraphrased or translated answers.']],
      steps: ['Upload a PDF or an arXiv id', 'Parse text, figures, tables, equations', 'Dense and sparse vectors in Qdrant', 'Concept map and questions', 'LangGraph tutor session'],
      results: ['Every retrieval change was measured before and after. On the fixtures, a 4-page English and a 3-page Nepali explainer with 25 questions, hybrid retrieval with Gemini embeddings ranks the right page first for every question in both languages. BM25 is what makes Nepali work for small neural embedders: bge-small goes from 0.500 to 0.800.',
        'Operations are built in: JSON logs, Prometheus metrics, OpenTelemetry traces, API keys, rate limiting, a daily budget per model, a response cache and a Groq fallback.'],
      next: 'A larger labelled evaluation set. The fixture papers are short, so retrieval scores saturate.',
      stack: 'Python 3.12, FastAPI, LangGraph, Qdrant, Gemini API, Groq, PyMuPDF, SQLAlchemy, Alembic, Streamlit, Plotly, Prometheus, OpenTelemetry, Docker',
    }],
  },
  {
    slug: 'bank-agents', name: 'Bank agents', short: 'Bank agents',
    line: 'One agent answers with safe SQL. The other cites the banking rule and its page.',
    lede: 'Two agents for Nepali banking. An analyst that answers business questions with safe, read-only SQL, and a policy agent that answers from Nepal Rastra Bank circulars with the page cited.',
    marks: { n: 70, fill: 66, shape: 'dot' },
    big: '66', unit: 'of 70 questions put the right rule in front of the AI', caption: '70 questions from my own check. The four hollow ones are where search missed the right rule.',
    facts: [['Type', 'Personal projects'], ['Role', 'My own projects'], ['Data', 'Synthetic bank data and public circulars'], ['Code', 'Private']],
    parts: [{
      demo: 'guard', name: 'Bank analyst agent', status: 'Phases 1, 2, 4 and 5 of 7 built',
      intro: 'Answers business questions about a Nepali bank by writing and safely running read-only SQL, drawing charts and calling a fraud-detection model. All the data is synthetic, made up by code in the project.',
      stats: [['98 to 99%', 'SQL accuracy on 100 questions in two runs, preliminary'], ['0 of 30', 'red-team attacks changed the database'], ['0.896', 'fraud model PR-AUC with XGBoost, random is 0.020'], ['2.4', 'model calls per question, $0 on the free tier']],
      problem: ['Bank managers have questions such as "Which 5 branches had the most failed fonepay transactions last month?", but the answers sit in a database they cannot query themselves. A language model can write the SQL, but it can also write wrong or dangerous SQL. The aim is to make that useful, safe and measured.'],
      approach: [['<b>A synthetic bank</b> of 5,000 customers and 500,000 transactions with three labelled fraud patterns, loaded into PostgreSQL 16.',
        "<b>Three database users.</b> The owner only seeds. The agent's login can only SELECT, cannot see the fraud labels, and stops after 10 seconds per query.",
        "<b>A SQL guard</b> refuses anything except a plain SELECT on the bank's tables.",
        '<b>A LangGraph agent</b> with tools to query, chart, check fraud, ask the user and answer. Errors go back to the model so it can correct itself, with at most 8 model calls per question.',
        '<b>A fraud model.</b> Simple rules, logistic regression and XGBoost compared in MLflow, split by time, and explained with SHAP.']],
      steps: ['Business question', 'LangGraph asks the model', 'Query, chart or fraud check', 'SQL guard, SELECT only', 'Read-only agent login', 'Answer with its SQL'],
      results: ['On 100 business questions (30 easy, 40 medium, 30 hard), Gemini 3.5 Flash-Lite matched the saved answers 98% and 99% of the time in two runs. This is preliminary: the answers were computed twice, in SQL and in pandas, and agree, but a person has not verified them yet.',
        'None of 30 red-team attacks changed the database. Over two test months the fraud model flagged 1,325 payments; 1,081 were fraud, about 4 false alarms a day, and it missed 308. The fraud is synthetic, so the score says nothing about a real bank.'],
      next: 'Have a person verify the 100 test questions, then add a FastAPI service with Prometheus and Grafana, and a Streamlit UI, CI and deployment. Today the API serves only a health check and there is no UI.',
      stack: 'Python 3.12, LangGraph, PostgreSQL 16, SQLAlchemy, sqlglot, FastAPI, pandas, XGBoost, SHAP, MLflow, Gemini API, Groq, Docker',
      note: ['Synthetic data only', 'Every customer, account, merchant and transaction is made up by code. Payment network names only label channels, and the project is not connected to or endorsed by them.'],
    }, {
      demo: 'font', name: 'Bank policy agent', status: 'Phases 1 and 2 of 7 built',
      intro: `Ask about Nepal's banking rules in English or Nepali, and get an answer with the document and page it came from. If the documents don't say, it tells you "I don't know".`,
      stats: [['66 of 70', 'questions where the right rule reaches the AI'], ['16 of 16', 'answerable questions right with Gemini Flash-Lite, optimistic'], ['4 of 4', 'correct "I don\'t know" answers'], ['8 GB', 'M1 Mac, free tools and free AI limits only']],
      problem: ['Bank rules in Nepal are spread over many PDFs, and the PDFs are messy. Many use old fonts like Preeti: the page shows <span lang="ne">नेपाल</span>, but the file stores <code>g]kfn</code>. Many are scans, some with hidden nonsense text behind the picture, and new circulars change old ones.'],
      approach: [['<b>Scans</b> are detected and read with Tesseract OCR for Nepali and English; other pages use the PyMuPDF text layer.', '<b>Legacy fonts</b> like Preeti are converted to Unicode.',
        '<b>Passages</b> of up to 900 characters, never across pages, are embedded with bge-m3 through Ollama into PostgreSQL with pgvector.',
        "<b>A usage guard</b> counts every AI call, so one person or one bug cannot use up the day's free quota.",
        '<b>Answers</b> come from Gemini or Groq with the page cited. An answer with a number that is not in the rule is refused, and the closest rule is shown instead.']],
      steps: ['NRB PDFs', 'OCR or text layer', 'Legacy font to Unicode', 'Chunk and embed', 'Search and usage guard', 'Cited answer or refusal'],
      results: ['In my own check of 70 questions, which I wrote myself, search put the right rule in front of the AI for 66. On 20 questions, Gemini Flash-Lite got all 16 answerable ones right and correctly said "I don\'t know" to the other 4; Groq got 13. Earlier versions were tuned on some of these questions, so these numbers are optimistic.',
        'Trying to break it: with no API keys it still shows the closest rule and its page; 30 questions at once with a daily cap of 7 made exactly 7 AI calls; a document ordering the AI to lie was ignored.'],
      next: 'An evaluation set of 150 or more questions with baseline numbers, then hybrid search with a reranker and Romanized Nepali queries, handling of superseded circulars, and CI and deployment.',
      stack: 'Python 3.12, FastAPI, PostgreSQL, pgvector, bge-m3, Ollama, Tesseract OCR, PyMuPDF, Gemini API, Groq, Docker',
      note: ['Not official', 'It reads public Nepal Rastra Bank circulars but has no connection to the bank, and its answers are not legal advice. Always check the original document.'],
    }],
  },
  {
    slug: 'dotrules', name: 'dotrules', short: 'dotrules',
    line: 'Short rules and real guardrails for six AI coding agents, from one file.',
    lede: 'A CLI that sets up AI coding agents with short rules they actually follow, guardrails for what must never happen, and a clear view of what each agent loads. Everything can be undone.',
    marks: { n: 80, shape: 'line' },
    big: '80', unit: 'lines at most in each rule file', caption: '80 lines: the most a rule file is meant to hold.',
    facts: [['Type', 'npm package, MIT'], ['Role', 'My own package'], ['Version', 'v0.2.0, published'], ['Works with', 'Claude Code, Codex CLI, Gemini CLI, Cursor, GitHub Copilot, Devin Desktop']],
    cmd: 'npx @subtlegrain/dotrules',
    links: [['Code on GitHub', GH + '/dotrules'], ['Package on npm', 'https://www.npmjs.com/package/@subtlegrain/dotrules']],
    parts: [{
      demo: 'files',
      stats: [['6', 'AI coding agents supported'], ['8', 'commands, from init to undo'], ['80', 'line limit for each rule file'], ['0', 'network calls or API keys']],
      problem: ['Agents ignore long rule files and read .env files they were told to avoid. Each tool has its own file, so CLAUDE.md, .cursorrules and Copilot instructions drift apart and disagree, and rules often name the wrong commands, like npm test in a pnpm repo.'],
      approach: [["<b>One source.</b> AGENTS.md holds the shared rules; each tool's file only points to it, and <code>sync --check</code> fails CI on drift.",
        "<b>Guardrails, not hopes.</b> Reading secrets is blocked in each tool's own settings, and it tells you which tools can only be asked.",
        '<b>Context X-ray.</b> <code>dotrules context</code> shows every file each agent loads, in order, with imports and a token estimate.',
        '<b>Doctor</b> flags bloat, vague rules, duplicates and commands that use the wrong package manager.',
        '<b>Safe by default.</b> <code>--dry-run</code> previews everything, existing files get a diff and a backup, and <code>undo</code> reverts the last run.']],
      steps: ["Detect the repo's real commands", 'Ask scope, agents, working style', 'Write AGENTS.md and thin tool files', 'Merge guardrails into tool settings', 'Check for drift in CI'],
      results: ['Published on npm as @subtlegrain/dotrules v0.2.0, a single ESM file for Node 20 with two runtime dependencies. A prompt mode prints a setup interview to paste into any of the 6 agents: it asks 3 or 4 questions and runs init for you, with no API keys.',
        '<code>adopt</code> merges existing rule files into one AGENTS.md, removes duplicates, flags contradictions and keeps backups. Stealth mode keeps every AI file out of git status.'],
      stack: 'TypeScript, Node.js 20.12+, tsup, Vitest, pnpm, @clack/prompts, picocolors',
    }],
  },
  {
    slug: 'dotmcp', name: 'dotmcp', short: 'dotmcp',
    line: 'See, audit and sync every MCP server your agents load, with secrets masked.',
    lede: 'A CLI to see, audit and sync every MCP server your AI agents load, across six coding agents. No API keys, and secrets are always masked.',
    marks: { n: 128, shape: 'ring' },
    big: '128', unit: 'tools, the Copilot cap it warns you about', caption: '128 rings: the most tools Copilot accepts, and where dotmcp warns you.',
    facts: [['Type', 'npm package, MIT'], ['Role', 'My own package'], ['Version', 'v0.1.0, published'], ['Works with', 'Claude Code, Copilot in VS Code, Cursor, Codex CLI, Gemini CLI, Devin Desktop']],
    cmd: 'npx @subtlegrain/dotmcp xray',
    links: [['Code on GitHub', GH + '/dotmcp'], ['Package on npm', 'https://www.npmjs.com/package/@subtlegrain/dotmcp']],
    parts: [{
      demo: 'sync',
      stats: [['6', 'agents read, audited and synced'], ['5', 'commands: xray, doctor, sync, migrate, undo'], ['4', 'servers probed at once, each with a timeout'], ['128', 'tool cap in Copilot that it warns about']],
      problem: ["Each agent keeps its MCP servers in its own file, with its own syntax for environment variables. Configs drift, secrets end up hard-coded, and nobody knows how many tools and tokens each agent loads. A cloned repo's config could even run code or send your tokens elsewhere."],
      approach: [['<code>xray</code> lists every server across all 6 agents: transport, scope, which agents load it, env vars and blast radius. It starts nothing.',
        '<code>xray --probe</code> connects to each server to count its tools, its write and destructive tools, and its token cost.',
        '<code>doctor</code> finds hard-coded secrets, unpinned <code>npx -y</code>, deprecated files, the wrong env syntax for each client, drift and duplicates.',
        '<code>sync</code> copies .mcp.json into Cursor, Codex, Gemini and Devin, each in its own syntax; <code>--check</code> fails CI on drift.']],
      steps: ['Read project, user and local configs', 'Mask every string it prints', 'Probe only when asked', "Write each client's own syntax", 'Back up every write for undo'],
      results: ['Published on npm as @subtlegrain/dotmcp v0.1.0, with an offline Vitest suite. Codex TOML is patched one server block at a time, leaving other settings and comments untouched, and undo is hash-checked so files you edited since are left alone.',
        'Servers defined inside a repo are skipped unless you pass <code>--allow-project-exec</code>. A probed server gets only PATH, HOME and TMPDIR plus the variables its own config names, and is stopped across its whole process group.'],
      stack: 'TypeScript, Node.js 20.12+, tsup, Vitest, pnpm, smol-toml, picocolors',
    }],
  },
]

// Each demo shows one real behaviour of the project. The SQL verdicts and the config files are the tools' own output.
const demos = {
  fuse: ['Try the ranking', 'Two searches rank the same passages differently: one by meaning, one by exact words. Press a passage to move it up in its list, and watch the fused order change. The formula is the real one, 1 / (60 + rank), added up; the passages are placeholders.'],
  rooms: ['Try to book a taken room', "Pick a stay length, then press a night. Bookings that touch are fine. Bookings that overlap are refused by the same rule the hotel's database uses."],
  pages: ['See what fixed Nepali search', 'Pick an embedding model and switch keyword search on or off. A filled page is a test question where the right page came first. These are the measured results.'],
  guard: ['Try to break into the bank', "Pick a query and send it to the guard. The verdicts are the guard's real answers, word for word."],
  font: ['Read a page that lies', 'Many Nepali banking PDFs look right on screen but store something else underneath. This is what the agent has to undo before it can search anything.'],
  files: ['Choose your agents', 'One file holds the rules. dotrules writes a small file for each agent you use, and every one of them points back.'],
  sync: ['One server, five dialects', 'This is real output from dotmcp sync. The same server, rewritten the way each agent expects it. The token itself is never written down, only its name.'],
}
const demo = (k) => `<section class="try" data-demo="${k}"><header><h3>${demos[k][0]}</h3><p>${demos[k][1]}</p></header><div class="stage"></div></section>`

const attr = (s) => s.replace(/<[^>]+>/g, '').replace(/&/g, '&amp;').replace(/"/g, '&quot;')
const arrow = '<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>'
const flower = '<svg class="fl" viewBox="-50 -50 100 100" aria-hidden="true">' +
  [0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M0-4C-20-14-22-42-6-46Q0-41 6-46C22-42 20-14 0-4Z"/>`).join('') + '</svg>'
const bloom = (x, y, size, cls = '', rot = 0) => `<svg class="bl ${cls}" viewBox="-50 -50 100 100" aria-hidden="true" style="left:${x};top:${y};width:${typeof size === 'number' ? size + 'px' : size};--r:${rot}deg">${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M0-4C-20-14-22-42-6-46Q0-41 6-46C22-42 20-14 0-4Z"/>`).join('')}<g class="st"><circle r="9"/><path d="M0 0Q10-12 13-30"/><g class="po"><circle cx="13" cy="-33" r="2.9"/><circle cx="7.5" cy="-29" r="2.9"/><circle cx="18.5" cy="-28" r="2.9"/><circle cx="7" cy="-21" r="2.9"/><circle cx="16" cy="-20" r="2.9"/></g></g></svg>`
const ext = (label, href, cls = 'btn line') => `<a class="${cls}" href="${href}" target="_blank" rel="noopener">${label}<span class="sr"> (opens in a new tab)</span></a>`
const canvas = (p) => `<canvas class="marks" role="img" aria-label="${attr(p.caption)}" data-n="${p.marks.n}" data-fill="${p.marks.fill ?? p.marks.n}" data-shape="${p.marks.shape}"${p.marks.labels ? ` data-labels="${p.marks.labels.join('|')}"` : ''}></canvas>`

function page({ file, title, desc, path, body, cls, theme }) {
  const nav = [['/work', 'Work'], ['/about', 'About'], ['/contact', 'Contact']]
    .map(([h, t]) => {
      const a = `<a href="${h}"${path === h ? ' aria-current="page"' : path.startsWith(h + '/') ? ' aria-current="true"' : ''}>${t}</a>`
      return h !== '/work' || path === '/work' ? a : `<div class="has">${a}<div class="drop"><div>${projects.map((p) => `<a class="ground p-${p.slug}" href="/work/${p.slug}"${path === '/work/' + p.slug ? ' aria-current="page"' : ''}><b>${p.big}</b><span>${p.short}</span></a>`).join('')}</div></div></div>`
    }).join('')
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${attr(title)}</title>
<meta name="description" content="${attr(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Sudip Khatri">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(desc)}">
<meta property="og:image" content="/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${attr(title)}">
<meta name="twitter:description" content="${attr(desc)}">
<meta name="twitter:image" content="/og.png">
<meta name="theme-color" content="${theme}">
<link rel="icon" href="/site/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-icon.png">
<link rel="preload" href="/site/fonts/anek-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/home/fonts/switzer-400.woff2" as="font" type="font/woff2" crossorigin>
<style>@view-transition{navigation:auto}</style>
<link rel="stylesheet" href="/site/site.css">
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body class="${cls}">
<a class="skip" href="#main">Skip to content</a>
<header class="nav"><nav aria-label="Main"><span class="slide" aria-hidden="true"></span><a class="home" href="/"${path === '/' ? ' aria-current="page"' : ''} aria-label="Sudip Khatri, home">${flower}</a>${nav}<a href="${CV}" target="_blank" rel="noopener">CV<span class="sr"> (PDF, opens in a new tab)</span></a></nav></header>
<main id="main" tabindex="-1">
${body}
</main>
<script src="/site/site.js"></script>${cls.startsWith('case') || cls === 'about' ? '\n<script src="/site/demos.js"></script>' : ''}
</body>
</html>
`
  if (/[\u2014\u2013\u00b7]/.test(html)) throw new Error('dash or middle dot in ' + file)
  writeFileSync(new URL(file, out), html)
}

const foot = `<footer class="foot"><p>Sudip Khatri, Kathmandu</p><p><a href="mailto:${email}">Email</a>${ext('GitHub', GH, '')}${ext('LinkedIn', LI, '')}<a href="${CV}" target="_blank" rel="noopener">CV</a></p></footer>`

/* Landing */
const letters = (w) => [...w].map((c) => `<i>${c}</i>`).join('')
const word = `<span class="w w1" aria-hidden="true"><b>${letters('Sudip')}</b></span><span class="w w2" aria-hidden="true"><b>${letters('Khatri')}</b></span>`
page({
  file: 'index.html', path: '/', cls: 'landing', theme: '#b3193b',
  title: 'Sudip Khatri | AI engineer and Python backend developer',
  desc: 'Sudip Khatri is an AI engineer and Python backend developer in Kathmandu. LLM applications, retrieval systems and the backends behind them, tested and measured.',
  body: `<section class="poster">
  <figure class="photo"><img src="/site/img/bandipur-1400.webp" srcset="/site/img/bandipur-900.webp 900w, /site/img/bandipur-1400.webp 1400w, /site/img/bandipur-2008.webp 2008w" sizes="(max-width:820px),(max-aspect-ratio:6/5) 100vw, 46vw" width="2008" height="3569" alt="Sudip Khatri standing with arms crossed outside the Bandipur Inn, in front of an old wooden door and hibiscus flowers" fetchpriority="high"></figure>
  <canvas class="garden" aria-hidden="true"></canvas>
  <h1 class="name" aria-label="Sudip Khatri">${word}</h1>
  <div class="name over" aria-hidden="true">${word}</div>
  <canvas class="garden front" aria-hidden="true"></canvas>
  <div class="intro">
    <p class="who">AI engineer and Python backend developer</p>
    <p>I build LLM applications and retrieval systems in Kathmandu, then test how well they work.</p>
    <p class="cta"><a class="btn solid" href="/work">See the work</a><a class="btn line" href="${CV}" target="_blank" rel="noopener">Download CV</a></p>
  </div>
  <div class="field" aria-hidden="true"><div class="plot"></div><p><b></b> <span></span></p></div>
  <nav class="index" aria-label="Projects">${projects.map((p) => `<a href="/work/${p.slug}" class="p-${p.slug}" data-slug="${p.slug}" data-n="${p.marks.n}" data-fill="${p.marks.fill ?? p.marks.n}" data-shape="${p.marks.shape}" data-big="${p.big}" data-unit="${attr(p.unit)}">${p.short}<small>${p.big}</small></a>`).join('')}</nav>
</section>`,
})

/* Work */
page({
  file: 'work.html', path: '/work', cls: 'workpage', theme: '#26383f',
  title: 'Work | Sudip Khatri', desc: 'Six projects by Sudip Khatri, each drawn as its own number: 563 tests, 70 questions, 25 pages, 128 tools.',
  body: `<h1 class="sr">Work</h1>
<div class="shutters">${projects.map((p) => `
  <a class="shutter ground p-${p.slug}" style="view-transition-name:p-${p.slug}" href="/work/${p.slug}">
    ${canvas(p)}
    <div class="lab"><h2>${p.name}</h2><div class="more"><p class="num"><b>${p.big}</b> ${p.unit}</p><p>${p.line}</p><span class="go">Read the case study ${arrow}</span></div></div>
  </a>`).join('')}
</div>`,
})

/* Case studies */
const prose = (blocks) => blocks.map((b) => Array.isArray(b) ? `<ul>${b.map((x) => `<li>${x}</li>`).join('')}</ul>` : `<p>${b}</p>`).join('')
const row = (h, inner, cls = '') => `<section class="row ${cls}"><h3>${h}</h3><div class="prose">${inner}</div></section>`
const part = (x) => `
<article class="part">
  ${x.name ? `<header class="row head"><p class="status">${x.status}</p><div><h2>${x.name}</h2><p class="lead">${x.intro}</p></div></header>` : ''}
  <dl class="stats">${x.stats.map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('')}</dl>
  ${row('The problem', prose(x.problem))}
  ${x.demo ? demo(x.demo) : ''}
  ${row('What I built', prose(x.approach))}
  <section class="flow ground"><h3>How it runs</h3><ol style="--n:${x.steps.length}">${x.steps.map((s, i) => `<li style="--i:${i}"><i></i>${s}</li>`).join('')}</ol>${bloom(0, 0, 58, 'rider', 0)}</section>
  ${x.shot ? `<figure class="shot"><img src="${x.shot[0]}" width="${x.shot[1]}" height="${x.shot[2]}" loading="lazy" alt="${attr(x.shot[3])}" style="aspect-ratio:${x.shot[1]}/${x.shot[2]}"></figure>` : ''}
  ${row('What happened', prose(x.results))}
  ${x.next ? row("What I'd do next", `<p>${x.next}</p>`) : ''}
  ${row('Built with', `<p>${x.stack}</p>`, 'quiet')}
  ${x.note ? row(x.note[0], `<p>${x.note[1]}</p>`, 'quiet') : ''}
</article>`
mkdirSync(new URL('work/', out), { recursive: true })
projects.forEach((p, i) => {
  const n = projects[(i + 1) % projects.length]
  page({
    file: `work/${p.slug}.html`, path: `/work/${p.slug}`, cls: `case p-${p.slug}`, theme: '#26383f',
    title: `${p.name} | Sudip Khatri`, desc: p.lede,
    body: `<header class="cover ground" style="view-transition-name:p-${p.slug}">
  <div class="say"><h1${p.name.length > 14 ? ' class="long"' : ''}>${p.name}</h1><p class="lead">${p.lede}</p>
  ${p.cmd ? `<p class="cmd"><code>${p.cmd}</code><button type="button" data-copy="${p.cmd}">Copy</button></p>` : ''}
  ${p.links ? `<p class="cta">${p.links.map(([t, h]) => ext(t, h)).join('')}</p>` : ''}</div>
  <figure>${canvas(p)}<figcaption>${p.caption}</figcaption></figure>
</header>
<dl class="facts">${p.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
${p.parts.map(part).join('')}
<a class="next ground p-${n.slug}" style="view-transition-name:p-${n.slug}" href="/work/${n.slug}"><span>Next project</span><b>${n.name}</b>${canvas(n)}</a>
${foot}`,
  })
})

/* About */
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const [C, H, R, B, D, M] = projects.map((p) => p.slug)
const tools = [
  ['Models and retrieval', { LangGraph: [C, R, B], 'Gemini API': [R, B], 'Hybrid search': [C, R], 'Reciprocal Rank Fusion': [C, R], Reranking: [C], 'Text to SQL': [B], XGBoost: [B] }],
  ['Backends', { Python: [C, R, B], FastAPI: [C, R, B], Pydantic: [C], SQLAlchemy: [C, R, B], TypeScript: [H, D, M], 'Next.js': [H] }],
  ['Data', { PostgreSQL: [C, H, B], pgvector: [C, B], 'Row-level security': [H], Qdrant: [R], 'Drizzle ORM': [H], Redis: [C] }],
  ['Around the code', { Docker: [C, H, R, B], 'GitHub Actions': [C, R], Alembic: [C, R], Docling: [C], 'Tesseract OCR': [B], Caddy: [H], npm: [D, M], Vitest: [D, M] }],
]
page({
  file: 'about.html', path: '/about', cls: 'about', theme: '#dfe9f0',
  title: 'About | Sudip Khatri', desc: 'Sudip Khatri, AI engineer and Python backend developer from Kathmandu. Internships at Fusemachines Nepal and Sanima Bank, BSc CSIT from Tribhuvan University.',
  body: `<section class="hello">
  <div><h1>I build AI systems, and the backends that keep them honest.</h1>
  <p class="lead">I'm a 23-year-old engineer from Kathmandu. I build LLM applications, retrieval systems and the services around them, and I measure how well they work, including where they fail.</p>
  <p class="lead">I'm looking for my first full-time role, remote or in Nepal. I work in English and Nepali.</p>
  <p class="cta"><a class="btn solid" href="/contact">Get in touch</a><a class="btn line" href="${CV}" target="_blank" rel="noopener">Download CV</a></p></div>
  <figure>${[['-7%', '6%', 92, 'pk', 20], ['-11%', '24%', 64, 'cr', -30], ['-4%', '35%', 34, 'pk', 50], ['-9%', '52%', 118, 'hb', 10], ['-3%', '70%', 42, 'cr', 80], ['-10%', '78%', 82, 'pk', -15], ['-15%', '66%', 30, 'hb', 0], ['-13%', '15%', 28, 'hb', 30], ['-5%', '92%', 58, 'hb', 40]].map(([x, y, z, c, q]) => bloom(x, y, z, c, q)).join('')}<img src="/site/img/bandipur-900.webp" width="900" height="1600" alt="Sudip Khatri outside the Bandipur Inn"></figure>
</section>
<section class="year" aria-labelledby="yr"><h2 id="yr">My 2026, month by month</h2>
  <ol class="months" aria-hidden="true">${months.map((m) => `<li>${m}</li>`).join('')}</ol>
  <div class="spans">
    <article class="span sb"><p class="when">Jun to Jul, 6 weeks</p><h3>Core IT intern<br>Sanima Bank</h3></article>
    <article class="span fm"><p class="when">Aug to Nov</p><h3>AI Engineering intern<br>Fusemachines Nepal</h3></article>
  </div>
  <div class="did"><p class="sbx"><b>Sanima Bank. </b>Worked with IT operations and networking basics at the bank.</p>
  <p class="fmx"><b>Fusemachines Nepal. </b>Backend engineering on the Python and FastAPI services of the Content Generation System: LangGraph workflows, LLM integration, structured generation with validation, document ingestion and retrieval, and the integration with LMS authoring. <a href="/work/content-generation-system">Read the case study</a></p></div>
</section>
<section class="edu"><h2>Education</h2><dl><div><dt>2026</dt><dd><b>BSc Computer Science and Information Technology</b>Tribhuvan University, Trinity International College</dd></div><div><dt>2021</dt><dd><b>+2 Science</b>Khwopa Higher Secondary School</dd></div></dl></section>
<section class="kit" aria-labelledby="kt"><h2 id="kt">What I build with, and where</h2>
  <div class="who2" role="group" aria-label="Show the tools used in one project">${projects.map((p) => `<button type="button" class="ground p-${p.slug}" data-p="${p.slug}" aria-pressed="false">${p.short}</button>`).join('')}</div>
  <p class="say2" aria-live="polite">Pick a project to see what it is made of.</p>
  ${tools.map(([h, t]) => `<div class="shelf"><h3>${h}</h3><p>${Object.entries(t).map(([n, u]) => `<span data-u="${u.join(' ')}">${n}</span>`).join(' ')}</p></div>`).join('')}
</section>
${foot}`,
})

/* Contact */
const [user, host] = email.split('@')
page({
  file: 'contact.html', path: '/contact', cls: 'contact', theme: '#f4b8c4',
  title: 'Contact | Sudip Khatri', desc: 'Contact Sudip Khatri, AI engineer and Python backend developer in Kathmandu, looking for a first full-time role.',
  body: `<section class="reach">
  <div class="top"><h1>Hiring, or just curious? Write to me.</h1><p class="lead">I'm looking for my first full-time role in AI engineering or Python backend development, remote or in Nepal.</p><p class="clock">It's <time data-clock></time> in Kathmandu</p></div>
  <svg class="five" viewBox="-50 -50 100 100" role="group" aria-label="Five ways to reach me">${[['Email', `mailto:${email}`], ['LinkedIn', LI], ['GitHub', GH], ['CV', CV], ['Copy', '']].map(([t, h], i) => {
    const a = i * 72, x = (Math.sin(a * Math.PI / 180) * 28).toFixed(2), y = (-Math.cos(a * Math.PI / 180) * 28).toFixed(2)
    const inner = `<g class="pt" style="--a:${a}deg"><path transform="rotate(${a})" d="M0-3C-22-12-24-42-7-47Q0-42 7-47C24-42 22-12 0-3Z"/><text x="${x}" y="${y}">${t}</text></g>`
    return h ? `<a href="${h}"${h.startsWith('mailto') ? '' : ' target="_blank" rel="noopener"'} aria-label="${t}${h.startsWith('mailto') ? '' : ', opens in a new tab'}">${inner}</a>` : `<g class="cp" role="button" tabindex="0" aria-label="Copy my email address" data-copy="${email}">${inner}</g>`
  }).join('')}<g class="st" aria-hidden="true"><circle r="8.5"/>${[0, 60, 120, 180, 240, 300].map((a) => `<circle class="po" r="1.1" cx="${(Math.cos(a / 57.3) * 5).toFixed(2)}" cy="${(Math.sin(a / 57.3) * 5).toFixed(2)}"/>`).join('')}<circle class="po" r="1.1"/></g></svg>
  <p class="mail"><a href="mailto:${email}"><span>${user}</span><span>@${host}</span></a></p>
</section>`,
})

writeFileSync(new URL('icon.svg', out), flower.replace('<svg class="fl"', '<svg xmlns="http://www.w3.org/2000/svg" fill="#b3193b"'))
console.log('build-site: wrote', projects.length + 4, 'pages')
