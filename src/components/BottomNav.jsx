import './BottomNav.css'

const NAV_ITEMS = [
  { id: 'home', icon: '⌂', label: 'Home' },
  { id: 'send', icon: '↑', label: 'Send' },
  { id: 'receive', icon: '↓', label: 'Receive' },
  { id: 'tickets', icon: '🎟', label: 'Tickets' },
  { id: 'profile', icon: '◎', label: 'Profile' },
]

export default function BottomNav({ active, onNavigate }) {
  return (
    <nav className="bottom-nav">
      {NAV_ITEMS.map(item => (
        <button
          key={item.id}
          id={`nav-${item.id}`}
          className={`bottom-nav__item ${active === item.id ? 'active' : ''}`}
          onClick={() => onNavigate(item.id)}
        >
          <span className="bottom-nav__icon">{item.icon}</span>
          <span className="bottom-nav__label">{item.label}</span>
        </button>
      ))}
    </nav>
  )
}
