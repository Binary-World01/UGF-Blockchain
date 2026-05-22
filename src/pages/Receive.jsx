import { useState } from 'react'
import { useApp } from '../context/AppContext'
import './Receive.css'

export default function Receive() {
  const { wallet, profile } = useApp()
  const [copied, setCopied] = useState(false)
  const [copiedAddr, setCopiedAddr] = useState(false)
  const [customAmount, setCustomAmount] = useState('')

  const displayName = profile?.username ? `@${profile.username}` : 'No username set'

  function handleCopyUsername() {
    navigator.clipboard.writeText(displayName)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleCopyAddress() {
    if (wallet?.address) {
      navigator.clipboard.writeText(wallet.address)
      setCopiedAddr(true)
      setTimeout(() => setCopiedAddr(false), 2000)
    }
  }

  return (
    <div className="rec page-wrap anim-fade-in">
      {/* ── Topbar ── */}
      <div className="topbar">
        <div className="topbar__left">
          <span className="topbar__eyebrow">Payments</span>
          <span className="topbar__title">Receive Funds</span>
        </div>
        <div className="topbar__right">
          <span className="badge badge-green">
            <span className="dot dot-green dot-pulse" /> Active Network: Base Sepolia
          </span>
        </div>
      </div>

      <div className="rec__body">
        {/* ── Main Panel ── */}
        <div className="rec__main">
          <div className="card rec__qr-card anim-fade-up">
            <div className="rec__qr-glow" />
            <h2 className="rec__card-title">Share payment QR</h2>
            <p className="rec__card-sub">Scan to pay instantly with zero gas fees using Mock USD</p>

            <div className="rec__qr-container">
              <div className="rec__qr-border-corner top-left" />
              <div className="rec__qr-border-corner top-right" />
              <div className="rec__qr-border-corner bottom-left" />
              <div className="rec__qr-border-corner bottom-right" />
              
              <div className="rec__qr-mesh">
                {[...Array(144)].map((_, i) => {
                  // Generate an interesting QR pattern
                  const isCorner = 
                    (i % 12 < 3 && Math.floor(i / 12) < 3) ||
                    (i % 12 >= 9 && Math.floor(i / 12) < 3) ||
                    (i % 12 < 3 && Math.floor(i / 12) >= 9)
                  const isFilled = isCorner || (i * 7 + 13) % 5 === 0 || (i * 3 + 17) % 4 === 0
                  return (
                    <div 
                      key={i} 
                      className={`rec__qr-dot ${isFilled ? 'filled' : ''} ${isCorner ? 'corner' : ''}`} 
                    />
                  )
                })}
              </div>
            </div>

            <div className="rec__profile-badge">
              <span className="rec__profile-at">@</span>
              <span className="rec__profile-name">{profile?.username || 'anonymous'}</span>
            </div>

            <div className="rec__inputs-row">
              <div className="input-group">
                <label className="input-label">Request Specific Amount (MUSD)</label>
                <div className="input-wrap">
                  <span className="input-prefix">$</span>
                  <input 
                    type="number" 
                    className="input input-lg" 
                    placeholder="0.00" 
                    value={customAmount}
                    onChange={e => setCustomAmount(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="rec__actions">
              <button className={`btn btn-primary btn-xl ${copied ? 'btn-success' : ''}`} onClick={handleCopyUsername}>
                <svg viewBox="0 0 16 16" fill="none" width="14" height="14">
                  <path d="M11.5 5.5h-7a1 1 0 00-1 1v7a1 1 0 001 1h7a1 1 0 001-1v-7a1 1 0 00-1-1z" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12.5 10.5h1a1 1 0 001-1v-7a1 1 0 00-1-1h-7a1 1 0 00-1 1v1" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {copied ? 'Copied @username!' : 'Copy @username'}
              </button>
              
              <button className={`btn btn-surface btn-xl ${copiedAddr ? 'btn-success' : ''}`} onClick={handleCopyAddress}>
                {copiedAddr ? 'Copied Address!' : 'Copy Hex Address'}
              </button>
            </div>
          </div>
        </div>

        {/* ── Side Panel (Premium Card Preview) ── */}
        <div className="rec__side">
          <div className="card rec__preview-card anim-scale-in">
            <p className="t-label" style={{ marginBottom: 20 }}>Your Physical Gasless Card</p>

            <div className="rec__hologram-card">
              <div className="rec__holo-wave" />
              <div className="rec__holo-glass" />
              
              <div className="rec__holo-header">
                <span className="rec__holo-logo">Omni</span>
                <span className="rec__holo-network">Base Gasless</span>
              </div>
              
              <div className="rec__holo-chip">
                <div className="chip-line" />
                <div className="chip-line" />
                <div className="chip-line" />
              </div>
              
              <div className="rec__holo-details">
                <div className="rec__holo-addr">
                  {wallet?.address ? (
                    <>
                      <span>{wallet.address.slice(0, 4)}</span>
                      <span>{wallet.address.slice(4, 8)}</span>
                      <span>{wallet.address.slice(8, 12)}</span>
                      <span>{wallet.address.slice(-4)}</span>
                    </>
                  ) : (
                    <span>0x0000 0000 0000 0000</span>
                  )}
                </div>
                <div className="rec__holo-footer">
                  <div>
                    <span className="rec__holo-label">CARDHOLDER</span>
                    <span className="rec__holo-value">{displayName}</span>
                  </div>
                  <div>
                    <span className="rec__holo-label">VALID THRU</span>
                    <span className="rec__holo-value">PERPETUAL</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rec__guide-list" style={{ marginTop: 24 }}>
              <div className="rec__guide-item">
                <div className="rec__guide-num">1</div>
                <div>
                  <h4 className="rec__guide-title">Universal Permits</h4>
                  <p className="rec__guide-desc">The card complies with ERC-3009 gasless permit guidelines.</p>
                </div>
              </div>
              <div className="rec__guide-item">
                <div className="rec__guide-num">2</div>
                <div>
                  <h4 className="rec__guide-title">Self-Sponsoring</h4>
                  <p className="rec__guide-desc">Gas fee is sponsored directly by the Relayer network.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
