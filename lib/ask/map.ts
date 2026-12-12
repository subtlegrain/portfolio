/**
 * A 2D map of everything the Ask engine knows: each passage as a point, placed
 * by its TF-IDF word vector projected onto the two main directions of variation
 * (PCA by power iteration; the third direction gives depth), plus each passage's nearest neighbours. Computed at
 * build time; the hero draws it, and lights up what a question retrieves.
 */
import { corpus } from './corpus.ts'
import { tokenize } from './text.ts'

export type MapNode = { id: string; docId: string; title: string; section: string | null; type: string; x: number; y: number; z: number }
export type MapData = { nodes: MapNode[]; edges: [number, number, number][] }

function seeded(seed: number) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

export function buildMap(): MapData {
  const ps = corpus()
  const docs = ps.map((p) => tokenize(`${p.title} ${p.section ?? ''} ${p.text} ${p.tags.join(' ')}`).map((t) => t.stem))
  const df = new Map<string, number>()
  for (const d of docs) for (const t of new Set(d)) df.set(t, (df.get(t) ?? 0) + 1)
  const vocab = [...df.keys()].filter((t) => (df.get(t) ?? 0) >= 2)
  const col = new Map(vocab.map((t, i) => [t, i]))
  const n = docs.length
  // TF-IDF, unit length, then centred.
  const X = docs.map((d) => {
    const v = new Float64Array(vocab.length)
    for (const t of d) { const j = col.get(t); if (j !== undefined) v[j] += 1 }
    let norm = 0
    for (let j = 0; j < v.length; j++) { if (v[j]) v[j] = (1 + Math.log(v[j])) * Math.log(n / (df.get(vocab[j]) ?? 1)); norm += v[j] * v[j] }
    norm = Math.sqrt(norm) || 1
    for (let j = 0; j < v.length; j++) v[j] /= norm
    return v
  })
  const mean = new Float64Array(vocab.length)
  for (const v of X) for (let j = 0; j < v.length; j++) mean[j] += v[j] / n
  const C = X.map((v) => v.map((x, j) => x - mean[j]))

  // Two principal components by power iteration with deflation.
  const rand = seeded(7)
  const comps: Float64Array[] = []
  for (let k = 0; k < 3; k++) {
    let w = new Float64Array(vocab.length).map(() => rand() - 0.5)
    for (let it = 0; it < 80; it++) {
      const s = C.map((v) => v.reduce((a, x, j) => a + x * w[j], 0))
      const next = new Float64Array(vocab.length)
      for (let i = 0; i < n; i++) for (let j = 0; j < vocab.length; j++) next[j] += C[i][j] * s[i]
      for (const c of comps) { const d = next.reduce((a, x, j) => a + x * c[j], 0); for (let j = 0; j < next.length; j++) next[j] -= d * c[j] }
      const len = Math.sqrt(next.reduce((a, x) => a + x * x, 0)) || 1
      w = next.map((x) => x / len)
    }
    comps.push(w)
  }
  const proj = C.map((v) => comps.map((c) => v.reduce((a, x, j) => a + x * c[j], 0)))
  const norm = (k: number) => {
    const vals = proj.map((p) => p[k])
    const lo = Math.min(...vals), hi = Math.max(...vals)
    return (x: number) => (hi === lo ? 0.5 : (x - lo) / (hi - lo))
  }
  const nx = norm(0), ny = norm(1), nz = norm(2)
  // A little seeded jitter so passages with identical words don't sit on one dot.
  const nodes: MapNode[] = ps.map((p, i) => ({
    id: p.id, docId: p.docId, title: p.title, section: p.section, type: p.type,
    x: 0.06 + 0.88 * nx(proj[i][0]) + (rand() - 0.5) * 0.03,
    y: 0.08 + 0.84 * ny(proj[i][1]) + (rand() - 0.5) * 0.03,
    z: nz(proj[i][2]) + (rand() - 0.5) * 0.04,
  }))

  // Each passage joined to its two most similar passages (cosine on TF-IDF).
  const seen = new Set<string>()
  const edges: [number, number, number][] = []
  for (let i = 0; i < n; i++) {
    const sims = X.map((v, j) => [j, j === i ? -1 : v.reduce((a, x, k) => a + x * X[i][k], 0)] as const).sort((a, b) => b[1] - a[1]).slice(0, 2)
    for (const [j, s] of sims) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`
      if (s > 0.08 && !seen.has(key)) { seen.add(key); edges.push([i, j, Math.round(s * 100) / 100]) }
    }
  }
  return { nodes, edges }
}
