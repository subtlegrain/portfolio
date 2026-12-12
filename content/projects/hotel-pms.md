---
id: hotel-pms
type: project
title: Hotel PMS for Nepal
url: /work/hotel-pms
date: 2026
tags: [hotel, pms, property management, hotel software, nepal, postgresql, rls, multi-tenant, nextjs, typescript, check-in, ledger, encryption, side project]
order: 2
name: Hotel PMS for Nepal
role: Designed and built it
year: 2026
where: Personal project
summary: Multi-tenant hotel software where the database enforces the rules: row-level security per hotel, idempotent commands, an append-only ledger and encrypted guest data.
stack: [TypeScript, Next.js, PostgreSQL, Drizzle, Better Auth, Docker]
facts: [563 unit and database tests, 18 SQL migrations, 0 double bookings by constraint]
cover: /blog/hotel-pms/check-in-to-check-out.gif
link: /work/hotel-pms
---
A multi-tenant property management system for independent hotels in Nepal that I designed and built in late 2026: rooms board, check-in, immigration details for foreign guests, charges, payments, check-out, housekeeping, bookings and a 3D view of the building. It is paused while I work on AI engineering.

## Reliability
Each hotel's data is isolated by PostgreSQL row-level security, enabled and forced. Every change is a validated command with an idempotency key and an expected version, money is an append-only ledger in paisa, double booking is refused by a database exclusion constraint, and passport details are encrypted with a per-hotel key. About 560 unit and database tests, including cross-tenant ones.

## Stack
Next.js 16, React 19, TypeScript, PostgreSQL 17 with Drizzle ORM, Better Auth with TOTP, Zod, Three.js, Docker and Caddy.

## How it was built
I wrote the rules and made the product decisions, and built it with AI coding agents working under those rules, with an independent reviewer agent checking every change before it was merged.
