/**
 * What the engine knows about words: concept groups (so "internship", "worked"
 * and "company" all reach experience), companies, and every technology with
 * honest evidence of where I used it, or a plain "not listed".
 */
import { stem } from './text.ts'

/**
 * Concept groups. Any word in a group also adds a hidden `~group` token, in
 * the index and in questions, so a question can match a passage that uses a
 * different word for the same idea.
 */
export const CONCEPTS: Record<string, string[]> = {
  contact: ['contact', 'reach', 'email', 'message', 'dm', 'meet', 'meeting', 'talk', 'linkedin', 'github', 'call', 'phone'],
  job: ['job', 'jobs', 'hire', 'hiring', 'role', 'roles', 'position', 'vacancy', 'opening', 'employ', 'employment', 'career', 'recruit', 'recruiting', 'recruiter', 'candidate', 'junior', 'fulltime', 'remote', 'internship'],
  experience: ['experience', 'experiences', 'worked', 'internship', 'internships', 'intern', 'company', 'companies', 'employer', 'employers', 'previous', 'history'],
  education: ['education', 'degree', 'university', 'college', 'study', 'studied', 'graduate', 'graduated', 'graduation', 'school', 'bsc', 'csit', 'bachelor', 'bachelors', 'qualification', 'academic', 'gpa', 'percentage', 'marks', 'plustwo'],
  skill: ['skill', 'skills', 'stack', 'tools', 'tool', 'technologies', 'technology', 'tech', 'familiar', 'proficient', 'expertise', 'expert', 'capabilities', 'framework', 'frameworks'],
  project: ['project', 'projects', 'built', 'portfolio', 'example', 'examples', 'case', 'system'],
  ai: ['ai', 'llm', 'llms', 'gpt', 'chatgpt', 'genai', 'generative', 'ml', 'nlp', 'gemini', 'openai', 'model', 'models', 'agent', 'agents', 'agentic'],
  retrieval: ['rag', 'retrieval', 'embedding', 'embeddings', 'vector', 'vectors', 'pgvector', 'semantic', 'hybrid', 'rerank', 'reranking', 'chunking', 'chunk', 'chunks', 'rrf', 'bm25', 'hnsw', 'search'],
  security: ['secure', 'secured', 'security', 'safe', 'safety', 'protect', 'protected', 'protection', 'isolation', 'isolated', 'tenant', 'tenants', 'multitenant', 'rls', 'encrypt', 'encrypted', 'encryption', 'permission', 'permissions', 'access'],
  location: ['where', 'location', 'located', 'based', 'kathmandu', 'nepal', 'city', 'live', 'from'],
}

/** stem → concept names, built once. Exact surface words are checked too. */
export const conceptOf: Map<string, string[]> = (() => {
  const m = new Map<string, string[]>()
  for (const [concept, words] of Object.entries(CONCEPTS)) {
    for (const w of words) {
      for (const key of new Set([w, stem(w)])) {
        const list = m.get(key) ?? []
        if (!list.includes(concept)) list.push(concept)
        m.set(key, list)
      }
    }
  }
  return m
})()

export const COMPANY_WORDS: Record<string, 'fusemachines' | 'sanima'> = {
  fusemachines: 'fusemachines', fusemachine: 'fusemachines', fuse: 'fusemachines',
  sanima: 'sanima', bank: 'sanima', banking: 'sanima',
}

export type Tech = {
  label: string
  aliases: string[]
  /** Evidence in my own words, or null when it isn't something I've listed. */
  evidence: string | null
  sources: string[]
  /** For techs I haven't listed: the closest thing I have worked with. */
  nearest?: string
  /** A custom reply for something I don't do, when the generic one reads badly. */
  notListed?: string
}

const ai = 'I worked on LLM integration with structured generation and validation on the Content Generation System at Fusemachines, and built a Gemini cover-letter generator at Sanima Bank.'
const cgsStack = (thing: string) => `${thing} is part of the Content Generation System stack at Fusemachines, and I worked in that codebase as an intern in AI engineering.`
const web = 'This site is built with Next.js, React and TypeScript and hosted on Vercel.'

