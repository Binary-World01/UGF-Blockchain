import { useApp } from '../context/AppContext'
import './Profile.css'

export default function Profile() {
  const { wallet, profile, balance, disconnect } = useApp()
  const displayName = profile?.username ? `@${profile.username}` : 'Anonymous'
  const addr = wallet?.address || ''
  const initials = (profile?.username || 'GU').slice(0,2).toUpperCase()

  return (
    <div className="prof page-wrap">
      <div className="topbar">
        <div className="topbar__left">
          <span className="topbar__eyebrow">Account</span>
          <span className="topbar__title">Profile</span>
        </div>
        {wallet && (
          <div className="topbar__right">
            <button id="btn-disconnect" className="btn btn-danger btn-sm" onClick={disconnect}>Disconnect</button>
          </div>
        )}
      </div>

      <div className="prof__body">
        <div className="prof__main">
          {/* Identity card */}
          <div className="card prof__id">
            <div className="prof__avatar">{initials}</div>
            <div className="prof__id-info">
              <h2 className="prof__name">{displayName}</h2>
              {addr && <code className="prof__addr">{addr.slice(0,12)}…{addr.slice(-8)}</code>}
              <div className="prof__balance">
                <span className="prof__balance-num">${balance}</span>
                <span className="prof__balance-tag">Mock USD</span>
              </div>
            </div>
          </div>

          {/* Account details */}
          <div className="card">
            <p className="t-label" style={{marginBottom:12}}>Account</p>
            <div className="detail-row">
              <span className="detail-row__label">Username</span>
              <span className="detail-row__val">{profile?.username ? `@${profile.username}` : <span style={{color:'var(--text-quaternary)'}}>Not set</span>}</span>
            </div>
            <div className="detail-row">
              <span className="detail-row__label">Wallet</span>
              <span className="detail-row__val" style={{fontFamily:'monospace',fontSize:11}}>{addr ? `${addr.slice(0,14)}…` : 'Not connected'}</span>
            </div>
            <div className="detail-row">
              <span className="detail-row__label">Balance</span>
              <span className="detail-row__val green">${balance} Mock USD</span>
            </div>
            <div className="detail-row">
              <span className="detail-row__label">Network</span>
              <span className="badge badge-green"><span className="dot dot-green dot-pulse" style={{width:5,height:5}}/> Base Sepolia</span>
            </div>
          </div>
        </div>

        <div className="prof__side">
          {/* System */}
          <div className="card">
            <p className="t-label" style={{marginBottom:12}}>System</p>
            <div className="detail-row"><span className="detail-row__label">Version</span><span className="detail-row__val">Omni v1.0</span></div>
            <div className="detail-row"><span className="detail-row__label">Gas model</span><span className="detail-row__val blue">UGF ERC-3009</span></div>
            <div className="detail-row"><span className="detail-row__label">Chain ID</span><span className="detail-row__val">84532</span></div>
            <div className="detail-row"><span className="detail-row__label">Stage</span><span className="badge badge-amber">Testnet</span></div>
          </div>

          {/* Links */}
          <div className="card prof__links">
            <p className="t-label" style={{marginBottom:8}}>Resources</p>
            {[
              {label:'UGF Documentation', href:'https://universalgasframework.com/docs'},
              {label:'Testnet Faucet',     href:'https://universalgasframework.com/faucets'},
              {label:'UGF Scan',           href:'https://ugfscan.com'},
              {label:'Base Sepolia Explorer', href:'https://sepolia.basescan.org'},
            ].map(l => (
              <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="prof__link">
                {l.label}
                <svg viewBox="0 0 14 14" fill="none" width="12" height="12">
                  <path d="M3 11L11 3M7 3h4v4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
