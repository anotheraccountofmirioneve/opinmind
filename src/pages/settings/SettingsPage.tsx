import { useEffect, useState, type FormEvent } from 'react'
import { Building2, Check, CircleAlert, Cloud, Database, KeyRound, LockKeyhole, Palette, Plug, ShieldCheck, Sparkles, Users } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getAuthErrorMessage } from '../../services/firebase/auth.service'
import { getBusinessProfile, saveBusinessProfile } from '../../services/firebase/firestore.service'
import { isFirebaseConfigured } from '../../services/firebase/firebase.config'
import type { BusinessProfileInput } from '../../types/common.types'
import { validateBusinessProfile } from '../../utils/validators'

const sections = [
  { id: 'business', label: 'Business profile', icon: Building2 },
  { id: 'brand', label: 'Brand settings', icon: Palette },
  { id: 'connections', label: 'Connected accounts', icon: Plug },
  { id: 'workspace', label: 'Workspace', icon: Users },
  { id: 'security', label: 'Security & access', icon: LockKeyhole },
]

const emptyBusinessProfile: BusinessProfileInput = {
  name: '',
  industry: '',
  description: '',
  website: '',
  location: '',
  targetAudience: '',
  primaryBusinessGoals: '',
}

const industryOptions = [
  'Professional services',
  'Retail & e-commerce',
  'Technology',
  'Healthcare',
  'Other',
]

export function SettingsPage() {
  const [active, setActive] = useState('business')
  const [notice, setNotice] = useState('')
  const title = sections.find(section => section.id === active)?.label ?? 'Business profile'

  return <div className="page-stack settings-page">
    <div className="page-heading">
      <div>
        <div className="eyebrow"><span className="eyebrow-line" /> MAKE IT YOURS</div>
        <h1>Settings<span className="heading-period">.</span></h1>
        <p className="page-subtitle">Shape your workspace around the way your business works.</p>
      </div>
    </div>
    <div className="settings-layout">
      <nav className="settings-nav" aria-label="Settings sections">
        {sections.map(({ id, label, icon: Icon }) => <button
          className={active === id ? 'settings-nav-item selected' : 'settings-nav-item'}
          key={id}
          onClick={() => setActive(id)}
        >
          <Icon size={16} />{label}
        </button>)}
      </nav>
      <div className="settings-content">
        <div className="settings-content-heading">
          <div>
            <h2>{title}</h2>
            <p>{active === 'business' ? 'A little context helps OpinMind make your workspace more useful.' : `Manage your ${title.toLowerCase()} for this workspace.`}</p>
          </div>
          <span className="save-state"><span className="status-dot" />{active === 'business' ? 'WORKSPACE PROFILE' : 'LOCAL ONLY'}</span>
        </div>
        {notice && <div className="integration-notice inline-notice" role="status">
          <CircleAlert size={16} /><span>{notice}</span>
          <button aria-label="Dismiss notice" onClick={() => setNotice('')}>×</button>
        </div>}
        {active === 'business'
          ? <BusinessProfileSettings onLogoChange={() => setNotice('Profile image changes are not implemented yet; no image was saved.')} />
          : <SettingsPanel id={active} onConnect={() => setNotice(active === 'connections' ? 'Provider connections require their integration credentials and authorization flow; none is enabled.' : 'This settings workflow is not implemented yet; no changes were saved.')} />}
      </div>
    </div>
    <section className="settings-foundation">
      <div className="foundation-header">
        <span><ShieldCheck size={17} /></span>
        <div>
          <strong>Infrastructure status</strong>
          <small>{isFirebaseConfigured ? 'Firebase web configuration is present; service access and rules still need verification.' : 'Integration foundations are present. Firebase web configuration has not been added.'}</small>
        </div>
      </div>
      <div className="foundation-grid">
        <div><Cloud size={16} /><span>Firebase project</span><b>{isFirebaseConfigured ? 'Client configured' : 'Not configured'}</b></div>
        <div><Database size={16} /><span>Firestore & Storage</span><b>{isFirebaseConfigured ? 'Access unverified' : 'Not configured'}</b></div>
        <div><KeyRound size={16} /><span>AI provider</span><b>Not configured</b></div>
        <div><Sparkles size={16} /><span>OpenMind model</span><b>Not connected</b></div>
      </div>
    </section>
  </div>
}

