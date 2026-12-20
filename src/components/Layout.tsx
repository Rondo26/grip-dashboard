import type { ReactNode } from 'react'
import { Icon, type IconName } from './icons'
import { useTheme } from '../theme'

const navItems: { id: string; label: string; icon: IconName }[] = [
  { id: 'overzicht', label: 'Overzicht', icon: 'home' },
  { id: 'transacties', label: 'Transacties', icon: 'receipt' },
  { id: 'kasstroom', label: 'Kasstroom', icon: 'chart' },
  { id: 'rekeningen', label: 'Rekeningen', icon: 'wallet' },
  { id: 'budget', label: 'Budget', icon: 'target' },
  { id: 'doelen', label: 'Doelen', icon: 'flag' },
]

const manageItems: { id: string; label: string; icon: IconName }[] = [
  { id: 'instellingen', label: 'Instellingen', icon: 'settings' },
]

function Brand() {
  return (
    <div className="brand">
      <span className="logo">
        <Icon name="chart" size={20} />
      </span>
      <span>
        <b>Grip</b>
        <small>financieel dashboard</small>
      </span>
    </div>
  )
}

export default function Layout({
  route,
  title,
  sub,
  children,
}: {
  route: string
  title: string
  sub: string
  children: ReactNode
}) {
  const { theme, toggle } = useTheme()

  const link = (item: { id: string; label: string; icon: IconName }) => (
    <a key={item.id} href={`#/${item.id}`} className={route === item.id ? 'active' : ''}>
      <Icon name={item.icon} />
      {item.label}
    </a>
  )

  return (
    <div className="app">
      <aside className="sidebar">
        <Brand />
        <nav className="nav">
          {navItems.map(link)}
          <div className="sep">Beheer</div>
          {manageItems.map(link)}
        </nav>
        <div className="spacer" />
        <button type="button" className="theme-toggle" onClick={toggle}>
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          {theme === 'dark' ? 'Licht thema' : 'Donker thema'}
        </button>
      </aside>
      <div className="main">
        <div className="mobile-bar">
          <Brand />
          <button type="button" className="icon-btn" onClick={toggle} aria-label="Thema wisselen">
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </div>
        <nav className="mobile-nav">
          {[...navItems, ...manageItems].map((item) => (
            <a key={item.id} href={`#/${item.id}`} className={route === item.id ? 'active' : ''}>
              {item.label}
            </a>
          ))}
        </nav>
        <header className="topbar">
          <div>
            <h1>{title}</h1>
            <p className="sub">{sub}</p>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  )
}
