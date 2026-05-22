import type { Session } from '../store/sessions.ts'
import { MistralProvider } from './mistral.ts'
import { ClaudeProvider } from './claude.ts'
import { OllamaProvider } from './ollama.ts'
import { LiteLLMProvider } from './litellm.ts'

export interface LLMProvider {
  chat(session: Session, message: string): Promise<string>
  stream(session: Session, message: string): AsyncGenerator<string>
}

export function createLLMClient(provider: string): LLMProvider {
  switch (provider) {
    case 'claude':   return new ClaudeProvider()
    case 'ollama':   return new OllamaProvider()
    case 'litellm':  return new LiteLLMProvider()
    case 'mistral':
    default:         return new MistralProvider()
  }
}
