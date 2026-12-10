/**
 * Qwen3 0.6B (4-bit, about 570 MB) running on the visitor's GPU through WebGPU.
 * Loaded only when full AI mode is switched on. The GPU does the heavy work,
 * so the page stays responsive while it writes.
 */
import { AutoModelForCausalLM, AutoTokenizer, InterruptableStoppingCriteria, TextStreamer } from '@huggingface/transformers'
import type { ChatMessage } from './persona.ts'

export const MODEL_ID = 'onnx-community/Qwen3-0.6B-ONNX'

type Loaded = {
  tokenizer: Awaited<ReturnType<typeof AutoTokenizer.from_pretrained>>
  model: Awaited<ReturnType<typeof AutoModelForCausalLM.from_pretrained>>
}
let loading: Promise<Loaded> | null = null
const stopper = new InterruptableStoppingCriteria()

export function load(onProgress: (file: string, loaded: number, total: number) => void): Promise<Loaded> {
  loading ??= (async () => {
    const progress_callback = (p: { status: string; file?: string; loaded?: number; total?: number }) => {
      if (p.status === 'progress' && p.file) onProgress(p.file, p.loaded ?? 0, p.total ?? 0)
    }
    const tokenizer = await AutoTokenizer.from_pretrained(MODEL_ID, { progress_callback })
    const model = await AutoModelForCausalLM.from_pretrained(MODEL_ID, { dtype: 'q4f16', device: 'webgpu', progress_callback })
    // A one-token warm-up compiles the GPU shaders now, so the first real reply starts fast.
    await model.generate({ ...tokenizer('Hi'), max_new_tokens: 1 })
    return { tokenizer, model }
  })()
  loading.catch(() => { loading = null })
  return loading
}

/** Streams a reply; resolves with the full text. Stops early when `signal` aborts. */
export async function generate(messages: ChatMessage[], onToken: (text: string) => void, signal: AbortSignal): Promise<string> {
  const { tokenizer, model } = await (loading ?? Promise.reject(new Error('Model not loaded')))
  stopper.reset()
  const stop = () => stopper.interrupt()
  signal.addEventListener('abort', stop, { once: true })
  let text = ''
  try {
    // enable_thinking is passed through to Qwen3's chat template, which turns its "thinking" step off.
    const options = { add_generation_prompt: true, return_dict: true, enable_thinking: false } as Parameters<typeof tokenizer.apply_chat_template>[1]
    const inputs = tokenizer.apply_chat_template(messages, options)
    const streamer = new TextStreamer(tokenizer, {
      skip_prompt: true,
      skip_special_tokens: true,
      callback_function: (t: string) => { text += t; onToken(text) },
    })
    await model.generate({ ...(inputs as object), max_new_tokens: 260, do_sample: false, repetition_penalty: 1.1, streamer, stopping_criteria: stopper })
    return text
  } finally {
    signal.removeEventListener('abort', stop)
  }
}