function BusinessProfileSettings({ onLogoChange }: { onLogoChange: () => void }) {
  const { membership, workspace } = useAuth()
  const workspaceId = workspace?.workspaceId
  const [profile, setProfile] = useState<BusinessProfileInput>(emptyBusinessProfile)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loadAttempt, setLoadAttempt] = useState(0)
  const canEdit = membership !== null && ['owner', 'admin', 'editor'].includes(membership.role)

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')
    setProfile(emptyBusinessProfile)

    if (!workspaceId) {
      setLoadError('No active workspace is available. Sign in again and retry.')
      setLoading(false)
      return () => { active = false }
    }

    void getBusinessProfile(workspaceId)
      .then(record => {
        if (!active || !record) return
        setProfile({
          name: record.name ?? '',
          industry: record.industry ?? '',
          description: record.description ?? '',
          website: record.website ?? '',
          location: record.location ?? '',
          targetAudience: record.targetAudience ?? '',
          primaryBusinessGoals: record.primaryBusinessGoals ?? '',
        })
      })
      .catch(cause => {
        if (active) setLoadError(`Could not load the business profile. ${getAuthErrorMessage(cause)}`)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [workspaceId, loadAttempt])

  function updateField(field: keyof BusinessProfileInput, value: string) {
    setProfile(current => ({ ...current, [field]: value }))
    setError('')
    setSuccess('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    if (!canEdit) {
      setError('You have view-only access to this business profile.')
      return
    }
    if (!workspaceId) {
      setError('No active workspace is available. Sign in again and retry.')
      return
    }

    const validationError = validateBusinessProfile(profile)
    if (validationError) {
      setError(validationError)
      return
    }

    const savedProfile: BusinessProfileInput = {
      name: profile.name.trim(),
      industry: profile.industry.trim(),
      description: profile.description.trim(),
      website: profile.website.trim(),
      location: profile.location.trim(),
      targetAudience: profile.targetAudience.trim(),
      primaryBusinessGoals: profile.primaryBusinessGoals.trim(),
    }

    setSaving(true)
    try {
      await saveBusinessProfile(workspaceId, savedProfile)
      setProfile(savedProfile)
      setSuccess('Business profile saved.')
    } catch (cause) {
      setError(`Could not save the business profile. ${getAuthErrorMessage(cause)}`)
    } finally {
      setSaving(false)
    }
  }

  const disabled = loading || saving || !canEdit

  return <div className="settings-form">
    <div className="profile-logo-row">
      <div className="business-monogram">{workspace?.name?.charAt(0).toUpperCase() || 'O'}</div>
      <div><strong>{workspace?.name ?? 'Your workspace'}</strong><small>Business profile for this workspace</small></div>
      <button className="button button-secondary button-small" type="button" onClick={onLogoChange}>Change logo</button>
    </div>
    {loading && <p role="status">Loading business profile…</p>}
    {!loading && loadError && <div className="integration-notice inline-notice" role="alert">
      <CircleAlert size={16} /><span>{loadError}</span>
      <button className="button button-secondary button-small" type="button" onClick={() => setLoadAttempt(value => value + 1)}>Retry</button>
    </div>}
    {!loading && !loadError && <form onSubmit={submit} noValidate>
      <label className="field-label">Business name *
        <input
          autoComplete="organization"
          required
          maxLength={120}
          value={profile.name}
          onChange={event => updateField('name', event.target.value)}
          placeholder="Your business name"
          disabled={disabled}
        />
      </label>
      <label className="field-label">Website
        <input
          type="url"
          autoComplete="url"
          maxLength={2048}
          value={profile.website}
          onChange={event => updateField('website', event.target.value)}
          placeholder="https://yourbusiness.com"
          disabled={disabled}
        />
      </label>
      <label className="field-label">Industry
        <select value={profile.industry} onChange={event => updateField('industry', event.target.value)} disabled={disabled}>
          <option value="">Select your industry</option>
          {profile.industry && !industryOptions.includes(profile.industry) && <option value={profile.industry}>{profile.industry}</option>}
          {industryOptions.map(industry => <option key={industry} value={industry}>{industry}</option>)}
        </select>
      </label>
      <label className="field-label">Business description
        <textarea
          rows={4}
          maxLength={2000}
          value={profile.description}
          onChange={event => updateField('description', event.target.value)}
          placeholder="What does your business do?"
          disabled={disabled}
        />
      </label>
      <label className="field-label">Business location
        <input
          maxLength={160}
          value={profile.location}
          onChange={event => updateField('location', event.target.value)}
          placeholder="City, region, or service area"
          disabled={disabled}
        />
      </label>
      <label className="field-label">Target audience
        <textarea
          rows={3}
          maxLength={1000}
          value={profile.targetAudience}
          onChange={event => updateField('targetAudience', event.target.value)}
          placeholder="Who does your business serve?"
          disabled={disabled}
        />
      </label>
      <label className="field-label">Primary business goals
        <textarea
          rows={3}
          maxLength={1000}
          value={profile.primaryBusinessGoals}
          onChange={event => updateField('primaryBusinessGoals', event.target.value)}
          placeholder="What are your main business goals?"
          disabled={disabled}
        />
      </label>
      {!canEdit && <p role="note">You have view-only access to this business profile.</p>}
      {error && <div className="integration-notice inline-notice" role="alert"><CircleAlert size={16} /><span>{error}</span></div>}
      {success && <div className="integration-notice inline-notice" role="status"><Check size={16} /><span>{success}</span></div>}
      <div className="form-footer">
        <span>Changes are saved to this workspace’s Firestore profile.</span>
        <button className="button button-primary button-small" type="submit" disabled={disabled}>
          <Check size={14} />{saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>}
  </div>
}

function SettingsPanel({ id, onConnect }: { id: string; onConnect: () => void }) {
  const details: Record<string, { icon: typeof Building2; heading: string; body: string; action: string }> = {
    brand: { icon: Palette, heading: 'Build a brand that feels like you.', body: 'Voice, colors, and creative guidelines help keep future content consistent.', action: 'Add brand guidelines' },
    connections: { icon: Plug, heading: 'Your channels, in one place.', body: 'Connect the platforms you already use. OpinMind will only display data after a verified connection.', action: 'Explore connections' },
    workspace: { icon: Users, heading: 'Good work happens together.', body: 'Invite teammates and assign workspace access once authentication is configured.', action: 'Manage team' },
    security: { icon: LockKeyhole, heading: 'Your workspace stays yours.', body: 'Authentication, membership checks, and Firestore rules must be configured before protected business data is enabled.', action: 'Review setup' },
  }
  const item = details[id]
  const Icon = item.icon
  return <div className="settings-panel-empty"><span className="empty-state-icon"><Icon size={20} /></span><h3>{item.heading}</h3><p>{item.body}</p><button className="button button-secondary" onClick={onConnect}>{item.action}</button></div>
}
