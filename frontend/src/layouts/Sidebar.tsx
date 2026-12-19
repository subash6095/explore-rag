import { Menu } from 'primereact/menu'
import type { MenuItem } from 'primereact/menuitem'
import { Sidebar as Drawer } from 'primereact/sidebar'
import { NavLink } from 'react-router'
import { NAV_ITEMS } from './navItems'

interface NavProps {
  collapsed?: boolean
  onNavigate?: () => void
}

function SideNav({ collapsed = false, onNavigate }: NavProps) {
  const model: MenuItem[] = NAV_ITEMS.map((item) => ({
    label: item.label,
    template: () => (
      <NavLink
        to={item.path}
        end={item.path === '/'}
        className={({ isActive }) => `p-menuitem-link nav-link${isActive ? ' nav-link-active' : ''}`}
        title={collapsed ? item.label : undefined}
        aria-label={collapsed ? item.label : undefined}
        onClick={onNavigate}
      >
        <span className={`pi ${item.icon} p-menuitem-icon`} aria-hidden="true" />
        {!collapsed && <span className="p-menuitem-text">{item.label}</span>}
      </NavLink>
    ),
  }))
  return (
    <nav aria-label="Main">
      <Menu model={model} className="side-menu" />
    </nav>
  )
}

interface Props {
  isMobile: boolean
  collapsed: boolean
  drawerOpen: boolean
  onCloseDrawer: () => void
}

/** Desktop: fixed collapsible column. Small screens: PrimeReact drawer toggled from the header. */
export function Sidebar({ isMobile, collapsed, drawerOpen, onCloseDrawer }: Props) {
  if (isMobile) {
    return (
      <Drawer visible={drawerOpen} onHide={onCloseDrawer} header="Menu" aria-label="Navigation drawer">
        <SideNav onNavigate={onCloseDrawer} />
      </Drawer>
    )
  }
  return (
    <aside className={`app-sidebar${collapsed ? ' collapsed' : ''}`}>
      <SideNav collapsed={collapsed} />
    </aside>
  )
}
