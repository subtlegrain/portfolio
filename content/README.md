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
