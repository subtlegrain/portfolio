/** Shared types for the Ask engine. */

export type PassageType =
  | 'bio' | 'experience' | 'project' | 'education' | 'skills' | 'studio' | 'faq'
  | 'package' | 'care' | 'industry' | 'contact' | 'offer'

export type Audience = 'clients' | 'employers' | 'both'

/** One searchable passage, as compiled from content/*.md or generated from lib data. */
export type SourcePassage = {
  id: string
  docId: string
  type: PassageType
  title: string
  section: string | null
  url: string
  audience: Audience
  tags: string[]
  date?: string
  text: string
}

export type Token = {
  /** The word as typed, normalised (lowercase, no accents). */
  surface: string
  /** The stemmed form used for matching. */
  stem: string
  /** Word position in its field, for proximity scoring. */
  pos: number
}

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
  | 'greeting' | 'thanks' | 'bye'
  | 'price' | 'extras' | 'google' | 'compare' | 'recommend' | 'timeline' | 'payment' | 'ownership' | 'care' | 'offer'
  | 'contact' | 'location' | 'languages' | 'process' | 'industry' | 'work'
  | 'about' | 'pitch' | 'hire' | 'experience' | 'education' | 'skill_check' | 'skills' | 'projects' | 'cv'
  | 'engine' | 'search'

export type PackageName = 'Starter' | 'Business' | 'Signature'
export type IndustryName = 'hotels' | 'cafes' | 'treks'

export type Entities = {
  package?: PackageName
  packages: PackageName[]
  industry?: IndustryName
  bakery?: boolean
  company?: 'fusemachines' | 'sanima'
  tech?: string
  budget?: number
}

export type Action = { label: string; href: string; kind: 'whatsapp' | 'email' | 'tel' | 'link' | 'download' }

export type Answer = {
  intent: Intent
  kind: 'direct' | 'passages' | 'smalltalk' | 'unsure'
  /** Short paragraphs. Shown with the question's words highlighted. */
  paragraphs: string[]
  bullets?: string[]
  facts?: { label: string; value: string }[]
  table?: { head: string[]; rows: string[][]; caption: string }
  actions: Action[]
  sources: { id: string; title: string; section: string | null; url: string }[]
  followups: string[]
  /** 0 to 1. Below about 0.35 the UI says it isn't sure. */
  confidence: number
  highlight: string[]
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

export type AskContext = {
  audience: 'clients' | 'employers'
  intent?: Intent
  entities?: Entities
  /** The last few questions, newest last. */
  history?: string[]
}
