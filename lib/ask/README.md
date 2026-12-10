# Ask: a chat about my work that runs in the browser

The Ask chat (⌘K / Ctrl+K on every page, and `/ask`) answers questions about my
work without a server, an API or a language model. Everything runs in the
visitor's browser from data bundled into the site. Replies are written out word
by word like a chat, but they are retrieved, not generated, so they can't invent facts.

## Pipeline

1. **Content**: `content/**/*.md` (bio, experience, projects, FAQ) is compiled
   by `scripts/build-ask-index.mjs` into `corpus.generated.ts`, one passage per
   `##` section. Contact details come from `lib/profile.ts`.
2. **Text** (`text.ts`): normalisation (accents, Devanagari digits, "next.js",
   "e-sewa"), tokenising, a light stemmer, stop words in English and romanised
   Nepali, Damerau-Levenshtein distance, and money parsing ("25k", "20 hajar", "1 lakh").
3. **Lexicon** (`lexicon.ts`): concept groups, so "internship", "worked" and
   "company" all reach experience; companies; and every technology with evidence
   of where I used it, or an honest "not listed".
4. **Index** (`search.ts`): an inverted index with BM25F over title, tags and
   text, a proximity bonus from the smallest window covering the query's words,
   query-coverage weighting, typo correction against the index's own vocabulary,
   and prefix completion for search-as-you-type.
5. **Intents** (`intents.ts`): weighted patterns plus concept evidence pick what
   is being asked (skill check, experience, a project detail…), entities say what
   it's about, and follow-ups ("and Django?") carry the topic over.
6. **Answers** (`engine.ts`): direct answers built from data for common intents,
   otherwise the best sentences from the top passages (with redundancy removed)
   and their sources. Below a confidence threshold it says it doesn't know and
   offers to email the question to me. Every answer carries a trace of how it was found.

## Quality

`pnpm ask:eval` runs 49 realistic questions (typos, follow-ups, CGS details,
skills I must not claim, off-topic questions) and fails if intent accuracy, source
accuracy or answer facts drop below the bar, or if it makes any false claim.
