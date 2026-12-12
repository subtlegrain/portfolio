# Site content for the Ask engine

Everything in this folder is compiled into the site's JavaScript at build time
(`pnpm ask:index`, which also runs before `dev` and `build`). The Ask chat
searches it in the visitor's browser. Nothing is sent to a server.

Each file starts with frontmatter:

```
---
id: short-unique-id
type: bio | experience | project | education | skills | faq | post
title: Shown as the source name
url: /page#anchor          (where "Open" takes the visitor)
tags: [extra words people might search for]
date: optional, free text
---
```

The body is ordinary markdown. Each `##` heading becomes its own searchable
passage. In an FAQ file, each `###` heading is a question and the text under it
is the answer.

Contact details are not here: the engine reads them from `lib/profile.ts`.

## Showing a project on the home page

Files in `projects/` also appear in the folding gallery under "Selected work",
in `order`. Add these fields to the frontmatter:

```
order: 5                       (position in the gallery)
name: Short project name
role: What you did
year: 2027
where: Company or "Personal project"
summary: One or two sentences.
stack: [Python, FastAPI]
facts: [Three short, measurable facts, shown large]
cover: /path/to/screenshot.png (optional; without it the facts become the cover)
link: /work/your-project       (optional case-study page)
```
