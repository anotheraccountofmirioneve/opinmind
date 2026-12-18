import type { ISODateString } from './common.types'

export type CampaignStatus = 'draft' | 'planned' | 'active' | 'completed' | 'archived'

export interface Campaign {
  id: string
  workspaceId: string
  name: string
  objective: string
  status: CampaignStatus
  startAt?: ISODateString
  endAt?: ISODateString
  createdBy: string
  createdAt: ISODateString
  updatedAt: ISODateString
}

export interface CampaignAsset {
  id: string
  workspaceId: string
  campaignId: string
  storagePath: string
  contentType: string
  sizeBytes: number
  createdBy: string
  createdAt: ISODateString
}
