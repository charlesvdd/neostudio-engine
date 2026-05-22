import { sessionStore } from '../store/sessions.ts'
import { createLLMClient } from '../providers/index.ts'

export interface SessionActivities {
  processMessage(sessionId: string, message: string): Promise<string>
  finalizeSession(sessionId: string): Promise<void>
}

export const activities: SessionActivities = {
  async processMessage(sessionId: string, message: string): Promise<string> {
    const session = sessionStore.get(sessionId)
    if (!session) throw new Error(`Session ${sessionId} not found`)

    const client = createLLMClient(session.provider)
    const response = await client.chat(session, message)

    sessionStore.addMessage(sessionId, { role: 'user', content: message })
    sessionStore.addMessage(sessionId, { role: 'assistant', content: response })

    return response
  },

  async finalizeSession(sessionId: string): Promise<void> {
    sessionStore.updateStatus(sessionId, 'done')
  },
}
