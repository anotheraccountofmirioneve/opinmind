export interface AIModelConfiguration {
  providerId: string
  modelId: string
  endpoint?: string
  timeoutMs: number
  maxRetries: number
}

export interface AIConversationTurn {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface AIRequest {
  requestId: string
  workspaceId: string
  conversationId?: string
  taskType: 'research' | 'strategy' | 'content' | 'campaign' | 'media' | 'analytics'
  messages: AIConversationTurn[]
  stream?: boolean
}

export interface AIUsageMetadata {
  inputTokens?: number
  outputTokens?: number
  providerRequestId?: string
}

export interface AIResponse {
  requestId: string
  modelId: string
  content: string
  usage?: AIUsageMetadata
}

export type AIStreamEvent =
  | { type: 'text-delta'; text: string }
  | { type: 'usage'; usage: AIUsageMetadata }
  | { type: 'finish' }
  | { type: 'error'; code: string; message: string }

export class AIProviderError extends Error {
  constructor(message: string, readonly code: 'NOT_CONFIGURED' | 'TIMEOUT' | 'PROVIDER_ERROR', options?: ErrorOptions) {
    super(message, options)
    this.name = 'AIProviderError'
  }
}

export interface AIProvider {
  generate(request: AIRequest, signal?: AbortSignal): Promise<AIResponse>
  stream?(request: AIRequest, signal?: AbortSignal): AsyncIterable<AIStreamEvent>
}
