/**
 * Blog posts: content/blog/*.md, read at build time. The same files feed the Ask
 * chat (scripts/build-ask-index.mjs), so the frontmatter follows content/README.md
 * plus `summary`. Posts are my own files, so their HTML is trusted.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Marked } from 'marked'

export type Post = { slug: string; title: string; date: string; summary: string; tags: string[]; html: string; headings: { id: string; text: string }[]; minutes: number }

const dir = join(process.cwd(), 'content', 'blog')

const slugify = (s: string) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function frontmatter(src: string): { data: Record<string, string | string[]>; body: string } {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!m) return { data: {}, body: src }
  const data: Record<string, string | string[]> = {}
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':')
    if (i < 1) continue
    const key = line.slice(0, i).trim()
    const value = line.slice(i + 1).trim()
    data[key] = value.startsWith('[') && value.endsWith(']') ? value.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean) : value.replace(/^['"]|['"]$/g, '')
  }
  return { data, body: src.slice(m[0].length) }
}

const decode = (s: string) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')

function render(body: string) {
  const headings: Post['headings'] = []
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens)
        const id = slugify(text)
        if (depth === 2) headings.push({ id, text: decode(text.replace(/<[^>]+>/g, '')) })
        return `<h${depth} id="${id}">${text}</h${depth}>\n`
      },
      image({ href, text }) {
        return `<img src="${href}" alt="${text.replace(/"/g, '&quot;')}" loading="lazy" />`
      },
    },
  })
  // The page shows the title itself.
  const html = marked.parse(body.replace(/^#\s+.*\n/, ''), { async: false }) as string
  return { html, headings }
}

export function getPosts(): Post[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const { data, body } = frontmatter(readFileSync(join(dir, f), 'utf8'))
      const { html, headings } = render(body)
      const words = body.split(/\s+/).length
      return {
        slug: f.replace(/\.md$/, ''),
        title: String(data.title ?? f),
        date: String(data.date ?? ''),
        summary: String(data.summary ?? ''),
        tags: Array.isArray(data.tags) ? data.tags : [],
        html,
        headings,
        minutes: Math.max(1, Math.round(words / 230)),
      }
    })
    .sort((a, b) => b.date.localeCompare(a.date))
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((p) => p.slug === slug)
}

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`)
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}
