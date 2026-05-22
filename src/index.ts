import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { sessionRouter } from './routes/sessions.ts'
import { worktreeRouter } from './routes/worktrees.ts'
import { healthRouter } from './routes/health.ts'

const app = new Hono()

// Middleware
app.use('*', logger())
app.use('*', cors({
  origin: ['http://localhost:3000', 'app://neostudio'],
  allowMethods: ['GET', 'POST', 'DELETE', 'PATCH'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
}))

// Routes
app.route('/health', healthRouter)
app.route('/sessions', sessionRouter)
app.route('/worktrees', worktreeRouter)

// Root
app.get('/', (c) => c.json({
  name: 'NeoStudio Engine',
  version: '0.1.0',
  status: 'running',
  provider: process.env.AGENT_PROVIDER ?? 'mistral',
  docs: 'https://github.com/charlesvdd/neostudio-engine#api',
}))

const port = Number(process.env.PORT ?? 4242)
console.log(`🎛️  NeoStudio Engine running on http://localhost:${port}`)

export default {
  port,
  fetch: app.fetch,
}
