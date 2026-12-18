import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Building2, LogOut } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { createInitialWorkspace } from '../../services/firebase/firestore.service'
import { getAuthErrorMessage } from '../../services/firebase/auth.service'
import { normalizeWorkspaceName } from '../../utils/validators'

export function WorkspaceSetupPage() {
  const navigate = useNavigate()
  const { user, refreshProfile, signOut } = useAuth()
  const [workspaceName, setWorkspaceName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    let name: string
    try {
      name = normalizeWorkspaceName(workspaceName)
    } catch (cause) {
      setError(getAuthErrorMessage(cause))
      return
    }
    setError('')
    setBusy(true)
    try {
      if (!user) throw new Error('Sign in again before creating a workspace.')
      await createInitialWorkspace(user, name)
      await refreshProfile()
      navigate('/', { replace: true })
    } catch (cause) {
      setError(getAuthErrorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  return <main className="auth-page"><section className="auth-panel setup-panel" aria-labelledby="workspace-setup-title"><span className="auth-brand"><span className="brand-mark">O<span /></span><span>opinmind</span></span><span className="auth-eyebrow"><span className="eyebrow-line" />YOUR FIRST WORKSPACE</span><h1 id="workspace-setup-title">Give your workspace a name.</h1><p className="auth-description">Your account{user?.email ? ` (${user.email})` : ''} is ready. This will be your first marketing workspace.</p>{error && <p className="auth-message auth-message-error" role="alert">{error}</p>}<form className="auth-form" onSubmit={submit}><label className="auth-field">Workspace name<span className="auth-input-wrap"><Building2 size={16} /><input autoFocus name="workspace-name" autoComplete="organization" required minLength={2} maxLength={80} value={workspaceName} onChange={event => setWorkspaceName(event.target.value)} placeholder="For example, Northstar Studio" /></span></label><p className="auth-field-hint">You’ll become this workspace’s owner. Workspace ownership is verified atomically by Firestore rules.</p><button className="button button-primary auth-submit" type="submit" disabled={busy || workspaceName.trim().length < 2}>{busy ? 'Creating workspace…' : 'Create workspace'}<ArrowRight size={15} /></button></form><button type="button" className="auth-back-link setup-signout" onClick={() => void signOut()}><LogOut size={14} />Sign out</button></section><aside className="auth-aside" aria-hidden="true"><span className="auth-aside-mark">O</span><div><span className="auth-aside-eyebrow">A STRONG START</span><h2>One space.<br /><em>Your next move.</em></h2><p>Your private workspace is separated by Firebase membership rules.</p></div><span className="auth-aside-foot">PRIVATE BY WORKSPACE</span></aside></main>
}
