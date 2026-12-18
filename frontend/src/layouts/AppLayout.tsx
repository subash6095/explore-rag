import { useState } from 'react'
import { Outlet } from 'react-router'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { Footer } from './Footer'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

/** The shell: header on top, side menu on the left, routed page in the middle, footer below. */
export function AppLayout() {
  const isMobile = useMediaQuery('(max-width: 960px)')
  const [collapsed, setCollapsed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <div className="app-shell">
      <Header onToggleMenu={() => (isMobile ? setDrawerOpen((o) => !o) : setCollapsed((c) => !c))} />
      <div className="app-body">
        <Sidebar
          isMobile={isMobile}
          collapsed={collapsed}
          drawerOpen={drawerOpen}
          onCloseDrawer={() => setDrawerOpen(false)}
        />
        <main className="app-main" id="main">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  )
}
