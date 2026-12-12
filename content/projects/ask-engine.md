---
id: ask-engine
type: project
title: Ask, the chat on this site
url: /work/ask
date: 2026
tags: [ask, chat, search, this site, chatbot, nlp, bm25, how does this work, engine, assistant, bot, offline, retrieval]
order: 3
name: Ask, a retrieval engine
role: Wrote it from scratch
year: 2026
where: This site
summary: A search-and-answer engine that runs in the browser with no model, so it cites its sources or admits it doesn't know. Graded on every build.
stack: [TypeScript, BM25F, Information retrieval]
facts: [100% on 49 eval questions, Under 1 ms median answer, 0 server calls]
cover: /projects/ask.png
link: /work/ask
---
Ask is the chat on this site. I wrote its retrieval and answering engine from scratch in TypeScript, and it runs entirely in your browser: no server, no API and no language model. Your messages never leave your device.

## How it works
This site's content is written as markdown files and compiled into the page when the site is built. When you send a message, the engine normalises the text, stems words, expands synonyms and corrects typos against its own vocabulary. It ranks passages with BM25F across titles, tags and text, adds a bonus when your words appear close together, and works out what you're asking, such as a skill check, my experience or a project detail.

## How it answers
For experience, skills, education and contact details it answers from structured data, so it can't drift from the site. For anything else it picks the best sentences from the best passages and cites them. It remembers the topic, so "and Django?" follows on from "Do you know LangGraph?". The answer is written out word by word like a chat, but it is retrieved, not generated, so it can't make things up: if the content doesn't cover something, it says so.

## Why build it this way
It costs nothing to run, answers in under a millisecond, and every answer can show exactly how it was found.
