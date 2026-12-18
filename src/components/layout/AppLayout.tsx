import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

export function AppLayout() {
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className={`app-shell${mobileNavigationOpen ? ' mobile-navigation-open' : ''}${sidebarCollapsed ? ' sidebar-is-collapsed' : ''}`}>
      {mobileNavigationOpen && <button className="mobile-nav-backdrop" type="button" onClick={() => setMobileNavigationOpen(false)} aria-label="Close navigation" />}
      <Sidebar
        collapsed={sidebarCollapsed}
        onCollapseToggle={() => setSidebarCollapsed(collapsed => !collapsed)}
        mobileOpen={mobileNavigationOpen}
        onNavigate={() => setMobileNavigationOpen(false)}
      />
      <div className="main-shell">
        <Header mobileNavigationOpen={mobileNavigationOpen} onMenuClick={() => setMobileNavigationOpen(open => !open)} />
        <main className="main-content"><Outlet /></main>
      </div>
    </div>
  )
}