export const TECHS: Tech[] = [
  { label: 'Python', aliases: ['python', 'py'], evidence: 'Python is my main language: the FastAPI services on the Content Generation System at Fusemachines, and the Gemini cover-letter generator at Sanima Bank.', sources: ['fusemachines', 'skills'] },
  { label: 'FastAPI', aliases: ['fastapi', 'api', 'apis'], evidence: 'The Content Generation System at Fusemachines is an asynchronous FastAPI backend, and I worked on its Python services and REST APIs.', sources: ['fusemachines', 'cgs'] },
  { label: 'LangGraph', aliases: ['langgraph', 'agent', 'agents', 'agentic', 'orchestration'], evidence: 'I worked on LangGraph workflows on the Content Generation System: a stateful course-agent graph with clarification, outline review, parallel lesson generation and PostgreSQL-backed checkpoints.', sources: ['cgs', 'fusemachines'] },
  { label: 'LLMs', aliases: ['llm', 'llms', 'gpt', 'openai', 'chatgpt', 'genai', 'generative', 'prompt', 'prompting', 'prompts'], evidence: ai, sources: ['fusemachines', 'sanima'] },
  { label: 'Gemini', aliases: ['gemini'], evidence: 'I built the cover-letter generator at Sanima Bank on the Gemini API, and the Content Generation System supports Gemini-compatible endpoints.', sources: ['sanima', 'cover-letter'] },
  { label: 'RAG and retrieval', aliases: ['rag', 'retrieval', 'embedding', 'embeddings', 'vector', 'vectors', 'semantic', 'hybrid', 'rerank', 'reranking', 'rrf', 'hnsw', 'chunking'], evidence: 'On the Content Generation System I worked with document ingestion and retrieval: pgvector embeddings with an HNSW index, PostgreSQL full-text search, and Reciprocal Rank Fusion to combine the two.', sources: ['cgs', 'skills'] },
  { label: 'pgvector', aliases: ['pgvector'], evidence: 'The Content Generation System stores 768-dimensional embeddings in PostgreSQL with pgvector and searches them with an HNSW index and cosine distance.', sources: ['cgs'] },
  { label: 'PostgreSQL', aliases: ['postgresql', 'sql', 'database', 'databases', 'db'], evidence: 'PostgreSQL 16 is the main database of the Content Generation System: application data, document chunks, vectors and LangGraph checkpoints.', sources: ['cgs', 'skills'] },
  { label: 'SQLAlchemy', aliases: ['sqlalchemy', 'orm'], evidence: cgsStack('SQLAlchemy 2'), sources: ['cgs', 'skills'] },
  { label: 'Pydantic', aliases: ['pydantic'], evidence: 'Pydantic V2 handles schemas and validation in the Content Generation System, including structured LLM output.', sources: ['cgs', 'skills'] },
  { label: 'Docker', aliases: ['docker', 'container', 'containers', 'compose'], evidence: cgsStack('Docker and Docker Compose'), sources: ['cgs'] },
  { label: 'Redis', aliases: ['redis'], evidence: cgsStack('Redis, used for optional temporary state,'), sources: ['cgs'] },
  { label: 'Alembic', aliases: ['alembic', 'migration', 'migrations'], evidence: cgsStack('Alembic'), sources: ['cgs'] },
  { label: 'GitHub Actions', aliases: ['ci', 'cd', 'cicd', 'actions'], evidence: cgsStack('GitHub Actions'), sources: ['cgs'] },
  { label: 'Git and GitHub', aliases: ['git', 'github'], evidence: 'Yes, every day. My code is on GitHub at github.com/subtlegrain.', sources: ['skills'] },
  { label: 'Docling', aliases: ['docling', 'ocr', 'pypdfium2'], evidence: 'The Content Generation System ingests documents with Docling and pypdfium2, and my Sanima Bank cover-letter generator reads PDF CVs.', sources: ['cgs', 'cover-letter'] },
  { label: 'NLP and search', aliases: ['nlp', 'bm25', 'tfidf', 'tokenization', 'stemming', 'searchengine'], evidence: 'I wrote the retrieval and answering engine behind the chat on this site: tokenising, stemming, synonyms, typo correction, BM25F ranking and intent detection, all running in the browser.', sources: ['ask-engine'] },
  { label: 'Next.js and React', aliases: ['nextjs', 'react', 'reactjs', 'frontend'], evidence: web, sources: ['skills'] },
  { label: 'TypeScript and JavaScript', aliases: ['typescript', 'ts', 'javascript', 'js', 'html', 'css'], evidence: `${web} The chat engine you're talking to right now is written in TypeScript.`, sources: ['skills', 'ask-engine'] },
  { label: 'Vercel', aliases: ['vercel'], evidence: web, sources: ['skills'] },
  { label: 'Networking', aliases: ['networking', 'network', 'networks'], evidence: 'At Sanima Bank I worked with IT operations and networking basics.', sources: ['sanima'] },

  { label: 'Django', aliases: ['django'], evidence: null, sources: [], nearest: 'Python backends with FastAPI' },
  { label: 'Flask', aliases: ['flask'], evidence: null, sources: [], nearest: 'Python backends with FastAPI' },
  { label: 'LangChain', aliases: ['langchain'], evidence: null, sources: [], nearest: 'LangGraph workflows and direct LLM API integration' },
  { label: 'LlamaIndex', aliases: ['llamaindex'], evidence: null, sources: [], nearest: 'hand-built retrieval with pgvector and Reciprocal Rank Fusion' },
  { label: 'Machine learning', aliases: ['machinelearning', 'ml', 'deeplearning'], evidence: null, sources: [], nearest: 'applied AI', notListed: 'I work on the applied side of AI: LLM applications, embeddings, retrieval and the Python backends around them. Training models from scratch isn’t something I’ve listed, so I won’t claim it.' },
  { label: 'PyTorch', aliases: ['pytorch', 'torch'], evidence: null, sources: [], nearest: 'LLM APIs, embeddings and retrieval rather than training models' },
  { label: 'TensorFlow', aliases: ['tensorflow', 'keras'], evidence: null, sources: [], nearest: 'LLM APIs, embeddings and retrieval rather than training models' },
  { label: 'Fine-tuning', aliases: ['finetune', 'finetuning', 'lora'], evidence: null, sources: [], nearest: 'structured generation, validation and retrieval around existing models' },
  { label: 'Computer vision', aliases: ['opencv', 'yolo', 'vision', 'cnn'], evidence: null, sources: [], nearest: 'document processing with Docling' },
  { label: 'AWS', aliases: ['aws', 'amazon', 'ec2', 'lambda', 's3'], evidence: null, sources: [], nearest: 'Docker, GitHub Actions and Vercel' },
  { label: 'Azure', aliases: ['azure'], evidence: null, sources: [], nearest: 'Docker, GitHub Actions and Vercel' },
  { label: 'Google Cloud', aliases: ['gcp'], evidence: null, sources: [], nearest: 'Docker, GitHub Actions and Vercel' },
  { label: 'Kubernetes', aliases: ['kubernetes', 'k8s'], evidence: null, sources: [], nearest: 'Docker and Docker Compose' },
  { label: 'MongoDB', aliases: ['mongodb', 'mongo', 'nosql'], evidence: null, sources: [], nearest: 'PostgreSQL' },
  { label: 'MySQL', aliases: ['mysql'], evidence: null, sources: [], nearest: 'PostgreSQL' },
  { label: 'Java', aliases: ['java', 'spring', 'springboot'], evidence: null, sources: [], nearest: 'Python and TypeScript' },
  { label: 'Go', aliases: ['golang'], evidence: null, sources: [], nearest: 'Python and TypeScript' },
  { label: 'Rust', aliases: ['rust'], evidence: null, sources: [], nearest: 'Python and TypeScript' },
  { label: 'C++', aliases: ['cplusplus'], evidence: null, sources: [], nearest: 'Python and TypeScript' },
  { label: 'C#', aliases: ['csharp', 'dotnet'], evidence: null, sources: [], nearest: 'Python and TypeScript' },
  { label: 'PHP', aliases: ['php', 'laravel'], evidence: null, sources: [], nearest: 'Python and TypeScript' },
  { label: 'WordPress', aliases: ['wordpress', 'wix', 'shopify', 'squarespace'], evidence: null, sources: [], nearest: 'Next.js and React' },
  { label: 'Vue and Angular', aliases: ['vue', 'vuejs', 'angular', 'svelte'], evidence: null, sources: [], nearest: 'React and Next.js' },
  { label: 'Mobile apps', aliases: ['flutter', 'android', 'ios', 'kotlin', 'swift', 'app', 'apps'], evidence: null, sources: [], nearest: 'Python backends and web front ends in React' },
  { label: 'Kafka', aliases: ['kafka', 'rabbitmq'], evidence: null, sources: [], nearest: 'asynchronous FastAPI services and Redis' },
  { label: 'GraphQL', aliases: ['graphql'], evidence: null, sources: [], nearest: 'REST APIs with FastAPI' },
  { label: 'Node.js', aliases: ['nodejs', 'node', 'express'], evidence: null, sources: [], nearest: 'Python backends with FastAPI, and TypeScript on the web side' },
  { label: 'Data analysis tools', aliases: ['excel', 'powerbi', 'tableau', 'pandas', 'spark', 'hadoop'], evidence: null, sources: [], nearest: 'Python and PostgreSQL' },
]

/** alias → tech, plus multi-word phrases checked against the whole question. */
export const techByAlias: Map<string, Tech> = new Map(TECHS.flatMap((t) => t.aliases.map((a) => [a, t] as [string, Tech])))
export const TECH_PHRASES: [RegExp, string][] = [
  [/\bmachine learning\b|\bdeep learning\b|\bdata science\b/, 'machinelearning'],
  [/\blarge language models?\b|\blanguage models?\b/, 'llm'],
  [/\bcomputer vision\b/, 'vision'],
  [/\bpower ?bi\b/, 'powerbi'],
  [/\bgithub actions\b/, 'actions'],
  [/\bfine[- ]?tun(e|ing)\b/, 'finetune'],
  [/\bvector (db|database|store|search)\b/, 'vector'],
  [/\bspring boot\b/, 'springboot'],
  [/\bnatural language\b/, 'nlp'],
  [/\binformation retrieval\b|\bsearch engines?\b/, 'searchengine'],
]

export { SUGGESTIONS } from './suggestions.ts'
