import { NavLink } from 'react-router-dom'
import { ChartNoAxesCombined, ChevronRight, LayoutDashboard, LogOut, Megaphone, PanelLeftClose, Settings2, Sparkles } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

const links = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'OpenMind Bot', to: '/openmind-bot', icon: Sparkles },
  { label: 'Campaigns', to: '/campaigns', icon: Megaphone },
  { label: 'Analytics', to: '/analytics', icon: ChartNoAxesCombined },
]

export function Sidebar({ collapsed, onCollapseToggle, mobileOpen, onNavigate }: { collapsed: boolean; onCollapseToggle: () => void; mobileOpen: boolean; onNavigate: () => void }) {
  const { user, profile, membership, workspace, signOut } = useAuth()
  const accountName = profile?.displayName || user?.displayName || user?.email || 'Account'
  const accountInitial = accountName.charAt(0).toUpperCase() || 'U'
  const workspaceName = workspace?.name || 'Your workspace'
  const workspaceInitial = workspaceName.charAt(0).toUpperCase() || 'W'
  return (
    <aside className={`sidebar${collapsed ? ' sidebar-collapsed' : ''}${mobileOpen ? ' sidebar-mobile-open' : ''}`}>
      <div className="brand-row">
        <NavLink className="brand" to="/" aria-label="OpinMind home" onClick={onNavigate}><span className="brand-mark">O<span /></span><span className="brand-name">opinmind</span></NavLink>
        <button
          className="icon-button collapse-button"
          type="button"
          onClick={onCollapseToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <PanelLeftClose className="collapse-icon-expanded" size={17} />
          <ChevronRight className="collapse-icon-collapsed" size={19} />
        </button>
      </div>
      <div className="workspace-switcher"><span className="workspace-avatar">{workspaceInitial}</span><span className="workspace-copy"><strong>{workspaceName}</strong><small>{membership?.role ?? 'Workspace'} workspace</small></span></div>
      <div className="nav-section-label">WORKSPACE</div>
      <nav className="primary-nav" aria-label="Primary navigation">
        {links.map(({ label, to, icon: Icon }) => <NavLink key={to} to={to} end={to === '/'} onClick={onNavigate} title={collapsed ? label : undefined} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={17} /><span>{label}</span></NavLink>)}
      </nav>
      <div className="sidebar-note">
        <span className="sidebar-note-label">WORKSPACE STATUS</span>
        <strong>Ready to get started</strong>
        <p>Connect your marketing data to unlock verified insights.</p>
        <NavLink to="/settings" onClick={onNavigate}>View settings <span aria-hidden="true">→</span></NavLink>
      </div>
      <div className="sidebar-bottom">
        <NavLink to="/settings" onClick={onNavigate} title={collapsed ? 'Settings' : undefined} className={({ isActive }) => `nav-link settings-link ${isActive ? 'active' : ''}`}><Settings2 size={17} /><span>Settings</span></NavLink>
        <button className="profile-row" aria-label={`Sign out ${accountName}`} title="Sign out" onClick={() => void signOut()}><span className="profile-avatar">{accountInitial}</span><span className="workspace-copy"><strong>{accountName}</strong><small>Sign out</small></span><LogOut size={15} /></button>
      </div>
    </aside>
  )
}
