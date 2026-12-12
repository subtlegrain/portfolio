/**
 * Measures the Ask engine (cases in lib/ask/eval.ts).
 * Run: pnpm ask:eval        (exits with an error if quality drops below the bar)
 */
import { runEval } from '../lib/ask/eval.ts'

const r = runEval()
const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)}%` : 'n/a')
console.log(r.failures.join('\n'))
console.log(`\nAsk engine evaluation: ${r.questions} questions, ${r.passages} passages, ${r.vocabulary} words`)
for (const m of r.metrics) console.log(`  ${m.label.toLowerCase().padEnd(22)}${pct(m.ok, m.n)}  (${m.ok}/${m.n})`)
console.log(`  reply time            median ${r.medianMs.toFixed(2)} ms, p95 ${r.p95Ms.toFixed(2)} ms (index built in ${r.buildMs.toFixed(1)} ms)`)
if (!r.passed) { console.error('\nBelow the quality bar.'); process.exit(1) }
