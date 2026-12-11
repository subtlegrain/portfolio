---
id: post-hotel-pms
type: post
title: Building a hotel PMS for Nepal
url: /blog/building-a-hotel-pms-for-nepal
date: 2026-12-11
summary: Three weeks, nearly 400 commits and about 560 tests. How a demo became a multi-tenant hotel system with row-level security, an append-only ledger and encrypted guest data, and why I paused it.
tags: [hotel, pms, postgresql, row level security, rls, multi-tenant, idempotency, ledger, encryption, reliability, ai agents, nextjs, blog, post, writing]
---
Most small hotels in Pokhara run on a paper register, a calculator and a WhatsApp group. Foreign guests' passport details are copied by hand for the tourist police. Advances are written on the back of a receipt. At check-out someone adds it all up again.

I wanted to build the system those hotels would actually use: a rooms board on one screen, check-in in under a minute, a bill that is always right. Since it would hold other people's money and passport numbers, I also wanted to build it the way serious systems are built.

This post covers what that meant in practice.

![Check-in to check-out](/blog/hotel-pms/check-in-to-check-out.gif)

## From demo to system

The project started on 21 Nov 2026 as a demo: Next.js, a SQLite file, and a browser that sent the **whole hotel state** back to the server on every click. It looked finished. An audit showed otherwise:
- any staff member could change anything;
- the tenant id came from a request header;
- money was stored as decimal rupees;
- "delete" really deleted.

So I wrote rules before writing more features. These are the non-negotiables from the project's `AGENTS.md`, cut down:

1. Tenant, user and role come **only** from the server-side session.
2. Authorization is deny-by-default: every command maps to one capability.
3. No endpoint accepts a state snapshot. Mutations are explicit commands with a schema, an idempotency key and an expected version.
4. Every tenant table has row-level security, enabled **and forced**.
5. Money is integer minor units. Folios are an append-only ledger.
6. Guest personal data is encrypted with per-tenant keys.

Then the work was to rebuild feature by feature until the code obeyed them. Stays, charges, payments, bookings and housekeeping now do; a few back-office features still use the old route. Five decisions did most of the work.

## 1. Let the database enforce tenancy

Filtering by `tenant_id` in application code works until someone forgets a `WHERE`. In PostgreSQL, row-level security makes the database refuse instead. Every request runs in a transaction that sets the hotel first:

```ts
return db.transaction(async (tx) => {
  await tx.execute(sql`select set_config('app.tenant_id', ${tenantId}, true)`)
  return fn(tx)
})
```

The `true` makes the setting transaction-local, so a pooled connection never carries one hotel's id into the next request.

Every policy compares `tenant_id` with that setting. The tables use `FORCE ROW LEVEL SECURITY`, so even their owner is filtered. The runtime database role has no `BYPASSRLS`. Tests sign in as hotel A and try to read hotel B's rows; they must get nothing back.

![The rooms board: every room, its guest and what is due](/blog/hotel-pms/01-rooms-board.png)

## 2. Make every command safe to send twice

Hotel Wi-Fi drops. People double-click. With a snapshot API, both lead to corrupted state. Each command now carries a `commandId` generated in the browser, and the event table has:

```sql
UNIQUE (tenant_id, command_id)
```

A retried check-in finds its own earlier event and returns the same result without writing anything.

Commands on existing records also carry the record's **version**. If another desk changed the stay in the meantime, the command is refused with "this changed, reload", rather than silently overwriting.

## 3. Money is a ledger, not a number

The bill is never stored as a total. Payments, refunds and transfers are rows in an append-only ledger, in integer paisa with a currency code. A mistaken payment is never edited or deleted: a manager posts a *reversing* entry that points to the original. A trigger refuses everything else:

```sql
RAISE EXCEPTION 'public.% is append-only: % is not allowed', TG_TABLE_NAME, TG_OP
```

The same pattern protects the audit log. Audit rows are written in the same transaction as the change they describe, so there is never a change without its audit row, or the reverse.

## 4. Double booking: let a constraint say no

Two receptionists, one room, the same night. Instead of checking availability in code and hoping no one races me, the database refuses overlapping stays:

```sql
CONSTRAINT room_periods_no_overlap EXCLUDE USING gist (
  tenant_id WITH =, property_id WITH =, room_ref WITH =, period WITH &&
) WHERE (active)
```

`period` is a half-open time range, so a check-out at noon and a check-in at noon don't clash. On top of that, opening a check-in sheet "claims" the room for a few minutes, so the second receptionist sees *"Sita is checking in this room"* before typing anything.

![The check-out bill, worked out by the server in paisa](/blog/hotel-pms/04-check-out-bill.png)

## 5. Encrypt what you would not want leaked

Passport numbers and visa details are encrypted in the application with AES-256-GCM before they reach the database. Each hotel has its own data key, stored only *wrapped* by a master key (envelope encryption). The hotel id is bound into each ciphertext as associated data, so a row copied to another hotel will not decrypt.

The master key lives in the server's environment. The production server **refuses to start** without a valid one, which is much better than discovering it at the first check-in. A managed KMS can replace it later behind the same interface.

![Immigration details for a foreign guest, encrypted before they reach the database](/blog/hotel-pms/03-immigration-details.png)

## Working with AI coding agents

Most of the code was written with AI coding agents, under the rules above, in a repository with:
- an `AGENTS.md` that the agent reads before every task;
- a decisions log (`docs/decisions.md`) where every product choice is recorded with the owner's words and a date;
- a separate **reviewer agent** that sees only the branch and what the change was meant to do, never the author's reasoning, and returns PASS or a list of problems.

Three things I learned:

- **Rules beat prompts.** "Never accept a snapshot" in a file the agent reads every time did more than any clever instruction in a chat.
- **An independent reviewer catches real bugs.** On the final pilot branch it found that my hotel-setup tool could leave a half-created hotel behind if a password was too short. The fix was to validate everything first and make the rest a single transaction.
- **"It works" needs evidence.** The rule was: never claim something works without running it, and show the output. That is how I found that the clock in Docker on my Mac had drifted 25 minutes. Check-ins would have been stamped with the wrong time.

## Piloting with no budget

The plan was a small VPS. Then reality: no money for a server and no PC at the hotel. The final setup was the app on my laptop, with PostgreSQL in Docker, exposed through a free Cloudflare tunnel. The app listens only on localhost and trusts only Cloudflare's client-IP header. A start script refuses to run if Docker's clock has drifted.

The end-to-end test on that setup worked: sign-in with TOTP, check-in, immigration details, payment, check-out. But a laptop is not a server. When I moved from Pokhara to Kathmandu for an AI internship, I paused the project rather than run a hotel on a machine I carry around.

## What I'd do next

- Finish moving the last features (rooms layout, staff, settings) from SQLite into PostgreSQL, so the app can run on free serverless hosting.
- VAT and service charge on the bill, and numbered invoices, once an accountant signs off on the rules.
- In-app onboarding and staff management, plus password reset by email.
- Replace the server-held master key with a managed KMS.

## Takeaways

- Put invariants where they can't be skipped: constraints, RLS and triggers outlive any code path.
- Design every write to be safe to retry. Networks will retry for you.
- Never store a total you can compute from a ledger.
- Make the system refuse loudly at start-up, not quietly at the worst moment.
- With AI agents, the leverage is in the rules and the review, not in the prompt.

The repository has a one-command demo (`pnpm demo`), screenshots and the full decision log.
