import { Hono } from 'hono'

export const healthRouter = new Hono()

healthRouter.get('/', (c) => c.json({
  status: 'ok',
  uptime: process.uptime(),
  timestamp: new Date().toISOString(),
  provider: process.env.AGENT_PROVIDER ?? 'mistral',
  version: '0.1.0',
}))
