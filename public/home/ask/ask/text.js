/** Lowercase, strip accents (Kafeì → kafei, Cafés → cafes), unify quotes and dashes. */
export function normalize(input) {
    return input
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[‘’ʼ`]/g, "'")
        .replace(/[“”]/g, '"')
        .replace(/[–—]/g, '-')
        .replace(/[०-९]/g, (d) => String('०१२३४५६७८९'.indexOf(d)));
}
/** Joins words that are written several ways: next.js, e-sewa, +2, wi-fi, how-much. */
function canonicalise(s) {
    return s
        .replace(/\+\s?2\b/g, ' plustwo ')
        .replace(/\b([a-z]+)\.(js|ts|io|ai)\b/g, '$1$2')
        .replace(/\bc\+\+/g, 'cplusplus')
        .replace(/\bc#/g, 'csharp')
        .replace(/\be-?sewa\b/g, 'esewa')
        .replace(/\bwi-?fi\b/g, 'wifi')
        .replace(/\bco-?founder\b/g, 'cofounder')
        .replace(/\be-?mail\b/g, 'email')
        .replace(/\bwhats\s?app\b/g, 'whatsapp')
        .replace(/\bweb\s?site\b/g, 'website')
        .replace(/\bfast\s?api\b/g, 'fastapi')
        .replace(/\blang\s?graph\b/g, 'langgraph')
        .replace(/\bpg\s?vector\b/g, 'pgvector')
        .replace(/\bpostgres(ql)?\b/g, 'postgresql')
        .replace(/\bgoogle\s?sheets?\b/g, 'googlesheets')
        .replace(/\bgoogle\s?maps?\b/g, 'googlemaps')
        .replace(/\bbooking\.com\b/g, 'bookingcom')
        .replace(/\.com\.np\b/g, ' comnp ')
        .replace(/(\d),(?=\d{3}\b)/g, '$1');
}
const WORD = /[a-z0-9]+(?:'[a-z]+)?|[ऀ-ॿ]+|[一-鿿]|[가-힯]+/g;
export const STOPWORDS = new Set(('a an the and or but if then so of to in on at by for with from as into onto about over under up down out off ' +
    'is are was were be been being am do does did done doing have has had having will would shall should can could may might must ' +
    'i me my mine myself you your yours yourself we us our ours they them their he him his she her it its this that these those there here ' +
    'what which who whom whose when where why how all any both each few more most other some such no nor not only own same than too very just also ' +
    'use uses used using please pls plz tell know want wanna need like get got give let lets would kindly hey hi hello yes yeah ok okay sure um uh ' +
    "i'm im i've ive you're youre it's its don't dont doesn't doesnt can't cant what's whats " +
    // romanised Nepali fillers
    'ko ka ki ma le lai ho hun cha chha chu chhu hola ni ta ra pani yo tyo ke kun kasari kina kaha kahile ' +
    'mero tapai tapaiko hajur hajurko garna garnu garne gardinu dinu dinus bhanu bhannu huncha hunchha').split(/\s+/));
/** Short words that still mean something here. */
const KEEP_SHORT = new Set(['ai', 'ml', 'qr', 'cv', 'ui', 'ux', 'db', 'rs', 'go', 'js']);
/**
 * A light English stemmer. It only has to be consistent between the index and
 * the query, so it favours predictability over linguistic accuracy.
 */
export function stem(word) {
    let w = word;
    if (w.length <= 3 || /\d/.test(w) || /[^\x00-\x7f]/.test(w))
        return w;
    if (w.endsWith("'s"))
        w = w.slice(0, -2);
    if (w.endsWith('ies') && w.length > 4)
        w = w.slice(0, -3) + 'y';
    else if (w.endsWith('sses'))
        w = w.slice(0, -2);
    else if (w.endsWith('es') && /(ch|sh|x|z)es$/.test(w))
        w = w.slice(0, -2);
    else if (w.endsWith('s') && !/(ss|us|is|ys)$/.test(w) && w.length > 3)
        w = w.slice(0, -1);
    const rules = [
        [/ational$/, 'ate'], [/ization$/, 'ize'], [/isation$/, 'ize'], [/fulness$/, 'ful'],
        [/ousness$/, 'ous'], [/iveness$/, 'ive'], [/ation$/, 'ate'], [/ement$/, ''], [/ment$/, ''],
    ];
    for (const [re, rep] of rules) {
        if (re.test(w) && w.replace(re, rep).length >= 4) {
            w = w.replace(re, rep);
            break;
        }
    }
    for (const suf of ['ingly', 'edly', 'ing', 'ed', 'ly', 'er']) {
        if (w.endsWith(suf) && w.length - suf.length >= 3) {
            const base = w.slice(0, -suf.length);
            if (!/[aeiouy]/.test(base))
                break;
            w = base;
            if (/([bdfgmnprt])\1$/.test(w))
                w = w.slice(0, -1);
            break;
        }
    }
    if (w.length > 4 && w.endsWith('e'))
        w = w.slice(0, -1);
    if (w.endsWith('y') && w.length > 4)
        w = w.slice(0, -1) + 'i';
    return w;
}
/** Tokens with positions. Stop words keep their position so proximity stays honest. */
export function tokenize(text, keepStopwords = false) {
    const out = [];
    let pos = 0;
    for (const m of canonicalise(normalize(text)).matchAll(WORD)) {
        const surface = m[0].replace(/'s$/, '').replace(/'/g, '');
        pos++;
        if (!surface)
            continue;
        if (!keepStopwords && (STOPWORDS.has(surface) || (surface.length < 2 && !/\d/.test(surface))))
            continue;
        if (!keepStopwords && surface.length === 2 && !KEEP_SHORT.has(surface) && !/\d/.test(surface) && /^[a-z]+$/.test(surface))
            continue;
        out.push({ surface, stem: stem(surface), pos });
    }
    return out;
}
/** Splits text into sentences, keeping abbreviations like "about 5 days." intact enough. */
export function sentences(text) {
    return text
        .replace(/\s+/g, ' ')
        .split(/(?<=[.!?])\s+(?=[A-Z0-9"(])/)
        .map((s) => s.trim())
        .filter(Boolean);
}
/** Damerau-Levenshtein distance with an early exit once it exceeds `max`. */
export function editDistance(a, b, max) {
    if (Math.abs(a.length - b.length) > max)
        return max + 1;
    const n = b.length;
    let prev2 = new Array(n + 1).fill(0);
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    let cur = new Array(n + 1).fill(0);
    for (let i = 1; i <= a.length; i++) {
        cur[0] = i;
        let rowMin = cur[0];
        for (let j = 1; j <= n; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
                v = Math.min(v, prev2[j - 2] + 1);
            cur[j] = v;
            if (v < rowMin)
                rowMin = v;
        }
        if (rowMin > max)
            return max + 1;
        [prev2, prev, cur] = [prev, cur, prev2];
    }
    return prev[n];
}
/** How many typos a word of this length may carry. */
export function typoBudget(len) {
    return len <= 4 ? 0 : len <= 8 ? 1 : 2;
}
/**
 * Reads money amounts the way people type them in Nepal:
 * "25000", "25,000", "Rs 25k", "20 hajar", "1.5 lakh", "२०,०००".
 */
export function readAmounts(text) {
    const t = canonicalise(normalize(text));
    const found = [];
    const re = /(\d+(?:\.\d+)?)\s*(k|thousand|hajar|hazar|hazaar|हजार|lakh|lac|लाख)?\b/g;
    for (const m of t.matchAll(re)) {
        let n = parseFloat(m[1]);
        const unit = m[2];
        if (unit === 'k' || unit === 'thousand' || unit === 'hajar' || unit === 'hazar' || unit === 'hazaar' || unit === 'हजार')
            n *= 1000;
        else if (unit === 'lakh' || unit === 'lac' || unit === 'लाख')
            n *= 100000;
        if (n >= 1000 && n <= 10_000_000)
            found.push(Math.round(n));
    }
    return found;
}
/** Formats a rupee amount the Nepali way: 125000 → "Rs 1,25,000". */
export function rupees(n) {
    const s = String(Math.round(n));
    if (s.length <= 3)
        return `Rs ${s}`;
    const last3 = s.slice(-3);
    const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return `Rs ${rest},${last3}`;
}
export const priceValue = (price) => parseInt(price.replace(/[^0-9]/g, ''), 10) || 0;
