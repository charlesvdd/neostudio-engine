import { Hono } from 'hono'
import { z } from 'zod'
import { createWorktree, listWorktrees, removeWorktree } from '../git/worktrees.ts'

export const worktreeRouter = new Hono()

const CreateWorktreeSchema = z.object({
  name: z.string().min(1),
  branch: z.string().optional(),
  basePath: z.string().optional(),
  repoPath: z.string(),
})

// GET /worktrees — list all worktrees
worktreeRouter.get('/', async (c) => {
  const repoPath = c.req.query('repoPath') ?? process.cwd()
  const worktrees = await listWorktrees(repoPath)
  return c.json({ worktrees })
})

// POST /worktrees — create a new worktree
worktreeRouter.post('/', async (c) => {
  const body = await c.req.json()
  const parsed = CreateWorktreeSchema.safeParse(body)
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400)

  const baseDir = parsed.data.basePath ?? process.env.DEFAULT_WORKTREE_BASE ?? '/tmp/neostudio/worktrees'
  const worktreePath = `${baseDir}/${parsed.data.name}`

  await createWorktree({
    repoPath: parsed.data.repoPath,
    worktreePath,
    branch: parsed.data.branch ?? parsed.data.name,
  })

  return c.json({ status: 'created', path: worktreePath, name: parsed.data.name }, 201)
})

// DELETE /worktrees/:name — remove a worktree
worktreeRouter.delete('/:name', async (c) => {
  const name = c.req.param('name')
  const baseDir = process.env.DEFAULT_WORKTREE_BASE ?? '/tmp/neostudio/worktrees'
  const worktreePath = `${baseDir}/${name}`

  await removeWorktree(worktreePath)
  return c.json({ status: 'removed', name })
})
