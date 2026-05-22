import { proxyActivities, defineSignal, setHandler, condition } from '@temporalio/workflow'
import type { SessionActivities } from './activities.ts'

export const humanInputSignal = defineSignal<[string]>('humanInput')

const { processMessage, finalizeSession } = proxyActivities<SessionActivities>({
  startToCloseTimeout: '10 minutes',
})

export interface NeoStudioSessionInput {
  sessionId: string
  provider: string
  systemPrompt?: string
  initialMessage?: string
}

export async function NeoStudioSessionWorkflow(
  input: NeoStudioSessionInput
): Promise<{ sessionId: string; status: string }> {
  const pendingInputs: string[] = []
  let done = false

  setHandler(humanInputSignal, (message: string) => {
    pendingInputs.push(message)
  })

  // Process initial message
  if (input.initialMessage) {
    await processMessage(input.sessionId, input.initialMessage)
  }

  // Wait for human inputs or timeout
  while (!done) {
    await condition(() => pendingInputs.length > 0, '30 minutes')

    const message = pendingInputs.shift()
    if (!message || message === '__DONE__') {
      done = true
      break
    }
    await processMessage(input.sessionId, message)
  }

  await finalizeSession(input.sessionId)
  return { sessionId: input.sessionId, status: 'completed' }
}
