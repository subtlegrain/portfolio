/** Shared types for the Ask engine. */

export type PassageType = 'bio' | 'experience' | 'project' | 'education' | 'skills' | 'faq' | 'contact'

/** One searchable passage, as compiled from content/*.md or generated from lib/profile.ts. */
export type SourcePassage = {
  id: string
  docId: string
  type: PassageType
  title: string
  section: string | null
  url: string
  tags: string[]
  date?: string
  text: string
}

export type Token = { surface: string; stem: string; pos: number }

export type QueryTerm = {
  stem: string
  /** How much this term counts: 1 for typed words, less for synonyms, corrections and prefixes. */
  weight: number
  from: string
  via: 'typed' | 'corrected' | 'prefix' | 'concept'
}

export type Hit = {
  passage: SourcePassage
  score: number
  parts: { bm25: number; proximity: number; coverage: number; prior: number }
  matched: string[]
}

export type Intent =
  | 'greeting' | 'howareyou' | 'thanks' | 'bye' | 'interest' | 'salary' | 'contact' | 'location' | 'languages'
  | 'about' | 'pitch' | 'hire' | 'experience' | 'education' | 'skill_check' | 'skills' | 'projects' | 'cv'
  | 'engine' | 'search'

export type Entities = {
  company?: 'fusemachines' | 'sanima'
  tech?: string
}

export type Action = { label: string; href: string; kind: 'email' | 'link' | 'download' }

export type Answer = {
  intent: Intent
  kind: 'direct' | 'passages' | 'smalltalk' | 'unsure'
  /** The reply as light markdown: paragraphs, "- " bullets and **bold**. Shown word by word. */
  text: string
  actions: Action[]
  sources: { id: string; title: string; section: string | null; url: string }[]
  followups: string[]
  /** 0 to 1. Below about 0.45 the engine says it isn't sure. */
  confidence: number
  /** The passages this answer rests on, for a language model to rephrase from. */
  context: string[]
  /** True when the exact wording matters (an unlisted skill), so a model must not rephrase it. */
  locked?: boolean
  trace: Trace
}

export type Trace = {
  ms: number
  query: string
  tokens: { surface: string; stem: string; note?: string }[]
  expansions: { term: string; from: string; via: QueryTerm['via']; weight: number }[]
  intents: { intent: Intent; score: number }[]
  entities: Entities
  carried: string[]
  hits: { id: string; title: string; score: number; parts: Hit['parts'] }[]
  passages: number
  vocabulary: number
}

/** What the chat remembers between messages. */
export type AskContext = {
  intent?: Intent
  entities?: Entities
  history?: string[]
}
