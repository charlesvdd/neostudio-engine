import OpenAI from 'openai'
import type { LLMProvider } from './index.ts'
import type { Session } from '../store/sessions.ts'

export class ClaudeProvider implements LLMProvider {
  private client: OpenAI

  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.ANTHROPIC_API_KEY,
      baseURL: 'https://api.anthropic.com/v1',
      defaultHeaders: { 'anthropic-version': '2023-06-01' },
    })
  }

  async chat(session: Session, message: string): Promise<string> {
    const completion = await this.client.chat.completions.create({
      model: session.model ?? process.env.CLAUDE_MODEL ?? 'claude-sonnet-4-5',
      messages: [
        ...(session.systemPrompt ? [{ role: 'system' as const, content: session.systemPrompt }] : []),
        ...session.messages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
        { role: 'user', content: message },
      ],
    })
    return completion.choices[0]?.message?.content ?? ''
  }

  async *stream(session: Session, message: string): AsyncGenerator<string> {
    const stream = await this.client.chat.completions.create({
      model: session.model ?? process.env.CLAUDE_MODEL ?? 'claude-sonnet-4-5',
      stream: true,
      messages: [
        ...(session.systemPrompt ? [{ role: 'system' as const, content: session.systemPrompt }] : []),
        ...session.messages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
        { role: 'user', content: message },
      ],
    })
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content
      if (content) yield content
    }
  }
}
