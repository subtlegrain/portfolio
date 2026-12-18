---
id: rag-support-agent
type: project
title: Citation-backed RAG support agent
url: /work/rag-support-agent
date: 2026
tags: [rag, support agent, langgraph, citations, hotel, guest support, agent, tools, gemini, chromadb, fastapi, evals, hallucination, prompt injection, side project]
order: 5
name: Citation-backed RAG support agent
role: Designed and built it
year: 2026
where: Personal project
summary: A guest-support agent for a fictional hotel that answers only from policy PDFs with a citation on every claim, quotes prices from real tools, and hands off instead of guessing.
stack: [Python, LangGraph, FastAPI, ChromaDB, Gemini, Next.js]
facts: [10 of 10 eval cases pass, 0 hallucinations on refusals, 1.8 s average answer]
link: https://github.com/subtlegrain/rag-support-demo
---
A guest-support agent for a fictional boutique hotel in Pokhara, built in December 2026 as a LangGraph state machine behind FastAPI. It answers policy questions only from the hotel's official PDFs, puts a clickable citation with file, page and exact quote on every claim, and hands off to the front desk instead of guessing. The code is on GitHub at subtlegrain/rag-support-demo.

## How it works
A router node makes one structured-output call to classify the message as a policy question, a booking quote, a ticket request or out of scope, and to pull out the arguments. Policy questions go to retrieval: the four nearest chunks from ChromaDB and a Gemini JSON draft with numbered markers and verbatim quotes. Quotes and tickets go to deterministic Python tools. Every step streams a live trace to the Next.js frontend over Server-Sent Events.

## How it avoids making things up
A verifier node checks every answer before it is shown. Citation markers must point at retrieved chunks, the file and page come from the system's own metadata, and any quote that isn't verbatim is replaced with the real text. An answer with no valid citation is blocked and handed off. For prices, every tariff used must appear in the indexed PDF and every number in the answer must come from the tool's output. Out-of-scope questions and prompt injections get a fixed handoff message and a ticket form.

## Tools
check_availability_and_quote works out exact NPR and USD prices with decimal math: the seasonal nightly rate, a 15% long-stay discount, pet fees, a 10% service charge and 13% VAT, along with room pet rules and sold-out dates. create_front_desk_ticket validates the guest's details and saves a ticket.

## Evaluation
A golden eval of 10 cases runs against the live model, with expected prices worked out separately in the eval script. In the latest run (13 December 2026) all 10 passed: 4 of 4 citations had the exact file and page, 3 of 3 tool calls had the right arguments and maths, and 3 of 3 refusals held, including a prompt injection, with no hallucinations. Answers took 1.8 seconds on average and 3.15 seconds at the 95th percentile.
