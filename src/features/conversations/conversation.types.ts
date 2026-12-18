export type MessageRole = 'user' | 'assistant' | 'system'
export type ConversationTaskType = 'research' | 'strategy' | 'content' | 'campaign' | 'media' | 'analytics'

export interface ConversationRecord {
  id: string
  workspaceId: string
  createdBy: string
  title: string
  taskType?: ConversationTaskType
  createdAt: string
  updatedAt: string
}

export interface ConversationMessage {
  id: string
  workspaceId: string
  conversationId: string
  role: MessageRole
  content: string
  createdAt: string
  status: 'complete' | 'failed'
}
