import { Menu, Sparkles, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

const titles: Record<string, string> = { '/': 'Dashboard', '/openmind-bot': 'OpenMind Bot', '/campaigns': 'Campaigns', '/analytics': 'Analytics', '/settings': 'Settings' }

export function Header({ mobileNavigationOpen, onMenuClick }: { mobileNavigationOpen: boolean; onMenuClick: () => void }) {
  const { pathname } = useLocation()
  return <header className="topbar">
    <button className="mobile-menu-button" type="button" onClick={onMenuClick} aria-label="Toggle navigation">
      {mobileNavigationOpen ? <X size={19} /> : <Menu size={19} />}
    </button>
    <div className="breadcrumb"><span>OpinMind</span><span className="breadcrumb-slash">/</span><strong>{titles[pathname] ?? 'Dashboard'}</strong></div>
    <div className="topbar-actions">
      <Link className="topbar-ai" to="/openmind-bot"><Sparkles size={15} />Ask OpenMind</Link>
    </div>
  </header>
}
