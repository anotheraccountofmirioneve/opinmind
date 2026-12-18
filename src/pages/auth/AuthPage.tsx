import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, LockKeyhole, Mail } from 'lucide-react'
import { getAuthErrorMessage, loginWithEmail, registerWithEmail, requestPasswordReset } from '../../services/firebase/auth.service'
import { useAuth } from '../../hooks/useAuth'

export type AuthPageMode = 'sign-in' | 'sign-up' | 'reset-password'

const pageCopy: Record<AuthPageMode, { eyebrow: string; title: string; description: string; submit: string }> = {
  'sign-in': { eyebrow: 'WELCOME BACK', title: 'Sign in to your workspace.', description: 'Pick up where your marketing thinking left off.', submit: 'Sign in' },
  'sign-up': { eyebrow: 'A CLEARER WAY FORWARD', title: 'Create your OpinMind account.', description: 'Start with your account. You’ll set up a workspace next.', submit: 'Create account' },
  'reset-password': { eyebrow: 'ACCOUNT RECOVERY', title: 'Reset your password.', description: 'We’ll send a reset link if an account matches that email.', submit: 'Send reset link' },
}

export function AuthPage({ mode }: { mode: AuthPageMode }) {
  const navigate = useNavigate()
  const { refreshProfile } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const copy = pageCopy[mode]

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    if (mode === 'sign-up' && password !== confirmation) {
      setError('The passwords do not match.')
      return
    }
    setBusy(true)
    try {
      if (mode === 'sign-in') {
        await loginWithEmail(email, password)
      } else if (mode === 'sign-up') {
        const user = await registerWithEmail(email, password)
        await refreshProfile(user)
        navigate('/workspace-setup', { replace: true })
      } else {
        await requestPasswordReset(email)
        setSuccess('If an account exists for that email, a password reset link will be sent.')
      }
    } catch (cause) {
      setError(getAuthErrorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  return <main className="auth-page"><section className="auth-panel" aria-labelledby="auth-title"><Link to="/sign-in" className="auth-brand" aria-label="OpinMind"><span className="brand-mark">O<span /></span><span>opinmind</span></Link><span className="auth-eyebrow"><span className="eyebrow-line" />{copy.eyebrow}</span><h1 id="auth-title">{copy.title}</h1><p className="auth-description">{copy.description}</p>{error && <p className="auth-message auth-message-error" role="alert">{error}</p>}{success && <p className="auth-message auth-message-success" role="status">{success}</p>}<form className="auth-form" onSubmit={submit}><label className="auth-field">Email address<span className="auth-input-wrap"><Mail size={16} /><input type="email" name="email" autoComplete="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} placeholder="you@company.com" /></span></label>{mode !== 'reset-password' && <><label className="auth-field">Password<span className="auth-input-wrap"><LockKeyhole size={16} /><input type="password" name="password" autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'} required minLength={8} maxLength={128} value={password} onChange={event => setPassword(event.target.value)} placeholder={mode === 'sign-up' ? 'At least 8 characters' : 'Enter your password'} /></span></label>{mode === 'sign-up' && <label className="auth-field">Confirm password<span className="auth-input-wrap"><LockKeyhole size={16} /><input type="password" name="confirm-password" autoComplete="new-password" required minLength={8} maxLength={128} value={confirmation} onChange={event => setConfirmation(event.target.value)} placeholder="Re-enter your password" /></span></label>}</>}{mode === 'sign-in' && <div className="auth-forgot-row"><Link to="/forgot-password">Forgot password?</Link></div>}<button className="button button-primary auth-submit" type="submit" disabled={busy || !email.trim() || (mode !== 'reset-password' && (!password || (mode === 'sign-up' && !confirmation)))}>{busy ? 'Please wait…' : copy.submit}<ArrowRight size={15} /></button></form><div className="auth-footer">{mode === 'sign-in' ? <span>New to OpinMind? <Link to="/sign-up">Create an account</Link></span> : mode === 'sign-up' ? <span>Already have an account? <Link to="/sign-in">Sign in</Link></span> : <Link to="/sign-in" className="auth-back-link"><ArrowLeft size={14} /> Back to sign in</Link>}</div><p className="auth-security-note"><LockKeyhole size={13} />Your account is secured by Firebase Authentication.</p></section><aside className="auth-aside" aria-hidden="true"><span className="auth-aside-mark">O</span><div><span className="auth-aside-eyebrow">OPINMIND WORKSPACE</span><h2>Clarity for the<br /><em>next right move.</em></h2><p>Bring your marketing thinking into one intelligent workspace.</p></div><span className="auth-aside-foot">RESEARCH · STRATEGY · ACTION</span></aside></main>
}
