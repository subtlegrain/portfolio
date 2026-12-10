/**
 * Full AI mode, in the browser. Uses Chrome's built-in Gemini Nano when it's
 * already on the device (no download from this site), otherwise Qwen3 0.6B on
 * WebGPU (about 570 MB the first time, then cached by the browser).
 * The model only rephrases the engine's replies in my voice (see persona.ts).
 * Phones and browsers without WebGPU keep the instant retrieval replies.
 */
import { SYSTEM_PROMPT, type ChatMessage } from './persona.ts'

export type AiStatus = 'checking' | 'unsupported' | 'idle' | 'loading' | 'ready' | 'error'
export type Backend = 'nano' | 'webgpu'
export type AiState = { status: AiStatus; backend?: Backend; loaded: number; total: number; error?: string }

const STORAGE_KEY = 'sudip-full-ai'
/** Rough size of the model files, used until the real sizes arrive. */
export const APPROX_MB = 570

let state: AiState = { status: 'checking', loaded: 0, total: 0 }
const listeners = new Set<(s: AiState) => void>()
const set = (patch: Partial<AiState>) => { state = { ...state, ...patch }; listeners.forEach((l) => l(state)) }

export function subscribe(fn: (s: AiState) => void): () => void {
  listeners.add(fn)
  fn(state)
  return () => { listeners.delete(fn) }
}

type LanguageModelLike = {
  availability: (o?: object) => Promise<string>
  create: (o?: object) => Promise<{ promptStreaming: (input: unknown, o?: { signal?: AbortSignal }) => AsyncIterable<string>; clone: () => Promise<unknown> }>
}
const languageModel = () => (globalThis as unknown as { LanguageModel?: LanguageModelLike }).LanguageModel
const LANG = { expectedInputs: [{ type: 'text', languages: ['en'] }], expectedOutputs: [{ type: 'text', languages: ['en'] }] }

let checked: Promise<Backend | null> | null = null
/** Which model this device can run, if any. Checked once. */
export function detect(): Promise<Backend | null> {
  checked ??= (async () => {
    if (typeof window === 'undefined' || matchMedia('(max-width: 760px)').matches) return null
    try {
      const lm = languageModel()
      if (lm && (await lm.availability(LANG)) === 'available') return 'nano'
    } catch { /* not available */ }
    try {
      const gpu = (navigator as Navigator & { gpu?: { requestAdapter: () => Promise<unknown> } }).gpu
      if (gpu && (await gpu.requestAdapter())) return 'webgpu'
    } catch { /* no WebGPU */ }
    return null
  })().then((b) => {
    set(b ? { status: 'idle', backend: b } : { status: 'unsupported' })
    // Someone who switched it on before gets it back automatically, from the browser's cache.
    try { if (b && localStorage.getItem(STORAGE_KEY) === 'on') void start() } catch { /* storage blocked */ }
    return b
  })
  return checked
}

let local: typeof import('./local-model.ts') | null = null
let nano: Awaited<ReturnType<LanguageModelLike['create']>> | null = null
let starting: Promise<void> | null = null

/** Loads the model. Safe to call more than once. */
export function start(): Promise<void> {
  starting ??= (async () => {
    const backend = await detect()
    if (!backend) return
    set({ status: 'loading', loaded: 0, total: backend === 'webgpu' ? APPROX_MB * 1e6 : 0 })
    try {
      if (backend === 'nano') {
        nano = await languageModel()!.create({ ...LANG, initialPrompts: [{ role: 'system', content: SYSTEM_PROMPT }] })
      } else {
        const mod = await import('./local-model.ts')
        const files = new Map<string, { loaded: number; total: number }>()
        await mod.load((file, loaded, total) => {
          files.set(file, { loaded, total })
          let l = 0, t = 0
          for (const f of files.values()) { l += f.loaded; t += f.total }
          set({ loaded: l, total: Math.max(t, APPROX_MB * 1e6 * 0.9) })
        })
        local = mod
      }
      set({ status: 'ready' })
      try { localStorage.setItem(STORAGE_KEY, 'on') } catch { /* storage blocked */ }
    } catch (err) {
      local = null; starting = null
      set({ status: 'error', error: err instanceof Error ? err.message : String(err) })
    }
  })()
  return starting
}

/** Switches full AI off for this device. The cached model stays in the browser until it clears it. */
export function turnOff() {
  try { localStorage.removeItem(STORAGE_KEY) } catch { /* storage blocked */ }
  local = null; nano = null; starting = null
  set({ status: 'idle', loaded: 0, total: 0 })
}

/** Streams a reply. `onText` gets the whole reply so far each time it grows. */
export async function generate(messages: ChatMessage[], onText: (text: string) => void, signal: AbortSignal): Promise<string> {
  if (state.status !== 'ready') throw new Error('Full AI is not ready')
  let text = ''
  if (nano) {
    const session = (await nano.clone()) as typeof nano
    const stream = session.promptStreaming(messages.filter((m) => m.role !== 'system'), { signal })
    for await (const chunk of stream) {
      // Older Chrome versions sent the whole reply so far; newer ones send only the new part.
      text = chunk.startsWith(text) && text ? chunk : text + chunk
      onText(text)
    }
    return text
  }
  return local!.generate(messages, onText, signal)
}
