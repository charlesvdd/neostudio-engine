import { $ } from 'bun'

export interface WorktreeInfo {
  path: string
  branch: string
  head: string
  bare: boolean
}

export async function createWorktree(opts: {
  repoPath: string
  worktreePath: string
  branch: string
}): Promise<void> {
  const { repoPath, worktreePath, branch } = opts
  try {
    // Try to create with existing branch
    await $`git -C ${repoPath} worktree add ${worktreePath} ${branch}`
  } catch {
    // Branch doesn't exist yet — create it
    await $`git -C ${repoPath} worktree add -b ${branch} ${worktreePath}`
  }
}

export async function listWorktrees(repoPath: string): Promise<WorktreeInfo[]> {
  const result = await $`git -C ${repoPath} worktree list --porcelain`.text()
  const worktrees: WorktreeInfo[] = []
  const blocks = result.trim().split('\n\n')

  for (const block of blocks) {
    const lines = block.split('\n')
    const info: Partial<WorktreeInfo> = { bare: false }
    for (const line of lines) {
      if (line.startsWith('worktree ')) info.path = line.slice(9)
      if (line.startsWith('HEAD ')) info.head = line.slice(5)
      if (line.startsWith('branch ')) info.branch = line.slice(7).replace('refs/heads/', '')
      if (line === 'bare') info.bare = true
    }
    if (info.path) worktrees.push(info as WorktreeInfo)
  }
  return worktrees
}

export async function removeWorktree(worktreePath: string): Promise<void> {
  await $`git worktree remove ${worktreePath} --force`
}
