import { describe, expect, it } from 'vitest'
import { isValidBusinessWebsite, normalizeWorkspaceName, validateBusinessProfile, validateMessageContent } from '../../src/utils/validators'

describe('business profile validation', () => {
  const validProfile = {
    name: 'Northstar Studio',
    industry: 'Technology',
    description: 'Builds software.',
    website: 'https://example.com',
    location: 'Toronto',
    targetAudience: 'Small businesses',
    primaryBusinessGoals: 'Grow subscriptions',
  }

  it('requires a business name and validates website URLs', () => {
    expect(validateBusinessProfile({ ...validProfile, name: ' ' })).toBe('Business name is required.')
    expect(validateBusinessProfile({ ...validProfile, website: 'javascript:alert(1)' })).toContain('valid website URL')
  })

  it('allows optional fields to be blank and accepts a valid profile', () => {
    expect(validateBusinessProfile({
      ...validProfile,
      industry: '',
      description: '',
      website: '',
      location: '',
      targetAudience: '',
      primaryBusinessGoals: '',
    })).toBeNull()
  })
})

describe('business website validation', () => {
  it('allows an omitted optional website', () => expect(isValidBusinessWebsite('')).toBe(true))
  it('accepts HTTP(S) URLs', () => expect(isValidBusinessWebsite('https://example.com')).toBe(true))
  it('rejects unsupported schemes and malformed values', () => {
    expect(isValidBusinessWebsite('javascript:alert(1)')).toBe(false)
    expect(isValidBusinessWebsite('not a URL')).toBe(false)
  })
})

describe('workspace name validation', () => {
  it('trims a valid name and enforces length and safe characters', () => {
    expect(normalizeWorkspaceName('  Northstar Studio  ')).toBe('Northstar Studio')
    expect(() => normalizeWorkspaceName(' ')).toThrow('2 and 80 characters')
    expect(() => normalizeWorkspaceName('a'.repeat(81))).toThrow('2 and 80 characters')
    expect(() => normalizeWorkspaceName('Bad\nName')).toThrow('unsupported characters')
  })
})

describe('message validation', () => {
  it('requires non-empty bounded string content', () => {
    expect(validateMessageContent('  ')).toContain('empty')
    expect(validateMessageContent('hello')).toBeNull()
    expect(validateMessageContent('long', 3)).toContain('3 characters')
    expect(validateMessageContent(null)).toContain('text')
  })
})
