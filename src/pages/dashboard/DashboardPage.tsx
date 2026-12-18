import { ArrowRight, ArrowUpRight, BarChart3, BriefcaseBusiness, CircleHelp, FileText, Link2, Megaphone, Sparkles, Target, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

const metrics = [
  { label: 'Audience reached', icon: TrendingUp },
  { label: 'Engagement rate', icon: Target },
  { label: 'Active campaigns', icon: Megaphone },
  { label: 'Content published', icon: FileText },
]

const integrations = [
  { name: 'Google Analytics', detail: 'Website performance', mark: 'G', className: 'google' },
  { name: 'Meta Business', detail: 'Social channels', mark: 'M', className: 'meta' },
  { name: 'Shopify', detail: 'Commerce insights', mark: 'S', className: 'shopify' },
]

export function DashboardPage() {
  const { workspace } = useAuth()

  return <div className="page-stack dashboard-page">
    <div className="page-heading">
      <div>
        <div className="eyebrow"><span className="eyebrow-line" /> WORKSPACE OVERVIEW</div>
        <h1>Good to see you<span className="heading-period">.</span></h1>
        <p className="page-subtitle">A clear view of your marketing starts with verified data.</p>
      </div>
      <Link className="button button-primary" to="/openmind-bot"><Sparkles size={16} />OpenMind Bot</Link>
    </div>

    <section className="dashboard-welcome">
      <div className="dashboard-welcome-content">
        <span className="dashboard-kicker"><BriefcaseBusiness size={15} />{workspace?.name ?? 'Your workspace'}</span>
        <h2>Make better decisions<br /><span>with the full picture.</span></h2>
        <p>Bring your marketing context together, then use OpenMind to explore the next move.</p>
        <Link to="/openmind-bot" className="dashboard-primary-link">Start a conversation <ArrowRight size={16} /></Link>
      </div>
      <div className="dashboard-welcome-aside">
        <div className="insight-glyph"><BarChart3 size={22} /></div>
        <span>YOUR WORKSPACE</span>
        <strong>Built around<br />your business.</strong>
        <Link to="/settings">Complete business profile <ArrowUpRight size={15} /></Link>
      </div>
    </section>

    <section className="metrics-section" aria-labelledby="metrics-title">
      <div className="section-heading">
        <div><h2 id="metrics-title">Performance snapshot</h2><p>Connect a source to see measured results.</p></div>
        <span className="data-status"><i />NO DATA SOURCES</span>
      </div>
      <div className="metrics-grid">
        {metrics.map(({ label, icon: Icon }) => <article className="metric-card" key={label}>
          <div className="metric-top"><span>{label}</span><Icon size={17} /></div>
          <div className="metric-value">—</div>
          <div className="metric-note">Waiting for verified data</div>
        </article>)}
      </div>
    </section>

    <div className="dashboard-grid">
      <section className="panel connections-panel">
        <div className="panel-heading">
          <div><span className="panel-icon"><Link2 size={17} /></span><div><h2>Data sources</h2><p>Connect a channel to build your marketing picture.</p></div></div>
          <Link to="/settings" className="subtle-arrow" aria-label="View integration settings"><ArrowUpRight size={17} /></Link>
        </div>
        <div className="connection-rows">
          {integrations.map(integration => <div className="connection-row" key={integration.name}>
            <span className={`integration-glyph glyph-${integration.className}`}>{integration.mark}</span>
            <span><strong>{integration.name}</strong><small>{integration.detail}</small></span>
            <Link to="/settings" className="connect-button">View status</Link>
          </div>)}
        </div>
        <Link to="/settings" className="panel-footer-link">Manage connected accounts <ArrowRight size={14} /></Link>
      </section>

      <section className="panel activity-panel">
        <div className="panel-heading">
          <div><span className="panel-icon"><CircleHelp size={17} /></span><div><h2>Getting started</h2><p>Set up the foundations for useful insights.</p></div></div>
        </div>
        <div className="getting-started-list">
          <Link to="/settings" className="getting-started-item"><span className="step-number">01</span><span><strong>Add your business context</strong><small>Tell OpinMind what you do.</small></span><ArrowRight size={15} /></Link>
          <Link to="/settings" className="getting-started-item"><span className="step-number">02</span><span><strong>Review data connections</strong><small>See which integrations are available.</small></span><ArrowRight size={15} /></Link>
          <Link to="/openmind-bot" className="getting-started-item"><span className="step-number">03</span><span><strong>Explore OpenMind</strong><small>The AI provider is not connected yet.</small></span><ArrowRight size={15} /></Link>
        </div>
      </section>
    </div>
    <div className="dashboard-footnote"><span><i />WORKSPACE ACTIVE</span><span>Metrics and campaign activity will appear when verified data is available.</span></div>
  </div>
}
