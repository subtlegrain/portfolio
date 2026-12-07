---
id: cgs
type: project
title: Content Generation System (CGS)
url: /about
audience: employers
date: 2026, at Fusemachines Nepal
tags: [cgs, content generation, course, lms, rag, retrieval, langgraph, agent, agents, pipeline, case study, architecture, pgvector, embeddings, hybrid search]
---
The Content Generation System is an asynchronous backend that turns an instructor's requirements and reference material into course content. I worked on it as an AI Engineering intern at Fusemachines Nepal.

## How it generates content
The flow goes from the instructor's brief and PDFs, to ingestion and retrieval, lesson planning, writing and validation, review and revision, and finally rendering into the LMS.

## Stack
Python 3.12, FastAPI, Pydantic V2, SQLAlchemy 2 and Alembic for the API. LangGraph for stateful agent workflows with PostgreSQL-backed checkpoints. PostgreSQL 16 with pgvector for 768-dimensional embeddings and an HNSW index. Docling and pypdfium2 for document processing. Redis, Docker and GitHub Actions around it.

## Two execution paths
Pipeline A is the production LMS authoring path: an asynchronous in-process task that extracts PDF text with pypdfium2, calls the LLM and returns TipTap HTML that the client polls for. Pipeline B is a separate LangGraph course-agent workflow with clarification, outline review, parallel lesson generation, human review and retries. The active LMS authoring UI does not call Pipeline B.

## Lesson stages in the course agent
Preflight, optional web research, blueprint, writing, quiz audit, critic, revision when required, quality validation and rendering.

## Hybrid retrieval
Retrieval runs two paths and fuses them. Dense retrieval embeds the query and searches pgvector with cosine distance over an HNSW index. Sparse retrieval uses PostgreSQL full-text search with a GIN index and ts_rank_cd ranking, not BM25. Reciprocal Rank Fusion with k = 60 combines the two lists, with optional cross-encoder reranking.

## Document ingestion
Uploaded documents go through Docling layout processing, heading-aware HybridChunking into token-bounded chunks of about 512 tokens with heading paths, then embedding into PostgreSQL with pgvector. This ingestion subsystem is implemented but not wired into the active LMS authoring workflow.

## My role
I contributed to backend and AI workflow engineering. I did not build or own the whole system, and the code is private to the company. The case study at /about covers the architecture in detail, including what is implemented, partial or proposed.
