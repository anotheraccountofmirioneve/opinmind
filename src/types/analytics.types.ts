export interface MetricPoint {
  timestamp: string
  value: number
}

export interface MarketingMetric {
  id: string
  workspaceId: string
  sourceId: string
  name: string
  unit: string
  points: MetricPoint[]
  fetchedAt: string
}

export interface AnalyticsInsight {
  id: string
  workspaceId: string
  sourceMetricIds: string[]
  summary: string
  generatedAt: string
  modelId: string
}
