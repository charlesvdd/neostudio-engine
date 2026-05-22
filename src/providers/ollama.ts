import type { LLMProvider } from './index.ts'
import type { Session } from '../store/sessions.ts'

export class OllamaProvider implements LLMProvider {
  private baseURL: string

  constructor() {
    this.baseURL = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434'
  }

  async chat(session: Session, message: string): Promise<string> {
    const res = await fetch(`${this.baseURL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: session.model ?? process.env.OLLAMA_MODEL ?? 'qwen2.5-coder:7b',
        messages: [
          ...(session.systemPrompt ? [{ role: 'system', content: session.systemPrompt }] : []),
          ...session.messages,
          { role: 'user', content: message },
        ],
        stream: false,
      }),
    })
    const data = await res.json() as any
    return data.message?.content ?? ''
  }

  async *stream(session: Session, message: string): AsyncGenerator<string> {
    const res = await fetch(`${this.baseURL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: session.model ?? process.env.OLLAMA_MODEL ?? 'qwen2.5-coder:7b',
        messages: [
          ...(session.systemPrompt ? [{ role: 'system', content: session.systemPrompt }] : []),
          ...session.messages,
          { role: 'user', content: message },
        ],
        stream: true,
      }),
    })
    const reader = res.body!.getReader()
    const decoder = new TextDecoder()
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const lines = decoder.decode(value).split('\n').filter(Boolean)
      for (const line of lines) {
        try {
          const data = JSON.parse(line) as any
          if (data.message?.content) yield data.message.content
        } catch {}
      }
    }
  }
}
