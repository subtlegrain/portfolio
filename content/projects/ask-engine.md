---
id: ask-engine
type: project
title: The Ask box on this site
url: /ask
audience: both
date: 2026
tags: [ask, search, this site, chatbot, nlp, bm25, how does this work, how does search work, engine, assistant, bot, ai, offline]
---
The Ask box on this site is a search and question-answering engine I wrote in TypeScript. It runs entirely in your browser: no server, no API and no language model. Your question never leaves your device.

## How it works
The site's content is written as markdown files and compiled into the page's JavaScript when the site is built. When you ask something, the engine normalises the text, strips accents, stems words and expands synonyms, including romanised Nepali such as "kati" and "paisa". It corrects typos against its own vocabulary, ranks passages with BM25F plus a bonus when your words appear close together, and recognises what you're asking for, such as a price, a timeline or a skill.

## How it answers
For prices, packages, timelines, contact details and skills it answers from the same data the pages use, so the answer can't drift from the site. For anything else it picks the best sentences from the best passages and links each one to its source. It remembers the topic, so "and Signature?" or "how long does it take?" follow on from your last question. Every answer can show exactly how it was found.

## Why build it this way
It costs nothing to run, answers in about a millisecond, works on slow mobile data once the page has loaded, and can't make things up: if the content doesn't say it, the engine says so and offers to send your question to me on WhatsApp.
