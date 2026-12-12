/**
 * The search index: an inverted index over passages with BM25F scoring across
 * three fields (title, tags, text), a proximity bonus when the question's
 * words sit close together, typo correction against the index's own
 * vocabulary, and prefix expansion for search-as-you-type.
 */
import { conceptOf } from "./lexicon.js";
import { editDistance, normalize, sentences, stem, STOPWORDS, tokenize, typoBudget } from "./text.js";
const FIELD_WEIGHT = [3, 2, 1];
const FIELD_B = [0.5, 0.3, 0.75];
const K1 = 1.2;
/** Adds a `~concept` token beside every word that belongs to a concept group. */
function withConcepts(tokens) {
    const out = [];
    for (const t of tokens) {
        out.push(t);
        for (const c of conceptOf.get(t.surface) ?? conceptOf.get(t.stem) ?? [])
            out.push({ surface: t.surface, stem: `~${c}`, pos: t.pos });
    }
    return out;
}
export class SearchIndex {
    passages;
    postings = new Map();
    lens = [];
    avg = [1, 1, 1];
    /** Every word that appears in the content, with how often, for typo correction and prefixes. */
    vocab = new Map();
    constructor(passages) {
        this.passages = passages;
        const sums = [0, 0, 0];
        passages.forEach((p, i) => {
            const fields = [
                withConcepts(tokenize(`${p.title} ${p.section ?? ''}`)),
                withConcepts(tokenize(p.tags.join(' '))),
                withConcepts(tokenize(p.text)),
            ];
            const len = [0, 0, 0];
            const local = new Map();
            fields.forEach((toks, f) => {
                for (const t of toks) {
                    if (!t.stem.startsWith('~')) {
                        len[f]++;
                        this.vocab.set(t.surface, (this.vocab.get(t.surface) ?? 0) + 1);
                    }
                    let post = local.get(t.stem);
                    if (!post) {
                        post = { p: i, tf: [0, 0, 0], pos: [] };
                        local.set(t.stem, post);
                    }
                    post.tf[f]++;
                    if (f === 2)
                        post.pos.push(t.pos);
                }
            });
            for (const [term, post] of local) {
                const list = this.postings.get(term) ?? [];
                list.push(post);
                this.postings.set(term, list);
            }
            this.lens.push(len);
            len.forEach((l, f) => (sums[f] += l));
        });
        this.avg = sums.map((s) => Math.max(1, s / Math.max(1, passages.length)));
    }
    get size() { return this.passages.length; }
    get termCount() { return this.postings.size; }
    idf(term) {
        const df = this.postings.get(term)?.length ?? 0;
        const n = this.passages.length;
        return Math.log(1 + (n - df + 0.5) / (df + 0.5));
    }
    has(term) { return this.postings.has(term); }
    /** The closest known word within the typo budget, preferring common words. */
    correct(word) {
        if (this.vocab.has(word) || word.length < 4 || /\d/.test(word) || /[^\x00-\x7f]/.test(word))
            return null;
        const budget = typoBudget(word.length);
        let best = null;
        let bestD = budget + 1;
        let bestF = 0;
        for (const [cand, freq] of this.vocab) {
            if (Math.abs(cand.length - word.length) > budget || cand.length < 3)
                continue;
            if (cand[0] !== word[0] && budget < 2)
                continue;
            const d = editDistance(word, cand, budget);
            if (d < bestD || (d === bestD && freq > bestF)) {
                best = cand;
                bestD = d;
                bestF = freq;
            }
        }
        return bestD <= budget ? best : null;
    }
    /** Known words that start with what's typed so far, most common first. */
    complete(prefix, limit = 4) {
        if (prefix.length < 2)
            return [];
        return [...this.vocab.entries()]
            .filter(([w]) => w.length > prefix.length && w.startsWith(prefix) && !STOPWORDS.has(w))
            .sort((a, b) => b[1] - a[1])
            .slice(0, limit)
            .map(([w]) => w);
    }
    /** Turns a question into weighted search terms. */
    terms(query, opts = {}) {
        const toks = tokenize(query);
        const out = new Map();
        const put = (t) => {
            const cur = out.get(t.stem);
            if (!cur || cur.weight < t.weight)
                out.set(t.stem, t);
        };
        const trace = [];
        const endsMidWord = opts.prefix && /[\p{L}\p{N}]$/u.test(query);
        toks.forEach((tok, i) => {
            const last = i === toks.length - 1;
            let surface = tok.surface;
            let s = tok.stem;
            let via = 'typed';
            let note;
            const known = this.has(s) || this.vocab.has(surface) || conceptOf.has(surface) || conceptOf.has(s);
            if (!known && !(last && endsMidWord)) {
                const fix = this.correct(surface);
                if (fix) {
                    note = `read as “${fix}”`;
                    surface = fix;
                    s = stem(fix);
                    via = 'corrected';
                }
            }
            put({ stem: s, weight: via === 'typed' ? 1 : 0.85, from: tok.surface, via });
            for (const c of conceptOf.get(surface) ?? conceptOf.get(s) ?? [])
                put({ stem: `~${c}`, weight: 0.55, from: tok.surface, via: 'concept' });
            if (last && endsMidWord) {
                for (const w of this.complete(tok.surface))
                    put({ stem: stem(w), weight: 0.7, from: tok.surface, via: 'prefix' });
            }
            trace.push({ surface: tok.surface, stem: s, ...(note ? { note } : {}) });
        });
        return { terms: [...out.values()], tokens: trace };
    }
    search(terms, opts = {}) {
        if (!terms.length)
            return [];
        const groups = [...new Set(terms.map((t) => t.from))];
        const groupIdf = new Map(groups.map((g) => [g, Math.max(0.1, ...terms.filter((t) => t.from === g).map((t) => this.idf(t.stem)))]));
        const groupTotal = [...groupIdf.values()].reduce((a, b) => a + b, 0);
        const acc = new Map();
        for (const term of terms) {
            const list = this.postings.get(term.stem);
            if (!list)
                continue;
            const idf = this.idf(term.stem);
            for (const post of list) {
                const len = this.lens[post.p];
                let tfw = 0;
                for (let f = 0; f < 3; f = (f + 1)) {
                    if (!post.tf[f])
                        continue;
                    tfw += (FIELD_WEIGHT[f] * post.tf[f]) / (1 - FIELD_B[f] + FIELD_B[f] * (len[f] / this.avg[f]));
                }
                const s = term.weight * idf * (tfw / (K1 + tfw));
                let a = acc.get(post.p);
                if (!a) {
                    a = { bm25: 0, groups: new Map(), pos: [], matched: new Set() };
                    acc.set(post.p, a);
                }
                a.bm25 += s;
                a.groups.set(term.from, Math.max(a.groups.get(term.from) ?? 0, term.weight));
                if (!term.stem.startsWith('~'))
                    a.matched.add(term.stem);
                for (const p of post.pos)
                    a.pos.push({ g: term.from, pos: p });
            }
        }
        const hits = [];
        for (const [p, a] of acc) {
            let covered = 0;
            for (const [g, w] of a.groups)
                covered += (groupIdf.get(g) ?? 0) * Math.min(1, w);
            const coverage = groupTotal ? covered / groupTotal : 0;
            const proximity = groups.length > 1 ? this.proximity(a.pos, a.groups.size) : 0;
            const passage = this.passages[p];
            const prior = opts.prior ? opts.prior(passage) : 1;
            const score = a.bm25 * (0.45 + 0.55 * coverage) * (1 + 0.35 * proximity) * prior;
            hits.push({ passage, score, parts: { bm25: a.bm25, proximity, coverage, prior }, matched: [...a.matched] });
        }
        hits.sort((x, y) => y.score - x.score);
        return hits.slice(0, opts.limit ?? 20);
    }
    /** 1 when all matched words sit side by side, falling towards 0 as they spread out. */
    proximity(pos, k) {
        if (k < 2 || pos.length < 2)
            return 0;
        pos.sort((a, b) => a.pos - b.pos);
        const need = new Set(pos.map((p) => p.g)).size;
        if (need < 2)
            return 0;
        const count = new Map();
        let have = 0;
        let best = Infinity;
        let l = 0;
        for (let r = 0; r < pos.length; r++) {
            const g = pos[r].g;
            count.set(g, (count.get(g) ?? 0) + 1);
            if (count.get(g) === 1)
                have++;
            while (have === need) {
                best = Math.min(best, pos[r].pos - pos[l].pos + 1);
                const lg = pos[l].g;
                count.set(lg, (count.get(lg) ?? 0) - 1);
                if (count.get(lg) === 0)
                    have--;
                l++;
            }
        }
        if (!isFinite(best))
            return 0;
        return ((need - 1) / Math.max(1, k - 1)) * (need / best);
    }
}
/** Splits text into plain and highlighted pieces for every word whose stem or concept was searched for. */
export function highlight(text, stems) {
    const set = new Set(stems);
    if (!set.size)
        return [{ t: text, hit: false }];
    const out = [];
    let last = 0;
    for (const m of text.matchAll(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu)) {
        const word = normalize(m[0]).replace(/['’]s$/, '').replace(/['’]/g, '');
        const s = stem(word);
        if (STOPWORDS.has(word) || (word.length < 3 && !/\d/.test(word)) || !(set.has(s) || set.has(word)))
            continue;
        if (m.index > last)
            out.push({ t: text.slice(last, m.index), hit: false });
        out.push({ t: m[0], hit: true });
        last = m.index + m[0].length;
    }
    if (last < text.length)
        out.push({ t: text.slice(last), hit: false });
    return out;
}
/** The most relevant sentence or two of a passage, trimmed to about `max` characters. */
export function snippet(text, stems, max = 190) {
    const set = new Set(stems);
    const ss = sentences(text);
    if (!ss.length)
        return text;
    let bestI = 0;
    let bestN = -1;
    ss.forEach((s, i) => {
        const n = tokenize(s).filter((t) => set.has(t.stem)).length;
        if (n > bestN) {
            bestN = n;
            bestI = i;
        }
    });
    let out = ss[bestI];
    if (out.length < max * 0.55 && ss[bestI + 1])
        out += ' ' + ss[bestI + 1];
    if (out.length <= max)
        return out;
    const cut = out.slice(0, max);
    return cut.slice(0, cut.lastIndexOf(' ')) + '…';
}
