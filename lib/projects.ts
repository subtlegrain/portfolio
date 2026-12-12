/**
 * The projects shown on the site: content/projects/*.md, read at build time.
 * To show a new project, add a markdown file there with these frontmatter
 * fields (see content/README.md); the Ask agent learns about it too.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export type Project = {
  id: string
  order: number
  name: string
  role: string
  year: string
  where: string
  summary: string
  stack: string[]
  facts: string[]
  cover?: string
  link?: string
}

const dir = join(process.cwd(), 'content', 'projects')

function frontmatter(src: string): Record<string, string | string[]> {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  const out: Record<string, string | string[]> = {}
  if (!m) return out
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':')
    if (i < 1) continue
    const key = line.slice(0, i).trim()
    const v = line.slice(i + 1).trim()
    out[key] = v.startsWith('[') && v.endsWith(']') ? v.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean) : v
  }
  return out
}

const str = (v: unknown) => (typeof v === 'string' ? v : '')
const list = (v: unknown) => (Array.isArray(v) ? v : [])

export function getProjects(): Project[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const d = frontmatter(readFileSync(join(dir, f), 'utf8'))
      return {
        id: str(d.id) || f.replace(/\.md$/, ''),
        order: Number(d.order ?? 99),
        name: str(d.name) || str(d.title),
        role: str(d.role),
        year: str(d.year) || str(d.date),
        where: str(d.where),
        summary: str(d.summary),
        stack: list(d.stack),
        facts: list(d.facts),
        cover: str(d.cover) || undefined,
        link: str(d.link) || undefined,
      }
    })
    .filter((p) => p.name && p.summary)
    .sort((a, b) => a.order - b.order)
}
