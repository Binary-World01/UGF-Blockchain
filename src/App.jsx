import { useState } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import Sidebar from './components/Sidebar'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import Send from './pages/Send'
import Receive from './pages/Receive'
import Tickets from './pages/Tickets'
import Invest from './pages/Invest'
import Subscriptions from './pages/Subscriptions'
import Profile from './pages/Profile'

function AppInner() {
  const { wallet, profile, balance, balanceLoading } = useApp()
  const [page, setPage] = useState('home')
  const [onboarded, setOnboarded] = useState(() => {
    return !!localStorage.getItem('omni_wallet')
  })

  if (!onboarded && (!wallet || !profile)) {
    return <Onboarding onComplete={() => setOnboarded(true)} />
  }

  const nav = (p) => setPage(p)

  const renderPage = () => {
    if (page === 'home')      return <Dashboard onNavigate={nav} />
    if (page === 'send')      return <Send onNavigate={nav} />
    if (page === 'profile')   return <Profile onNavigate={nav} />
    if (page === 'receive')   return <Receive onNavigate={nav} />
    if (page === 'tickets')   return <Tickets onNavigate={nav} />
    if (page === 'invest')    return <Invest onNavigate={nav} />
    if (page === 'subscribe') return <Subscriptions onNavigate={nav} />
    return <Dashboard onNavigate={nav} />
  }

  return (
    <div className="app-shell">
      <Sidebar active={page} onNavigate={nav} wallet={wallet} profile={profile} balance={balance} balanceLoading={balanceLoading} />
      <main className="main-area">{renderPage()}</main>
    </div>
  )
}

export default function App() {
  return <AppProvider><AppInner /></AppProvider>
}
