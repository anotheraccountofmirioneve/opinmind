import type { BusinessProfileInput } from '../types/common.types'

export function isValidBusinessWebsite(value: string): boolean {
  if (!value.trim()) return true
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

export function validateBusinessProfile(profile: BusinessProfileInput): string | null {
  if (!profile.name.trim()) return 'Business name is required.'
  if (profile.name.trim().length > 120) return 'Business name must be 120 characters or fewer.'
  if (profile.industry.trim().length > 120) return 'Industry must be 120 characters or fewer.'
  if (profile.description.trim().length > 2_000) return 'Business description must be 2,000 characters or fewer.'
  if (profile.website.trim().length > 2_048) return 'Website must be 2,048 characters or fewer.'
  if (!isValidBusinessWebsite(profile.website)) return 'Enter a valid website URL beginning with http:// or https://.'
  if (profile.location.trim().length > 160) return 'Business location must be 160 characters or fewer.'
  if (profile.targetAudience.trim().length > 1_000) return 'Target audience must be 1,000 characters or fewer.'
  if (profile.primaryBusinessGoals.trim().length > 1_000) return 'Primary business goals must be 1,000 characters or fewer.'
  return null
}

export function normalizeWorkspaceName(value: unknown): string {
  if (typeof value !== 'string') throw new Error('Workspace name must be text.')
  const normalized = value.trim()
  if (normalized.length < 2 || normalized.length > 80) {
    throw new Error('Workspace name must be between 2 and 80 characters.')
  }
  const hasControlCharacters = [...normalized].some((character) => {
    const code = character.charCodeAt(0)
    return code < 32 || code === 127
  })
  if (hasControlCharacters) throw new Error('Workspace name contains unsupported characters.')
  return normalized
}

export function validateMessageContent(value: unknown, maxLength = 12_000): string | null {
  if (typeof value !== 'string') return 'Message must be text.'
  const normalized = value.trim()
  if (!normalized) return 'Message cannot be empty.'
  if (normalized.length > maxLength) return `Message must be ${maxLength} characters or fewer.`
  return null
}
