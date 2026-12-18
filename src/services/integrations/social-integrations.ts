export type ConnectionStatus = 'not-connected' | 'pending' | 'connected' | 'error'

export interface SocialConnection {
  id: string
  workspaceId: string
  provider: string
  status: ConnectionStatus
  accountLabel?: string
  connectedAt?: string
}
