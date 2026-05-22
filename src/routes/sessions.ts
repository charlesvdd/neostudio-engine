import { Hono } from 'hono'
import { streamSSE } from 'hono/streaming'
import { z } from 'zod'
import { createLLMClient } from '../providers/index.ts'
import { sessionStore } from '../store/sessions.ts'

export const sessionRouter = new Hono()

const StartSessionSchema = z.object({
  model: z.string().optional(),
  systemPrompt: z.string().optional(),
  workdir: z.string().optional(),
  worktree: z.string().optional(),
  agent: z.enum(['leon', 'aria', 'nox', 'vera', 'custom']).optional().default('custom'),
  provider: z.enum(['mistral', 'claude', 'ollama', 'litellm']).optional(),
})

// POST /sessions — start a new agent session
sessionRouter.post('/', async (c) => {
  const body = await c.req.json()
  const parsed = StartSessionSchema.safeParse(body)
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400)

  const session = sessionStore.create({
    ...parsed.data,
    provider: parsed.data.provider ?? (process.env.AGENT_PROVIDER as any) ?? 'mistral',
  })

  return c.json({ id: session.id, status: 'created', session }, 201)
})

// GET /sessions — list active sessions
sessionRouter.get('/', (c) => {
  return c.json({ sessions: sessionStore.list() })
})

// GET /sessions/:id — get session details
sessionRouter.get('/:id', (c) => {
  const session = sessionStore.get(c.req.param('id'))
  if (!session) return c.json({ error: 'Session not found' }, 404)
  return c.json(session)
})

// POST /sessions/:id/message — send a message to the agent
sessionRouter.post('/:id/message', async (c) => {
  const session = sessionStore.get(c.req.param('id'))
  if (!session) return c.json({ error: 'Session not found' }, 404)

  const { content } = await c.req.json()
  if (!content) return c.json({ error: 'content is required' }, 400)

  const client = createLLMClient(session.provider)
  const response = await client.chat(session, content)

  sessionStore.addMessage(session.id, { role: 'user', content })
  sessionStore.addMessage(session.id, { role: 'assistant', content: response })

  return c.json({ response, sessionId: session.id })
})

// GET /sessions/:id/stream — SSE stream of session messages
sessionRouter.get('/:id/stream', async (c) => {
  const session = sessionStore.get(c.req.param('id'))
  if (!session) return c.json({ error: 'Session not found' }, 404)

  return streamSSE(c, async (stream) => {
    const client = createLLMClient(session.provider)
    const userMessage = c.req.query('message') ?? ''

    if (userMessage) {
      await stream.writeSSE({ data: JSON.stringify({ type: 'start', sessionId: session.id }) })

      for await (const chunk of client.stream(session, userMessage)) {
        await stream.writeSSE({ data: JSON.stringify({ type: 'chunk', content: chunk }) })
      }

      await stream.writeSSE({ data: JSON.stringify({ type: 'done', sessionId: session.id }) })
    }
  })
})

// DELETE /sessions/:id — terminate a session
sessionRouter.delete('/:id', (c) => {
  const ok = sessionStore.delete(c.req.param('id'))
  if (!ok) return c.json({ error: 'Session not found' }, 404)
  return c.json({ status: 'deleted' })
})
