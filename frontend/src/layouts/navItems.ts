export interface NavItem {
  path: string
  label: string
  icon: string
}

/** Single source for the side menu. Angular equivalent: the routes' `data` used to build a menu. */
export const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Chat', icon: 'pi-comments' },
  { path: '/documents', label: 'Documents', icon: 'pi-file-pdf' },
  { path: '/settings', label: 'Model Settings', icon: 'pi-cog' },
  { path: '/notes', label: 'Interview Notes', icon: 'pi-book' },
]
