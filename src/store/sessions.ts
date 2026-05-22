import { randomUUID } from 'crypto'

export interface Message {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp?: string
}

export interface Session {
  id: string
  provider: 'mistral' | 'claude' | 'ollama' | 'litellm'
  model?: string
  systemPrompt?: string
  workdir?: string
  worktree?: string
  agent: 'leon' | 'aria' | 'nox' | 'vera' | 'custom'
  messages: Message[]
  status: 'active' | 'paused' | 'done' | 'error'
  createdAt: string
  updatedAt: string
}

class SessionStore {
  private sessions = new Map<string, Session>()

  create(params: Partial<Session>): Session {
    const id = randomUUID()
    const now = new Date().toISOString()
    const session: Session = {
      id,
      provider: params.provider ?? 'mistral',
      model: params.model,
      systemPrompt: params.systemPrompt,
      workdir: params.workdir,
      worktree: params.worktree,
      agent: params.agent ?? 'custom',
      messages: [],
      status: 'active',
      createdAt: now,
      updatedAt: now,
    }
    this.sessions.set(id, session)
    return session
  }

  get(id: string): Session | undefined {
    return this.sessions.get(id)
  }

  list(): Session[] {
    return Array.from(this.sessions.values())
  }

  addMessage(id: string, message: Omit<Message, 'timestamp'>): void {
    const session = this.sessions.get(id)
    if (!session) return
    session.messages.push({ ...message, timestamp: new Date().toISOString() })
    session.updatedAt = new Date().toISOString()
  }

  delete(id: string): boolean {
    return this.sessions.delete(id)
  }

  updateStatus(id: string, status: Session['status']): void {
    const session = this.sessions.get(id)
    if (session) {
      session.status = status
      session.updatedAt = new Date().toISOString()
    }
  }
}

export const sessionStore = new SessionStore()
