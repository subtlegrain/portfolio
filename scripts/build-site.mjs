// Writes every page in public/site. Edit the content here, then run: node scripts/build-site.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { scenes, sceneCss } from './scenes.mjs'

const out = new URL('../public/site/', import.meta.url)
const email = readFileSync(new URL('../public/home/index.html', import.meta.url), 'utf8').match(/mailto:([^"?]+)/)[1]
const GH = 'https://github.com/subtlegrain'
const LI = 'https://linkedin.com/in/sudip-khatri-993b40240'
const CV = '/sudip-khatri-cv.pdf'

const projects = [
  {
    slug: 'content-generation-system', kind: 'Fusemachines', say: 'Writes course lessons from a brief', name: 'Content generation system', short: 'Content generation',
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
    slug: 'hotel-pms', kind: 'Hotel software', say: 'Refuses double bookings by itself', name: 'Hotel PMS for Nepal', short: 'Hotel PMS',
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
    slug: 'socraticrag', kind: 'Paper tutor', say: 'Gives hints before answers', name: 'SocraticRAG', short: 'SocraticRAG',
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
    slug: 'bank-agents', kind: 'SQL and policy', say: 'Safe SQL, and rules with their page', name: 'Bank agents', short: 'Bank agents',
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
    slug: 'rag-support-agent', kind: 'Support agent', say: 'Cites the page, or hands you to a person', name: 'RAG support agent', short: 'Support agent',
    line: 'A hotel support agent that quotes the policy page for every claim, or passes the guest to a person.',
    lede: "A guest-support agent for a made-up hotel in Pokhara. It answers policy questions only from the hotel's PDFs, with the file, page and exact quote for every claim, works out prices with real tools, and hands off to the front desk instead of guessing.",
    marks: { n: 10, shape: 'bubble' },
    big: '10', unit: 'of 10 test conversations passed', caption: '10 bubbles, one for each test conversation. All 10 passed.',
    facts: [['Type', 'Personal project, open source'], ['Role', 'My own project, built with AI coding agents'], ['When', 'December 2026'], ['Data', 'A made-up hotel, its policy PDFs and its prices']],
    links: [['Code on GitHub', GH + '/rag-support-demo']],
    parts: [{
      stats: [['10 of 10', 'test conversations passed against the live model'], ['4 of 4', 'citations with the exact file and page'], ['0', 'made-up answers on the questions it should refuse'], ['1.8 s', 'average answer, 3.15 s at the 95th percentile']],
      problem: ['A hotel chatbot that guesses a policy or a price makes trouble at the front desk. Guests need answers they can check, and questions the documents do not cover should go to a person.'],
      approach: [['<b>A router</b> makes one structured call to the model to decide whether a message is a policy question, a price quote, a request for the front desk or out of scope, and pulls out the details. Greetings are matched by a rule, with no model call.',
        '<b>Retrieval</b> fetches the four closest passages from ChromaDB and asks Gemini for a JSON draft with numbered markers and word-for-word quotes.',
        "<b>Tools</b> work out prices in Python with exact decimal maths: the season's nightly rate, a 15% long-stay discount, pet fees, a 10% service charge and 13% VAT. A second tool checks a guest's details and saves a front-desk ticket.",
        "<b>A verifier</b> checks every answer before it is shown. Each marker must point at a retrieved passage, the file and page come from the system's own records, a quote that is not word for word is replaced with the real text, and every number must come from a tool. Anything it cannot check is blocked and handed off.",
        '<b>A live trace</b> streams each step, with its inputs and timing, to the Next.js page over Server-Sent Events.']],
      steps: ['Guest message', 'Router picks the intent', 'Policy search or price tool', 'Verifier checks quotes and numbers', 'Cited answer, or a handoff'],
      results: ['On 10 test conversations against the live model (13 December 2026), all 10 passed: 4 of 4 citations had the exact file and page, 3 of 3 tool calls had the right details and the right maths, and 3 of 3 refusals held, including a prompt injection, with nothing made up. The test script works out the expected prices on its own, not with the agent\'s tool.',
        'Answers took 1.8 seconds on average with Gemini 3.5 Flash-Lite, and 3.15 seconds at the 95th percentile.'],
      stack: 'Python 3.11, LangGraph, FastAPI, Pydantic, ChromaDB, pypdf, Gemini API, Next.js, TypeScript, Tailwind CSS',
      note: ['Good to know', 'The hotel, its prices and its contact details are all made up for the demo.'],
    }],
  },
  {
    slug: 'dotrules', kind: 'npm package', say: 'One rule file for six coding agents', name: 'dotrules', short: 'dotrules',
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
    slug: 'dotmcp', kind: 'npm package', say: 'Shows every tool server agents load', name: 'dotmcp', short: 'dotmcp',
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
  {
    slug: 'lsm-engine', scratch: true, kind: 'Database', say: 'A database that survives power cuts', name: 'LSM storage engine', short: 'LSM engine',
    line: 'A small database that keeps every confirmed write, even when the power goes.',
    lede: 'A small database that keeps its data on disk and survives being killed in the middle of a write. It has the same design as RocksDB, small enough to read.',
    marks: { n: 487, shape: 'bolt' },
    big: '4,870', unit: 'simulated power cuts, no confirmed write lost', caption: '487 disk operations. The power was cut at each one, with ten different outcomes every time.',
    facts: [['Type', 'Personal project, open source'], ['Role', 'My own project, built with AI coding agents'], ['When', 'December 2026'], ['Uses', 'Only Python, no libraries']],
    links: [['Code on GitHub', GH + '/lsm-engine']],
    parts: [{
      demo: 'crash',
      stats: [['4,870', 'simulated power cuts, no confirmed write lost'], ['23,296', 'safe writes a second, in batches of 100'], ['6 times', 'faster to learn that a key is missing, with Bloom filters'], ['0', 'libraries']],
      problem: ['A database that works is easy to test. One that survives a crash at the worst moment is not, because you have to find the worst moment.'],
      approach: [['<b>A log first.</b> Every write goes to a log on disk before it is confirmed, so memory can be rebuilt after a crash.',
        '<b>Memory, then sorted tables.</b> New data is kept in memory and saved as a sorted file when memory is full. A half-written file is never used.',
        '<b>Bloom filters</b> tell it which files cannot hold a key, so it does not have to read them.',
        '<b>Compaction</b> merges old files into fewer ones. A small list of the files in use is replaced in one step, so a crash leaves the old set or the new one, never a mix.']],
      steps: ['A write goes into the log', 'The disk confirms it', 'It is kept in memory', 'Full memory becomes a sorted file', 'Old files are merged'],
      results: ['A test runs 120 batches of changes, which is 487 disk operations, and cuts the power at every single one with ten different outcomes. No confirmed write was lost. To check the test itself, ten mistakes were put into the code on purpose. All ten were caught.',
        'Waiting for the disk is the real cost: one safe write at a time reaches about 220 a second, and batches of 100 reach about 23,000. Measured on a MacBook with an M1.'],
      next: 'Damage in the middle of the log still hides the records after it. It should be reported, as it already is for tables.',
      stack: 'Python 3.13, pytest, mypy, Ruff, GitHub Actions',
      note: ['Good to know', 'The power cuts are simulated, and the simulation trusts the disk when it says that data is saved. RocksDB is far faster. This one is written to be read.'],
    }],
  },
  {
    slug: 'hybrid-search', scratch: true, kind: 'Search engine', say: 'Finds by exact words and by meaning', name: 'Hybrid search', short: 'Hybrid search',
    line: 'Keyword search and vector search built by hand, then tested on 229,000 documents.',
    lede: 'Keyword search and vector search built by hand, combined, and measured on 229,000 real documents with answers judged by people.',
    marks: { n: 100, fill: 99, shape: 'gem' },
    big: '99%', unit: 'of the best results found, 6 times faster', caption: '100 marks for the results an exact search finds. The fast index misses about one of them.',
    facts: [['Type', 'Personal project, open source'], ['Role', 'My own project, built with AI coding agents'], ['When', 'December 2026'], ['Data', '171,332 research papers and 57,638 finance answers']],
    links: [['Code on GitHub', GH + '/hybrid-search']],
    parts: [{
      demo: 'walk',
      stats: [['171,332', 'research papers in the larger test'], ['99%', 'of the exact results, from the fast index'], ['1.1 ms', 'for a typical search, 6.9 ms when checking everything'], ['0.647', 'nDCG@10 with both, 0.581 with words alone']],
      problem: ['Search by words misses a good answer that uses other words. Search by meaning misses exact names and codes. The usual advice is to combine both. I wanted to know if that is true.'],
      approach: [['<b>Keyword search</b> is BM25 over an inverted index. The scores match the formula worked out by hand.',
        '<b>Vector search</b> comes twice: an exact one that checks everything, used as the answer key, and a fast graph index called HNSW.',
        '<b>Combining</b> uses Reciprocal Rank Fusion: each search votes with its ranking, not with its scores.',
        '<b>Checked against others.</b> The keyword results match the bm25s library apart from one tie, and the vector results match published numbers.']],
      steps: ['A question comes in', 'Search by exact words', 'Search by meaning', 'Combine both rankings', 'The ten best results'],
      results: ['Combining is not always better. On the research papers both together won clearly. On the finance questions the meaning search alone was slightly better, because people ask about money in other words than the ones used in the answers.',
        'The fast index saves more time as the collection grows: 2 times faster with 57,638 documents and 6 times faster with 171,332.'],
      next: 'Word endings and very common words are not handled yet. Doing that could make the keyword half better.',
      stack: 'Python, NumPy, BM25, HNSW, Reciprocal Rank Fusion, pytest, GitHub Actions',
      note: ['Good to know', 'The model that turns text into vectors is not mine, only the search is. The research paper test has 50 questions, so its margins are wide.'],
    }],
  },
  {
    slug: 'llm-gateway', scratch: true, kind: 'Model router', say: 'One door in front of many AI models', name: 'LLM gateway', short: 'LLM gateway',
    line: 'One address in front of many AI models. If one fails, the next takes over.',
    lede: 'One address in front of local and paid models. It streams answers, sends easy questions to cheap models, switches when a model fails, and reuses answers when that is safe.',
    marks: { n: 275, fill: 271, shape: 'bubble' },
    big: '4', unit: 'of 275 reused answers were wrong, so the default is stricter', caption: '275 reused answers at a loose setting. The four hollow ones belonged to another question.',
    facts: [['Type', 'Personal project, open source'], ['Role', 'My own project, built with AI coding agents'], ['When', 'December 2026'], ['Works with', "Any client that speaks OpenAI's format"]],
    links: [['Code on GitHub', GH + '/llm-gateway']],
    parts: [{
      demo: 'route',
      stats: [['3 to 8', 'milliseconds added, for up to 10 users at once'], ['0 of 59', 'reused answers were wrong at the strict default'], ['4 of 275', 'were wrong at a looser setting'], ['+3.2', 'points over chance from the trained router']],
      problem: ['An app that talks to one AI model stops when that model stops. It also pays the full price for easy questions, and for questions it has already answered.'],
      approach: [['<b>Switching.</b> Busy, slow and broken models are skipped and left alone for a while. The switch happens before the first word is sent, so the reader never sees half an answer.',
        '<b>Reuse.</b> The same question gets the same answer from the cache. A similar one does too, but only if numbers, negations and opposites also match.',
        '<b>Routing.</b> Easy questions go to a cheap model first and hard ones to a strong model.',
        '<b>Measuring.</b> Speed and cost for each model are shown on one page.']],
      steps: ['A question arrives', 'Asked before? Use that answer', 'Easy or hard?', 'Try the best model first', 'If it fails, try the next', 'Stream the answer'],
      results: ['Reusing answers can go wrong. At a loose setting, 4 of 275 reused answers belonged to another question. At the strict default there were none in 59, but it finds only 4% of the repeats. A safe cache saves much less than people hope.',
        'Choosing a model by the question helps a little. The trained router beat chance by 3.2 points, and a simple rule did not beat it at all.'],
      next: 'Test it with a paid model. So far it has only run with local ones.',
      stack: 'Python, Starlette, httpx, NumPy, server-sent events, Ollama, pytest, GitHub Actions',
      note: ['Good to know', 'It is made for one person or a small team, not for the public internet. There is one key for all clients, and the cache is gone after a restart.'],
    }],
  },
  {
    slug: 'agent-sandbox', scratch: true, kind: 'Safe code runner', say: 'Runs code from an AI behind walls', name: 'Agent sandbox', short: 'Agent sandbox',
    line: 'Runs code written by an AI without trusting it. No Docker inside.',
    lede: 'Runs code written by an AI without trusting it. It asks the Linux kernel for each wall directly, with no Docker inside and no libraries.',
    marks: { n: 14, shape: 'wall' },
    big: '14', unit: 'walls, each one tested by taking it away', caption: '14 walls, one inside the other. Each was taken away once, and each time something got through.',
    facts: [['Type', 'Personal project, open source'], ['Role', 'My own project, built with AI coding agents'], ['When', 'December 2026'], ['Runs on', 'Linux, on Intel and ARM']],
    links: [['Code on GitHub', GH + '/agent-sandbox']],
    parts: [{
      demo: 'walls',
      stats: [['14', 'walls, each one tested by taking it away'], ['0', 'of the attacks get out when all walls are up'], ['57', 'rare kinds of socket it has to refuse'], ['75 to 100', 'milliseconds added to each run']],
      problem: ['An AI agent that writes code also has to run it. That code can loop forever, fill the disk, read your files or call home, and most of the time only because it made a mistake.'],
      approach: [['<b>Its own small world.</b> The code cannot see your files, other programs or the network.',
        '<b>Hard limits</b> on time, memory, processes, CPU, disk and output, counted for everything it starts together.',
        '<b>A list of allowed requests.</b> Anything else it asks the kernel for is refused.',
        '<b>All or nothing.</b> If one wall cannot be built, nothing runs.']],
      steps: ['Code arrives', 'Build the walls', 'Give up every power', 'Run with hard limits', 'Return the output', 'Throw the folder away'],
      results: ['A folder of real attacks runs on every change, and none of them gets out. To check that the attacks are worth something, each wall was taken away once. Each time, something got through.',
        'That check also improved the tests. The first time, three missing walls made no test fail, because the tests were not exact enough. Now they are.'],
      next: 'Have a security expert look at it. That has not happened yet.',
      stack: 'Python, Linux namespaces, cgroups v2, seccomp, pytest, Docker for testing on a Mac, GitHub Actions',
      note: ['Good to know', 'It shares the kernel with the machine it runs on, so a bug in Linux itself could still be a way out. For code from strangers, use a virtual machine as well.'],
    }],
  },
  {
    slug: 'agent-evals', scratch: true, kind: 'Agent testing', say: 'Tells a real gain from luck', name: 'Agent evals', short: 'Agent evals',
    line: 'Tests an AI agent on 25 messy tasks, and says whether a change helped or was luck.',
    lede: 'Gives an AI agent 25 messy office tasks, records every step, grades the results by itself, and then says whether a change made it better or whether it was luck.',
    marks: { n: 125, fill: 50, shape: 'tile' },
    big: '29 to 50', unit: 'of 125 runs passed after one change to the prompt', caption: '125 runs with the new prompt. The 50 filled ones passed. With the old prompt it was 29.',
    facts: [['Type', 'Personal project, open source'], ['Role', 'My own project, built with AI coding agents'], ['When', 'December 2026'], ['Tested on', 'A small local model, 375 recorded runs']],
    links: [['Code on GitHub', GH + '/agent-evals']],
    parts: [{
      demo: 'luck',
      stats: [['29 to 50', 'of 125 runs passed after one change to the prompt'], ['0', 'points of difference when the old prompt met itself'], ['375', 'of 375 recordings replay to the same result'], ['254', 'tests, most of them for the graders']],
      problem: ['You change the prompt of an AI agent and the score goes up. Did the change help, or was it luck? The same agent can pass a task once and fail it the next time, so a higher score alone says very little.'],
      approach: [['<b>25 tasks with traps.</b> Dates in five styles, an invoice with a discount, a customer who tells the AI to do something else.',
        '<b>Graders that are tested too.</b> Each one has to accept a right answer and refuse believable wrong ones. A grader that nobody tested measures its own mistakes.',
        '<b>Recordings.</b> Every step is saved, and a run can be played again without a model.',
        '<b>An honest comparison.</b> It redraws tasks and runs 10,000 times and reports a range, not only a score. It also names every task that quietly broke.']],
      steps: ['A fresh folder for each task', 'The agent works, step by step', 'Every step is recorded', 'A grader checks the result', 'Two versions are compared', 'Better, worse or no clear difference'],
      results: ['A longer prompt that gives the agent a fixed order of work raised the passes from 29 to 50 of 125. The true gain is probably between 2 and 33 points. The old prompt against itself showed no difference, as it should.',
        'Eight of the tasks had been looked at before the new prompt was written, so they are not a fair test. On the other 17 the gain is about as big, but no longer certain. The report says so instead of hiding it.'],
      next: 'Test the next prompt on new tasks that were put aside before it was written. A person also still has to check a sample of the guessed causes of failure.',
      stack: 'Python, httpx, Ollama, pytest, mypy, GitHub Actions',
      note: ['Good to know', 'The tasks were written for this project. They show whether a change helped, not how much office work an AI can do. 11 of the 25 were too hard for this small model.'],
    }],
  },
  {
    slug: 'llm-from-scratch', scratch: true, kind: 'Language model', say: 'A small model, trained and run by hand', name: 'LLM from scratch', short: 'LLM from scratch',
    line: 'A small language model I trained on my laptop. You can try it on this site.',
    lede: 'A small language model, built from the first step to the last: the tokenizer, the transformer, the training, and an engine that runs it with nothing but NumPy.',
    marks: { n: 256, shape: 'page' },
    big: '5.3 million', unit: 'weights, trained in 29 minutes on a laptop', caption: '256 pieces of text: everything the model can see at once.',
    facts: [['Type', 'Personal project, open source'], ['Role', 'My own project, built with AI coding agents'], ['When', 'December 2026'], ['Trained on', "22 MB of short children's stories (TinyStories)"]],
    links: [['Code on GitHub', GH + '/llm-from-scratch']],
    parts: [{
      demo: 'story',
      stats: [['5.3M', 'weights, trained in 29 minutes on a laptop with 8 GB'], ['1.84', 'loss on stories it never saw, 3.46 for a simple baseline'], ['2.7 times', 'faster writing with a cache, and the same text'], ['A quarter', 'of the memory with 8-bit weights']],
      problem: ['Everyone uses language models, and most explanations stop at "it predicts the next word". I wanted to be able to follow every number from the question to the answer.'],
      approach: [['<b>A tokenizer</b> that cuts any text into pieces, Nepali included.',
        '<b>A transformer</b> with the same shape as GPT-2. With the real GPT-2 weights from OpenAI, its scores differ from the well-known version by less than 0.0002.',
        '<b>Training</b> that first has to learn four short texts by heart. If it cannot do that, something is broken.',
        '<b>An engine in NumPy</b> with a cache, sampling, 8-bit weights and many requests at once. It is checked against PyTorch, score by score.']],
      steps: ['Text becomes pieces', 'Each piece becomes numbers', 'Every piece looks at the ones before it', 'Six layers refine the numbers', 'Every possible next piece gets a score', 'One is chosen, and it starts again'],
      results: ['The model writes simple stories with names, feelings and mostly correct grammar. It also loses the thread, because it is about 30,000 times smaller than GPT-3.',
        'With a cache it writes 2.7 times faster and the text stays the same. Stored in 8 bits it needs a quarter of the memory, and the loss changes by less than 0.001.'],
      next: 'Teach it something other than stories, for example simple Nepali.',
      stack: 'Python, PyTorch, NumPy, pytest, mypy, GitHub Actions',
      note: ['Good to know', 'It is made to be understood, not to be useful. It knows nothing about the world, cannot answer questions, and only continues stories in English.'],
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
  crash: ['Pull the plug', 'Write a few keys, then cut the power whenever you like. This is a small copy of the engine in your browser, with the same steps in the same order.'],
  walk: ['Walk the graph', 'Press anywhere. The search starts far away and keeps moving to a closer neighbour, so it never has to look at most of the points. This is a small copy of the index, in two dimensions.'],
  route: ['Break a model', 'Choose what is wrong with each model, then send a question. As long as one of them works, the reader gets an answer.'],
  walls: ['Take a wall away', 'Press a wall to remove it and let the same code try again. What gets out is the real result from the attack tests.'],
  luck: ['Luck, or better?', 'Two versions take the same 25 tasks, five times each. Choose how good the new one really is, test it a few times, and see how often the score alone would fool you.'],
  story: ['Let it write', 'This is the model I trained, not a call to a big one. It runs on your own device, and nothing you type leaves this page. It has only ever read short children\'s stories, so that is all it can write.'],
  sync: ['One server, five dialects', 'This is real output from dotmcp sync. The same server, rewritten the way each agent expects it. The token itself is never written down, only its name.'],
}
const demo = (k) => `<section class="try" data-demo="${k}"><header><h3>${demos[k][0]}</h3><p>${demos[k][1]}</p></header><div class="stage"></div></section>`

// Pastels of the colours in the photo: ground, dark text, and one middle tone for the drawings.
const palette = {
  'content-generation-system': ['#cfdfe6', '#1b3a47', '#3d7288'], // old door
  'hotel-pms': ['#c5dbf3', '#14335a', '#3b70ad'], // denim
  socraticrag: ['#cde6cf', '#17442f', '#37855a'], // leaf
  'bank-agents': ['#ffd8b8', '#5b2509', '#c75c20'], // marigold
  'rag-support-agent': ['#ecd9cf', '#4a2419', '#a0533e'], // roof tiles
  dotrules: ['#f8ead0', '#5a1a24', '#b9415a'], // shirt and hibiscus
  dotmcp: ['#e4edb0', '#38450f', '#6f8a1c'], // sunlit creeper
  'lsm-engine': ['#dfd2f3', '#3a2162', '#7a55b4'], // bougainvillea
  'hybrid-search': ['#ffd3db', '#6d0a22', '#cf3a5a'], // petal
  'llm-gateway': ['#c2e8e3', '#0f4547', '#26837f'], // painted window
  'agent-sandbox': ['#ffe7a3', '#4b2c10', '#a87012'], // brass handle
  'agent-evals': ['#f6d3ea', '#5a1746', '#b2468f'], // flowers at the fence
  'llm-from-scratch': ['#d3dcfb', '#1f2a6b', '#5566c9'], // evening shade
}
// What someone hiring should know after ten seconds: the problem, what was built, the result, and the main tools.
const brief = {
  'content-generation-system': ['Instructors have a brief and some PDFs, and need structured course content inside their LMS.', 'As an intern, I worked on the backend and the AI workflow: retrieval, step by step writing, and checks on the output.', '<b>Used in the LMS:</b> one of its two paths is the production path behind the authoring screen.', 'Python, FastAPI, LangGraph, PostgreSQL, pgvector, Docker', 'Company code, private'],
  'hotel-pms': ['Small hotels in Nepal need one system for rooms, guests, bills and bookings, and two guests must never get the same room.', 'Software for many hotels at once, where the database itself enforces the rules, so a bug in the app cannot break them.', '<b>563 tests,</b> including attempts to reach another hotel\'s data. Overlapping bookings are refused.', 'Next.js, TypeScript, PostgreSQL, Drizzle ORM, Three.js, Docker', 'Private code'],
  socraticrag: ['A chatbot that hands over the answer teaches little, and research papers in Nepali are hard to search.', 'A tutor that reads the paper, asks questions about it, and gives small hints before bigger ones.', '<b>25 of 25</b> test questions found the right page first, in English and Nepali, with its best setup.', 'Python, LangGraph, FastAPI, Qdrant, Gemini API, Docker'],
  'bank-agents': ['Managers cannot query their own data, and banking rules are buried in messy Nepali PDFs.', 'One agent that writes safe, read-only SQL, and one that answers with the exact rule and its page.', '<b>0 of 30 attacks</b> changed the database, and search found the right rule for 66 of 70 questions.', 'Python, LangGraph, PostgreSQL, pgvector, XGBoost, FastAPI', 'Private code'],
  'rag-support-agent': ['A hotel chatbot that guesses a policy or a price makes trouble, and guests cannot check what it says.', "A support agent that answers only from the hotel's PDFs with the page quoted, takes prices from real tools, and hands off when it cannot check.", '<b>10 of 10</b> test conversations passed, with nothing made up on the questions it should refuse.', 'Python, LangGraph, FastAPI, ChromaDB, Gemini API, Next.js'],
  dotrules: ['Every AI coding tool wants its own rule file. They drift apart and start to disagree.', 'A command line tool that keeps one short rule file, points six tools to it, and blocks them from reading secrets.', '<b>Published on npm.</b> Every change it makes can be previewed first and undone later.', 'TypeScript, Node.js, Vitest, tsup, npm'],
  dotmcp: ['AI agents load tool servers from many different files, and nobody can see which ones, or where the secrets are.', 'A command line tool that lists, checks and syncs those servers across six agents, and always hides secrets.', '<b>Published on npm.</b> It finds secrets left in config files and settings that drifted apart.', 'TypeScript, Node.js, Vitest, tsup, npm'],
  'lsm-engine': ['A database must not lose your data, even when the power goes at the worst possible moment.', 'A small storage engine with no libraries: a log, sorted files, fast lookups and merging.', '<b>4,870 simulated power cuts,</b> and no confirmed write was lost.', 'Python, pytest, mypy, Ruff, GitHub Actions'],
  'hybrid-search': ['Search by words misses the meaning. Search by meaning misses exact names and codes.', 'Both kinds of search written by hand, then combined and tested on 229,000 real documents.', '<b>99% of the best results, 6 times faster</b> than checking everything. Combining both helped on one collection, not on the other.', 'Python, NumPy, BM25, HNSW, pytest'],
  'llm-gateway': ['An app that depends on one AI model stops working when that model does.', 'One address in front of many models. It switches when one fails, and sends easy questions to cheaper ones.', '<b>3 to 8 milliseconds added,</b> and none of 59 reused answers was wrong at the strict setting.', 'Python, Starlette, httpx, NumPy, Ollama'],
  'agent-evals': ['An AI agent scores higher after a change. Nobody knows if the change helped or if it was luck.', '25 messy tasks with tested graders, full recordings, and a comparison that says how sure it is.', '<b>29 to 50 of 125 runs passed</b> after one change to the prompt. On tasks nobody had seen before, the gain is not certain yet.', 'Python, httpx, Ollama, pytest, GitHub Actions'],
  'llm-from-scratch': ['Everyone uses language models. Few people can say what happens between the question and the answer.', 'A small language model trained by me, and an engine that runs it, written by hand with NumPy.', '<b>It writes little stories,</b> and scores 1.84 on text it never saw, where counting word pairs gives 3.46. Lower is better.', 'Python, PyTorch, NumPy, pytest, GitHub Actions'],
  'agent-sandbox': ['AI agents write code that has to run somewhere, without putting your files at risk.', 'A sandbox built directly on the walls the Linux kernel offers, with no Docker inside.', '<b>No test attack gets out</b> when all 14 walls are up, and each wall was tested by taking it away.', 'Python, Linux namespaces, cgroups, seccomp, pytest'],
}
const groups = [['AI products and agents', projects.filter((p) => !p.scratch)], ['Built from scratch', projects.filter((p) => p.scratch)]]
const count = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen'][projects.length]
const Count = count[0].toUpperCase() + count.slice(1)

const attr = (s) => s.replace(/<[^>]+>/g, '').replace(/&/g, '&amp;').replace(/"/g, '&quot;')
const arrow = '<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>'
const flower = '<svg class="fl" viewBox="-50 -50 100 100" aria-hidden="true">' +
  [0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M0-4C-20-14-22-42-6-46Q0-41 6-46C22-42 20-14 0-4Z"/>`).join('') + '</svg>'
const heart = `<svg class="fl hib" viewBox="-50 -50 100 100" aria-hidden="true"><g class="pe">${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M0-4C-20-14-22-42-6-46Q0-41 6-46C22-42 20-14 0-4Z"/>`).join('')}</g><g class="st"><circle r="9"/><path d="M0 0Q10-12 13-30"/><g class="po"><circle cx="13" cy="-33" r="3.2"/><circle cx="7.5" cy="-29" r="3.2"/><circle cx="18.5" cy="-28" r="3.2"/><circle cx="7" cy="-21" r="3.2"/><circle cx="16" cy="-20" r="3.2"/></g></g></svg>`
const bloom = (x, y, size, cls = '', rot = 0) => `<svg class="bl ${cls}" viewBox="-50 -50 100 100" aria-hidden="true" style="left:${x};top:${y};width:${typeof size === 'number' ? size + 'px' : size};--r:${rot}deg">${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M0-4C-20-14-22-42-6-46Q0-41 6-46C22-42 20-14 0-4Z"/>`).join('')}<g class="st"><circle r="9"/><path d="M0 0Q10-12 13-30"/><g class="po"><circle cx="13" cy="-33" r="2.9"/><circle cx="7.5" cy="-29" r="2.9"/><circle cx="18.5" cy="-28" r="2.9"/><circle cx="7" cy="-21" r="2.9"/><circle cx="16" cy="-20" r="2.9"/></g></g></svg>`
const line = (d, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`
const solid = (d) => `<svg class="ic so" viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`
const icon = {
  mail: line('<path d="M3 8v9.5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8"/><path d="M3 8l9 6.4L21 8"/><path class="tp" d="M3 8a2 2 0 0 1 2-2.2h14A2 2 0 0 1 21 8"/><path class="fp" d="M3 8l9-6.2L21 8"/>', 'env'),
  copy: line('<rect class="bk" x="4" y="4" width="11.5" height="11.5" rx="2.5"/><rect class="fr" x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5"/>', 'cpy'),
  cv: line('<path d="M6.5 3h7.5L19 8v11a2 2 0 0 1-2 2H6.5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M13.8 3.2V8.2H19"/><path class="wr" d="M8.2 12.6h7M8.2 16.4h4.6"/>', 'doc'),
  lock: line('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>', 'lck'),
  npm: line('<path d="M12 3l8 4.4v9.2L12 21l-8-4.4V7.4L12 3Z"/><path d="M4.3 7.6L12 12l7.7-4.4M12 12v8.6"/>', 'box'),
  LinkedIn: solid('M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854V1.146zm4.943 12.248V6.169H2.542v7.225h2.401zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248-.822 0-1.359.54-1.359 1.248 0 .694.521 1.248 1.327 1.248h.016zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225h2.4z'),
  GitHub: solid('M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z'),
}
const lab = (k, t) => `${icon[k] || ''}<span class="lb">${t}</span>`
// The main button: its arrow sits in the middle of a flower that opens when you point at it
const go = (t, href) => `<a class="btn solid go2" href="${href}"><span class="lb">${t}</span><span class="arr" aria-hidden="true">${flower}<i></i>${arrow}</span></a>`
const ext = (label, href, cls = 'btn line') => `<a${cls ? ` class="${cls}"` : ''} href="${href}" target="_blank" rel="noopener">${cls ? lab(Object.keys(icon).find((k) => label.endsWith(k)), label) : label}<span class="sr"> (opens in a new tab)</span></a>`
const cv = (label, cls = 'btn line') => `<a class="${cls}" href="${CV}" target="_blank" rel="noopener">${lab('cv', label)}<span class="sr"> (PDF, opens in a new tab)</span></a>`
const canvas = (p) => `<canvas class="marks" role="img" aria-label="${attr(p.caption)}" data-n="${p.marks.n}" data-fill="${p.marks.fill ?? p.marks.n}" data-shape="${p.marks.shape}"${p.marks.labels ? ` data-labels="${p.marks.labels.join('|')}"` : ''}></canvas>`

function page({ file, title, desc, path, body, cls, theme }) {
  const cur = (h) => path === h ? ' aria-current="page"' : path.startsWith(h + '/') ? ' aria-current="true"' : ''
  const here = projects.find((p) => path === '/work/' + p.slug) || projects[0]
  const work = `<a href="/work"${cur('/work')}>Work</a>`
  const home = `<a class="home" href="/"${path === '/' ? ' aria-current="page"' : ''} aria-label="Sudip Khatri, home">${heart}</a>`
  const nav = (path === '/work' ? work : `<div class="has">${work}<div class="drop wide"><div class="pan">${groups.map(([t, l]) => `<div class="col"><p>${t}</p>${l.map((p) => `<a class="p-${p.slug}" href="/work/${p.slug}" data-slug="${p.slug}" data-name="${attr(p.name)}" data-line="${attr(p.line)}"${cur('/work/' + p.slug)}><i></i><b>${p.short}</b> <span>${p.say}</span></a>`).join('')}</div>`).join('')}<div class="peek ground play p-${here.slug}" aria-hidden="true" data-slug="${here.slug}"><div></div><p><b>${here.name}</b> <span>${here.line}</span></p></div></div></div></div>`) +
    `<a href="/about"${cur('/about')}>About</a>${home}<a href="${CV}" target="_blank" rel="noopener">CV<span class="sr"> (PDF, opens in a new tab)</span></a>` +
    (path === '/contact' ? `<a class="hi" href="/contact" aria-current="page">Contact</a>` : `<div class="has say"><a class="hi" href="/contact">Contact</a><div class="drop"><div class="pan card"><h2>Write to me</h2><a class="em" href="mailto:${email}">${email}</a><p class="pair"><button type="button" data-copy="${email}">${lab('copy', 'Copy address')}</button><a href="mailto:${email}">${lab('mail', 'Open in mail')}</a></p><p class="out3">${ext('LinkedIn', LI, '')}${ext('GitHub', GH, '')}<a href="/contact">Contact page</a></p><p class="when2">It's <time data-clock></time> in Kathmandu<span data-gap></span></p></div></div></div>`)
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
<link rel="stylesheet" href="/site/scenes.css">
<link rel="stylesheet" href="/site/site.css">
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body class="${cls}">
<a class="skip" href="#main">Skip to content</a>
<header class="nav"><nav aria-label="Main"><span class="slide" aria-hidden="true"></span>${nav}</nav></header>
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

const strip = (h, cls = '') => `<section class="bye ${cls}">${[['91%', '-9%', 210, 'hb', 12], ['83%', '30%', 74, 'cr', -20], ['96%', '62%', 120, 'pk', 40], ['88%', '84%', 46, 'hb', 70], ['77%', '-5%', 44, 'pk', 0]].map(([x, y, z, c, q]) => bloom(x, y, z, c, q)).join('')}
  <h2>${h}</h2><p class="lead">I'm looking for my first full-time role in AI engineering or Python backend development, remote or in Nepal.</p>
  <a class="em" href="mailto:${email}">${email}</a>
  <p class="cta"><button type="button" class="btn solid" data-copy="${email}">${lab('copy', 'Copy address')}</button>${ext('LinkedIn', LI)}${ext('GitHub', GH)}${cv('CV')}</p>
</section>`

/* Landing */
const letters = (w) => [...w].map((c) => `<i>${c}</i>`).join('')
const word = `<span class="w w1" aria-hidden="true"><b>${letters('Sudip')}</b></span><span class="w w2" aria-hidden="true"><b>${letters('Khatri')}</b></span>`
page({
  file: 'index.html', path: '/', cls: 'landing', theme: '#b3193b',
  title: 'Sudip Khatri | AI engineer and Python backend developer',
  desc: 'Sudip Khatri is an AI engineer and Python backend developer in Kathmandu. LLM applications, retrieval systems and the backends behind them, tested and measured.',
  body: `<section class="poster">
  <div class="melt" aria-hidden="true"></div>
  <figure class="photo"><img src="/site/img/bandipur-1400.webp" srcset="/site/img/bandipur-900.webp 900w, /site/img/bandipur-1400.webp 1400w, /site/img/bandipur-2008.webp 2008w" sizes="(max-width:820px),(max-aspect-ratio:6/5) 100vw, 46vw" width="2008" height="3569" alt="Sudip Khatri standing with arms crossed outside the Bandipur Inn, in front of an old wooden door and hibiscus flowers" fetchpriority="high"></figure>
  <canvas class="garden" aria-hidden="true"></canvas>
  <h1 class="name" aria-label="Sudip Khatri">${word}</h1>
  <div class="name over" aria-hidden="true">${word}</div>
  <canvas class="garden front" aria-hidden="true"></canvas>
  <div class="intro">
    <p class="who">AI engineer and Python backend developer</p>
    <p>I build LLM applications and retrieval systems in Kathmandu, then test how well they work.</p>
    <p class="cta">${go('See the work', '/work')}<a class="btn line" href="mailto:${email}">${lab('mail', 'Email me')}</a></p>
    <p class="links">${ext('LinkedIn', LI, 'il')}${ext('GitHub', GH, 'il')}${cv('CV', 'il')}</p>
  </div>
  <div class="field" aria-hidden="true"><p class="ln2"></p><div class="plot"></div><p><b></b> <span></span></p></div>
  <nav class="index" aria-label="Projects" style="--n:${projects.length}">${projects.map((p) => `<a href="/work/${p.slug}" class="p-${p.slug}" data-slug="${p.slug}" data-n="${p.marks.n}" data-fill="${p.marks.fill ?? p.marks.n}" data-shape="${p.marks.shape}" data-big="${p.big}" data-unit="${attr(p.unit)}" data-line="${attr(p.line)}">${p.short}<small>${p.kind}</small></a>`).join('')}</nav>
</section>`,
})

/* Work: one project fills the screen at a time. The card alone should tell someone hiring what it is, why, how well it works and with what. */
const deck = groups.flatMap(([, l]) => l)
const card = (p, i) => {
  const [problem, built, result, stack, closed] = brief[p.slug], x = p.parts[0], code = (p.links || []).find(([t]) => /GitHub/.test(t)), npm = (p.links || []).find(([t]) => /npm/.test(t)), id = 'c-' + p.slug
  return `
  <i class="stop2" id="${p.slug}" style="--i:${i}"></i>
  <article class="card2 ground p-${p.slug}" style="view-transition-name:p-${p.slug}" data-i="${i}" aria-labelledby="${id}">
    <div class="txt">
      <p class="kind">${p.kind}<span class="nth">${i + 1} of ${deck.length}</span></p>
      <h2 id="${id}">${p.name}</h2>
      <p class="what">${p.line}</p>
      <div class="tabs" role="tablist" aria-label="${attr(p.name)}"><button type="button" role="tab" id="${id}-t1" aria-controls="${id}-1" aria-selected="true">At a glance</button><button type="button" role="tab" id="${id}-t2" aria-controls="${id}-2" aria-selected="false" tabindex="-1">How it's built</button></div>
      <div class="panes">
        <dl class="pane on" role="tabpanel" id="${id}-1" aria-labelledby="${id}-t1"><div><dt>Problem</dt><dd>${problem}</dd></div><div><dt>What I ${closed && closed.startsWith('Company') ? 'did' : 'built'}</dt><dd>${built}</dd></div><div><dt>Result</dt><dd>${result}</dd></div></dl>
        <div class="pane" role="tabpanel" id="${id}-2" aria-labelledby="${id}-t2"><ol>${x.steps.map((t) => `<li>${t}</li>`).join('')}</ol><p class="full"><b>Tech stack.</b> ${x.stack}</p></div>
      </div>
      <ul class="chips" aria-label="Main tools">${stack.split(', ').map((t) => `<li>${t}</li>`).join('')}</ul>
      <p class="cta">${go('Read the case study', '/work/' + p.slug)}${code ? `<a class="btn line" href="${code[1]}" target="_blank" rel="noopener">${lab('GitHub', 'Source code')}<span class="sr"> of ${p.name} on GitHub (opens in a new tab)</span></a>` : ''}${npm ? `<a class="btn line" href="${npm[1]}" target="_blank" rel="noopener">${lab('npm', 'npm')}<span class="sr"> package (opens in a new tab)</span></a>` : ''}${closed ? `<span class="shutc">${icon.lock}${closed}</span>` : ''}</p>
    </div>
    <div class="pic">${scenes[p.slug]}</div>
  </article>`
}
page({
  file: 'work.html', path: '/work', cls: 'workpage', theme: '#fffaf4',
  title: 'Work | Sudip Khatri', desc: `${Count} projects by Sudip Khatri. For each one: the problem, what was built, the result, the tech stack and the source code.`,
  body: `<div class="wd">
<nav class="rail" aria-label="Projects on this page"><span class="tab" aria-hidden="true"></span><h1>${Count} projects</h1>${groups.map(([t, l]) => `<p>${t}</p>${l.map((p) => `<a class="p-${p.slug}" href="#${p.slug}"><i></i>${p.short}</a>`).join('')}`).join('')}</nav>
<div class="deck" style="--n:${deck.length}">${deck.map(card).join('')}
</div></div>
${strip('See something you could use?')}
${foot}`,
})

/* Case studies */
const prose = (blocks) => blocks.map((b) => Array.isArray(b) ? `<ul>${b.map((x) => `<li>${x}</li>`).join('')}</ul>` : `<p>${b}</p>`).join('')
const row = (h, inner, cls = '') => `<section class="row ${cls}"><h3>${h}</h3><div class="prose">${inner}</div></section>`
const part = (x, pic) => `
<article class="part">
  ${x.name ? `<header class="row head"><p class="status">${x.status}</p><div><h2>${x.name}</h2><p class="lead">${x.intro}</p></div></header>` : ''}
  <dl class="stats">${x.stats.map(([n, t]) => `<div><dt>${t}</dt><dd${n.length > 7 ? ' class="l"' : ''}>${n}</dd></div>`).join('')}</dl>
  ${row('The problem', prose(x.problem))}
  <section class="flow ground${pic ? ' withpic' : ''}"><h3>How it runs</h3>${pic ? `<div class="pic">${pic}</div>` : ''}<ol style="--n:${x.steps.length}">${x.steps.map((s, i) => `<li style="--i:${i}"><i></i>${s}</li>`).join('')}</ol>${bloom(0, 0, 58, 'rider', 0)}</section>
  ${x.demo ? demo(x.demo) : ''}
  ${row('What I built', prose(x.approach))}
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
    file: `work/${p.slug}.html`, path: `/work/${p.slug}`, cls: `case p-${p.slug}`, theme: palette[p.slug][0],
    title: `${p.name} | Sudip Khatri`, desc: p.lede,
    body: `<header class="cover ground" style="view-transition-name:p-${p.slug}">
  <div class="say"><h1${p.name.length > 14 ? ' class="long"' : ''}>${p.name}</h1><p class="lead">${p.lede}</p>
  ${p.cmd ? `<p class="cmd"><code>${p.cmd}</code><button type="button" data-copy="${p.cmd}">Copy</button></p>` : ''}
  ${p.links ? `<p class="cta">${p.links.map(([t, h]) => ext(t, h)).join('')}</p>` : ''}</div>
  <figure>${canvas(p)}<figcaption>${p.caption}</figcaption></figure>
</header>
<dl class="facts">${p.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
${p.parts.map((x, k) => part(x, k ? '' : scenes[p.slug])).join('')}
<a class="next ground p-${n.slug}" style="view-transition-name:p-${n.slug}" href="/work/${n.slug}"><span>Next project</span><b>${n.name}</b>${canvas(n)}</a>
${strip('Want to talk about this one?')}
${foot}`,
  })
})

/* About */
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const [C, H, R, B, Q, D, M, L, Y, W, S, E, T] = projects.map((p) => p.slug)
const tools = [
  ['Models and retrieval', { LangGraph: [C, R, B, Q], 'Gemini API': [R, B, Q], Ollama: [B, W, E], 'Agent evals': [E], 'Hybrid search': [C, R, Y], 'Reciprocal Rank Fusion': [C, R, Y], Reranking: [C], 'Text to SQL': [B], XGBoost: [B] }],
  ['Backends', { Python: [C, R, B, Q, L, Y, W, S, E, T], PyTorch: [T], FastAPI: [C, R, B, Q], Pydantic: [C, Q], SQLAlchemy: [C, R, B], Starlette: [W], TypeScript: [H, Q, D, M], 'Next.js': [H, Q] }],
  ['Data', { PostgreSQL: [C, H, B], pgvector: [C, B], 'Row-level security': [H], Qdrant: [R], ChromaDB: [Q], 'Drizzle ORM': [H], Redis: [C], NumPy: [Y, W, T] }],
  ['Written by hand', { BM25: [Y], HNSW: [Y], 'Write-ahead log': [L], 'Bloom filters': [L], 'Streaming parser': [W], 'Semantic cache': [W], Transformer: [T], 'KV cache': [T], Tokenizer: [T], 'Linux namespaces': [S], seccomp: [S] }],
  ['Around the code', { Docker: [C, H, R, B, S], 'GitHub Actions': [C, R, L, Y, W, S, E, T], pytest: [L, Y, W, S, E, T], Alembic: [C, R], Docling: [C], 'Tesseract OCR': [B], Caddy: [H], npm: [D, M], Vitest: [D, M] }],
]
const offers = [
  ['hybrid-search', 'Make AI answer from your documents', "It finds the right page, answers from it, and says so when it doesn't know.", '25 of 25', 'test questions found the right page first', [['SocraticRAG', 'socraticrag'], ['Hybrid search', 'hybrid-search']]],
  ['agent-sandbox', 'Let AI act, safely', 'It can query data, run code and use tools, but only inside walls that have been attacked on purpose.', '0 of 30', "attacks changed the bank's database", [['Bank agents', 'bank-agents'], ['Agent sandbox', 'agent-sandbox']]],
  ['hotel-pms', 'Build the backend that holds it up', 'APIs, databases and rules that stay correct when something breaks.', '4,870', 'simulated power cuts, no confirmed write lost', [['LSM engine', 'lsm-engine'], ['Hotel PMS', 'hotel-pms']]],
]
const story = [
  ['2021', '+2 Science', 'Khwopa Higher Secondary School', ''],
  ['2026', 'BSc Computer Science and Information Technology', 'Tribhuvan University, Trinity International College', ''],
  ['Jun to Jul 2026', 'Core IT intern', 'Sanima Bank, 6 weeks', 'Worked with IT operations and networking basics at the bank.'],
  ['Aug to Nov 2026', 'AI Engineering intern', 'Fusemachines Nepal', 'Python and FastAPI services for a system that writes course content: LangGraph workflows, checked output, document retrieval and the link to the LMS. <a href="/work/content-generation-system">Read the case study</a>'],
  ['Dec 2026', 'Six systems from scratch', 'On my own', 'A <a href="/work/lsm-engine">database</a>, a <a href="/work/hybrid-search">search engine</a>, a <a href="/work/llm-gateway">model gateway</a>, a <a href="/work/agent-sandbox">sandbox</a>, an <a href="/work/agent-evals">agent test</a> and a small <a href="/work/llm-from-scratch">language model</a>, to understand what I had been using.'],
  ['Next', 'My first full-time role', 'Maybe with you', '<a href="/contact">Write to me</a>'],
]
page({
  file: 'about.html', path: '/about', cls: 'about', theme: '#d9ecd6',
  title: 'About | Sudip Khatri', desc: 'Sudip Khatri, AI engineer and Python backend developer from Kathmandu. Internships at Fusemachines Nepal and Sanima Bank, BSc CSIT from Tribhuvan University.',
  body: `<section class="me">
  <div class="por" aria-hidden="true"><div><span></span><img src="/site/img/bandipur-1400.webp" srcset="/site/img/bandipur-1400.webp 1400w, /site/img/bandipur-2008.webp 2008w" sizes="(max-width:820px) 150vw, 72vw" width="2008" height="3569" alt=""></div></div>
  ${[['47%', '12%', 74, 'hb', 10], ['43%', '70%', 118, 'pk', -20], ['52%', '86%', 58, 'hb', 40], ['50%', '34%', 34, 'cr', 0], ['94%', '80%', 132, 'hb', 25], ['88%', '93%', 60, 'cr', -30], ['97%', '18%', 64, 'pk', 60]].map(([x, y, z, c, q]) => bloom(x, y, z, c, q)).join('')}
  <div class="hey"><h1>I build AI systems, and the backends that keep them honest.</h1>
  <p class="lead">I'm Sudip, a 23-year-old engineer from Kathmandu. I build LLM applications and the services around them, and I measure how well they work, including where they fail.</p>
  <ul class="quick"><li>Open to full-time work</li><li>Remote or in Nepal</li><li>English and Nepali</li></ul>
  <p class="cta">${go('Get in touch', '/contact')}${cv('Download CV')}</p></div>
</section>
<section class="can" aria-labelledby="cn"><h2 id="cn">What I can do for you</h2><div class="trio">${offers.map(([p, h, t, n, u, l]) => `
  <article class="offer ground p-${p}"><div class="pic">${scenes[p]}</div><h3>${h}</h3><p>${t}</p><p class="proof"><b>${n}</b> ${u}</p><p class="see">See it in ${l.map(([a, b]) => `<a href="/work/${b}">${a}</a>`).join(' and ')}</p></article>`).join('')}
</div></section>
<section class="grow" aria-labelledby="gr"><h2 id="gr">How I got here</h2><div class="trunk"><svg class="vine" aria-hidden="true"></svg><ol>${story.map(([w, h, at, t], i) => `<li>${bloom('50%', '0', 74, ['cr', 'pk', 'hb'][i % 3] + ' bud', i * 40)}<div><p class="when">${w}</p><h3>${h}</h3><p class="at">${at}</p>${t ? `<p>${t}</p>` : ''}</div></li>`).join('')}</ol></div></section>
<section class="kit" aria-labelledby="kt"><h2 id="kt">What I build with, and where</h2>
  <div class="who2" role="group" aria-label="Show the tools used in one project">${projects.map((p) => `<button type="button" class="ground p-${p.slug}" data-p="${p.slug}" aria-pressed="false">${p.short}</button>`).join('')}</div>
  <p class="say2" aria-live="polite">Pick a project to see what it is made of.</p>
  ${tools.map(([h, t]) => `<div class="shelf"><h3>${h}</h3><p>${Object.entries(t).map(([n, u]) => `<span data-u="${u.join(' ')}">${n}</span>`).join(' ')}</p></div>`).join('')}
</section>
${strip('Hiring, or just curious?')}
${foot}`,
})

/* Contact: a postcard. Pick the words, and the visitor's own mail app opens with the letter written. Nothing is sent from this page. */
const pick = (id, label, l) => `<label class="sr" for="${id}">${label}</label><select id="${id}">${l.map((x) => `<option>${x}</option>`).join('')}</select>`
page({
  file: 'contact.html', path: '/contact', cls: 'contact', theme: '#ffd3db',
  title: 'Contact | Sudip Khatri', desc: 'Contact Sudip Khatri, AI engineer and Python backend developer in Kathmandu, looking for a first full-time role.',
  body: `<section class="post">
  ${[['-9%', '46%', 240, 'hb', 10], ['-3%', '88%', 130, 'pk', -30], ['95%', '30%', 210, 'pk', 20], ['4%', '9%', 84, 'hb', 60], ['98%', '40%', 96, 'cr', 0], ['95%', '88%', 170, 'hb', -15], ['86%', '96%', 74, 'cr', 40], ['2%', '58%', 60, 'cr', 25]].map(([x, y, z, c, q]) => bloom(x, y, z, c, q)).join('')}
  <header><h1>Send me a postcard.</h1><p class="lead">I'm looking for my first full-time role in AI engineering or Python backend development, remote or in Nepal.</p></header>
  <div class="pcw"><form class="pcard" data-to="${email}">
    <div class="msg"><p>Hi Sudip,</p>
      <p>I'm ${pick('w1', 'Who you are', ['hiring', 'building something', 'just curious'])} and I'd like to talk about ${pick('w2', 'What it is about', ['a full-time role', 'an internship', 'a freelance project', 'one of your projects'])}<span class="wh">. It would be ${pick('w3', 'Where', ['remote', 'in Nepal', 'part remote'])}</span>.</p>
      <p class="from"><label for="w4">From</label> <input id="w4" type="text" autocomplete="name" placeholder="your name"></p>
      <p class="cta"><button type="submit" class="btn solid">${lab('mail', 'Open in my mail app')}</button><button type="button" class="btn line" data-letter>${lab('copy', 'Copy the text')}</button></p>
    </div>
    <div class="adr">
      <div class="stamp" aria-hidden="true"><img src="/site/img/bandipur-900.webp" alt="" width="900" height="1600"></div>
      <svg class="mark" viewBox="0 0 210 110" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="55" cy="55" r="50"/><circle cx="55" cy="55" r="33"/><path d="M112 30q12-9 24 0t24 0 24 0 24 0M112 47q12-9 24 0t24 0 24 0 24 0M112 64q12-9 24 0t24 0 24 0 24 0M112 81q12-9 24 0t24 0 24 0 24 0"/></g><path id="arc" d="M14.500 55a40.500 40.500 0 1 1 81 0" fill="none"/><text class="ring2"><textPath href="#arc" startOffset="50%" text-anchor="middle">Kathmandu</textPath></text><text x="55" y="53" text-anchor="middle" class="tm" data-clock></text><text x="55" y="69" text-anchor="middle" class="dt" data-date></text></svg>
      <address><span>Sudip Khatri</span><a href="mailto:${email}">${email}</a><span>Kathmandu, Nepal</span></address>
    </div>
  </form></div>
  <p class="else"><span>Or find me here</span>${ext('LinkedIn', LI, 'il')}${ext('GitHub', GH, 'il')}${cv('CV', 'il')}<button type="button" class="il" data-copy="${email}">${lab('copy', 'Copy my address')}</button></p>
</section>`,
})

writeFileSync(new URL('scenes.css', out), Object.entries(palette).map(([k, [g, t, m]]) => `.p-${k}{--g:${g};--t:${t};--m:${m}}`).join('\n') + '\n' + sceneCss)
writeFileSync(new URL('scenes.js', out), 'window.scenes=' + JSON.stringify(scenes))
writeFileSync(new URL('icon.svg', out), flower.replace('<svg class="fl"', '<svg xmlns="http://www.w3.org/2000/svg" fill="#b3193b"'))
console.log('build-site: wrote', projects.length + 4, 'pages')
