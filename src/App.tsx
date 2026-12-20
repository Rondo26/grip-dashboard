import type { ComponentType } from 'react'
import { StoreProvider } from './data/store'
import { ThemeProvider } from './theme'
import { useHashRoute } from './router'
import Layout from './components/Layout'
import { ToastProvider } from './components/ui'
import Overview from './pages/Overview'
import Transactions from './pages/Transactions'
import Cashflow from './pages/Cashflow'
import Accounts from './pages/Accounts'
import Budget from './pages/Budget'
import Goals from './pages/Goals'
import Settings from './pages/Settings'

const routes: Record<string, { title: string; sub: string; component: ComponentType }> = {
  overzicht: { title: 'Overzicht', sub: 'Je financiën in één oogopslag', component: Overview },
  transacties: { title: 'Transacties', sub: 'Alle inkomsten en uitgaven beheren', component: Transactions },
  kasstroom: { title: 'Kasstroom', sub: 'Inkomen versus uitgaven analyseren', component: Cashflow },
  rekeningen: { title: 'Rekeningen', sub: 'Saldi en ontwikkeling per rekening', component: Accounts },
  budget: { title: 'Budget', sub: 'Bestedingen per categorie bewaken', component: Budget },
  doelen: { title: 'Doelen', sub: 'Sparen naar je spaardoelen', component: Goals },
  instellingen: { title: 'Instellingen', sub: 'Thema, categorieën, regels en data', component: Settings },
}

function Shell() {
  const route = useHashRoute()
  const current = routes[route] ?? routes.overzicht
  const Page = current.component
  return (
    <Layout route={route} title={current.title} sub={current.sub}>
      <Page key={route} />
    </Layout>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <StoreProvider>
        <ToastProvider>
          <Shell />
        </ToastProvider>
      </StoreProvider>
    </ThemeProvider>
  )
}
