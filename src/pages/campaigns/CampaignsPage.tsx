import { useState } from 'react'
import { ArrowRight, CircleAlert, Megaphone, Plus, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

export function CampaignsPage() {
  const [notice, setNotice] = useState('')

  function unavailable() {
    setNotice('Campaign records are not persisted yet. No campaign was created.')
  }

  return <div className="page-stack campaigns-page">
    <div className="page-heading">
      <div>
        <div className="eyebrow"><span className="eyebrow-line" /> PLAN AND ORGANISE</div>
        <h1>Campaigns<span className="heading-period">.</span></h1>
        <p className="page-subtitle">Keep campaign goals, plans, and creative work moving together.</p>
      </div>
      <button className="button button-primary" type="button" onClick={unavailable}><Plus size={16} />New campaign</button>
    </div>
    {notice && <div className="integration-notice inline-notice" role="status"><CircleAlert size={16} /><span>{notice}</span><button aria-label="Dismiss notice" onClick={() => setNotice('')}>×</button></div>}
    <section className="campaigns-empty panel">
      <div className="campaigns-empty-main">
        <span className="campaigns-empty-icon"><Megaphone size={22} /></span>
        <span className="eyebrow">CAMPAIGN WORKSPACE</span>
        <h2>Your campaign list<br /><span>starts here.</span></h2>
        <p>Campaign creation and storage are not connected yet. You can use OpenMind to explore an idea, but it will not create or save a campaign.</p>
        <div className="campaigns-empty-actions">
          <button className="button button-secondary" type="button" onClick={unavailable}><Plus size={15} />Create campaign</button>
          <Link to="/openmind-bot" className="text-link"><Sparkles size={15} />Explore an idea with OpenMind <ArrowRight size={14} /></Link>
        </div>
      </div>
      <div className="campaigns-empty-aside">
        <span className="aside-index">01 / CAMPAIGNS</span>
        <div className="campaigns-outline"><i /><i /><i /></div>
        <span>NO CAMPAIGNS SAVED</span>
      </div>
    </section>
  </div>
}
