import { OmniMark } from './OmniLogo'
import './Sidebar.css'

const NAV_ITEMS = [
  {
    id: 'home',
    label: 'Dashboard',
    svg: (
      <svg viewBox="0 0 16 16" fill="none" width="15" height="15">
        <rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.25"/>
        <rect x="9"   y="1.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.25"/>
        <rect x="1.5" y="9"   width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.25"/>
        <rect x="9"   y="9"   width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.25"/>
      </svg>
    ),
  },
  {
    id: 'send',
    label: 'Send',
    svg: (
      <svg viewBox="0 0 16 16" fill="none" width="15" height="15">
        <path d="M2 8h12M10 4l4 4-4 4" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    id: 'receive',
    label: 'Receive',
    svg: (
      <svg viewBox="0 0 16 16" fill="none" width="15" height="15">
        <path d="M14 8H2M6 12l-4-4 4-4" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    id: 'tickets',
    label: 'Tickets',
    svg: (
      <svg viewBox="0 0 16 16" fill="none" width="15" height="15">
        <path d="M1.5 6.5A2 2 0 003.5 4.5V4a.5.5 0 01.5-.5h8a.5.5 0 01.5.5v.5a2 2 0 002 2v3a2 2 0 00-2 2v.5a.5.5 0 01-.5.5h-8a.5.5 0 01-.5-.5V13a2 2 0 00-2-2v-3z" stroke="currentColor" strokeWidth="1.2"/>
        <path d="M10.5 4v8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeDasharray="1.5 1.5"/>
      </svg>
    ),
  },
  {
    id: 'invest',
    label: 'Invest',
    svg: (
      <svg viewBox="0 0 16 16" fill="none" width="15" height="15">
        <path d="M2 12l4-5 3 3 5-7" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M11 3h3v3" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    id: 'subscribe',
    label: 'Subscribe',
    svg: (
      <svg viewBox="0 0 16 16" fill="none" width="15" height="15">
        <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.25"/>
        <path d="M8 5.5V8l2 2" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    id: 'profile',
    label: 'Profile',
    svg: (
      <svg viewBox="0 0 16 16" fill="none" width="15" height="15">
        <circle cx="8" cy="5.5" r="2.5" stroke="currentColor" strokeWidth="1.25"/>
        <path d="M2.5 13.5c0-2.485 2.462-4.5 5.5-4.5s5.5 2.015 5.5 4.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/>
      </svg>
    ),
  },
]

export default function Sidebar({ active, onNavigate, wallet, profile, balance, balanceLoading }) {
  const displayName = profile?.username ? `@${profile.username}` : 'Guest'
  const initials = (profile?.username || 'GU').slice(0, 2).toUpperCase()
  const shortAddr = wallet?.address
    ? `${wallet.address.slice(0, 6)}…${wallet.address.slice(-4)}`
    : '0x0000…0000'

  return (
    <aside className="sidebar">

      {/* ── Brand ── */}
      <div className="sb__brand">
        <OmniMark size={24} />
        <span className="sb__wordmark">OMNI</span>
        <span className="sb__beta-badge">BETA</span>
      </div>

      {/* ── Navigation ── */}
      <nav className="sb__nav">
        <div className="sb__group">
          {NAV_ITEMS.map(item => (
            <SidebarItem key={item.id} item={item} active={active} onNavigate={onNavigate} />
          ))}
        </div>
      </nav>

      <div className="sb__spacer" />

      {/* ── Footer ── */}
      <div className="sb__footer">
        
        {/* Gas Sponsored Card */}
        <div className="sb__gas-card">
          <div className="sb__gas-header">
            <span className="sb__gas-lbl">GAS SPONSORED</span>
            <span className="sb__gas-badge">
              <span className="sb__gas-dot" /> LIVE
            </span>
          </div>
          <div className="sb__gas-value">
            {balanceLoading ? (
              <span className="sb__gas-num sb__shimmer">Loading…</span>
            ) : (
              <>
                <span className="sb__gas-num">${balance}</span>
                <span className="sb__gas-suffix">Mock USD</span>
              </>
            )}
          </div>
        </div>

        {/* Profile Card */}
        <div className="sb__profile-card">
          <div className="sb__avatar">{initials}</div>
          <div className="sb__profile-details">
            <span className="sb__profile-name">{displayName}</span>
            <span className="sb__profile-addr">{shortAddr}</span>
          </div>
        </div>

        {/* Network Status */}
        <div className="sb__network-status">
          <span className="sb__network-dot" />
          <span className="sb__network-text">BASE SEPOLIA (SANDBOX)</span>
        </div>
      </div>
    </aside>
  )
}

function SidebarItem({ item, active, onNavigate }) {
  const isActive = active === item.id
  return (
    <button
      id={`nav-${item.id}`}
      className={`sb__item ${isActive ? 'active' : ''}`}
      onClick={() => onNavigate(item.id)}
    >
      <span className="sb__item-icon">{item.svg}</span>
      <span className="sb__item-label">{item.label}</span>
    </button>
  )
}
