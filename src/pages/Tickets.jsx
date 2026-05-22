import { useState } from 'react'
import { useApp } from '../context/AppContext'
import './Tickets.css'

const EVENTS = [
  { id: 'base-hack', name: 'Base Hackathon Night', meta: 'May 24 · 42 seats left', price: '15.00', badge: 'badge-violet', theme: 'var(--violet-500)', bg: 'rgba(139,92,246,0.1)' },
  { id: 'web3-builder', name: 'Web3 Builder Meetup', meta: 'June 1 · 120 seats left', price: '5.00', badge: 'badge-green', theme: 'var(--green-500)', bg: 'rgba(34,197,94,0.1)' },
  { id: 'defi-summit', name: 'DeFi Summit 2026', meta: 'June 15 · 8 seats left', price: '50.00', badge: 'badge-red', theme: 'var(--red-500)', bg: 'rgba(239,68,68,0.1)' }
]

function generateTicketId() {
  return 'OMNI-TKT-' + Math.floor(100000 + Math.random() * 900000)
}

function generatePassId() {
  return Math.floor(1000 + Math.random() * 9000)
}

export default function Tickets() {
  const { balance, deductVirtualBalance } = useApp()
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [checkoutStep, setCheckoutStep] = useState(0) // 0: Idle, 1: Quote, 2: Settle, 3: Execute, 4: Confirmed
  const [myTickets, setMyTickets] = useState([])

  async function handleMint(ev) {
    if (parseFloat(balance) < parseFloat(ev.price)) {
      alert("Insufficient balance! Claim some Mock USD first.")
      return
    }
    
    // Create new pass details inside handler
    const tktDetails = {
      ...ev,
      ticketId: generateTicketId(),
      passId: generatePassId(),
      purchaseDate: new Date().toLocaleDateString()
    }
    setSelectedEvent(tktDetails)
    setCheckoutStep(1)

    // Step 1: Getting Quote
    await new Promise(r => setTimeout(r, 1000))
    setCheckoutStep(2)

    // Step 2: Settle gas (ERC-3009 Permit sign)
    await new Promise(r => setTimeout(r, 1200))
    setCheckoutStep(3)

    // Step 3: Relayer Executes On-Chain
    await new Promise(r => setTimeout(r, 1500))
    
    // Success: Deduct balance locally & save NFT ticket
    deductVirtualBalance(ev.price)
    setMyTickets([tktDetails, ...myTickets])
    setCheckoutStep(4)
  }

  return (
    <div className="tkt page-wrap anim-fade-in">
      {/* ── Topbar ── */}
      <div className="topbar">
        <div className="topbar__left">
          <span className="topbar__eyebrow">NFT Gatekeeper</span>
          <span className="topbar__title">Event Tickets</span>
        </div>
        <div className="topbar__right">
          <span className="badge badge-violet">Powered by UGF Gasless Permits</span>
        </div>
      </div>

      <div className="tkt__body">
        {/* ── Event Feed ── */}
        <div className="tkt__main">
          {checkoutStep > 0 && checkoutStep < 4 && (
            <div className="card tkt__progress-card anim-scale-in">
              <h3 className="tkt__progress-title">Minting NFT Event Pass</h3>
              <p className="tkt__progress-sub">Processing gasless checkout via Universal Gas Framework...</p>

              <div className="tkt__steps">
                <div className={`tkt__step ${checkoutStep >= 1 ? 'active' : ''} ${checkoutStep > 1 ? 'done' : ''}`}>
                  <div className="tkt__step-circle">
                    {checkoutStep > 1 ? '✓' : <span className="spinner" />}
                  </div>
                  <div>
                    <h4 className="tkt__step-label">1. Requesting Quote</h4>
                    <p className="tkt__step-desc">Finding best path & gas sponsorship rates</p>
                  </div>
                </div>

                <div className={`tkt__step ${checkoutStep >= 2 ? 'active' : ''} ${checkoutStep > 2 ? 'done' : ''}`}>
                  <div className="tkt__step-circle">
                    {checkoutStep > 2 ? '✓' : checkoutStep === 2 ? <span className="spinner" /> : '2'}
                  </div>
                  <div>
                    <h4 className="tkt__step-label">2. Signing Permit (ERC-3009)</h4>
                    <p className="tkt__step-desc">Approving ticket cost gasless via local wallet</p>
                  </div>
                </div>

                <div className={`tkt__step ${checkoutStep >= 3 ? 'active' : ''}`}>
                  <div className="tkt__step-circle">
                    {checkoutStep === 3 ? <span className="spinner" /> : '3'}
                  </div>
                  <div>
                    <h4 className="tkt__step-label">3. Relayer Execution</h4>
                    <p className="tkt__step-desc">Broadcasting Base transaction sponsored by Omni Relayer</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {checkoutStep === 4 && (
            <div className="card tkt__success-card anim-scale-in">
              <div className="tkt__success-icon">🎫</div>
              <h3 className="tkt__success-title">NFT Minted Successfully!</h3>
              <p className="tkt__success-sub">Your gasless ticket has been written to the registry.</p>
              
              {selectedEvent && (
                <div className="tkt__visual-ticket animate-glow">
                  <div className="tkt__visual-left">
                    <span className="tkt__visual-org">OMNI EVENTS</span>
                    <h2 className="tkt__visual-name">{selectedEvent.name}</h2>
                    <div className="tkt__visual-row">
                      <div>
                        <span className="tkt__visual-meta-lbl">DATE</span>
                        <span className="tkt__visual-meta-val">{selectedEvent.meta.split('·')[0]}</span>
                      </div>
                      <div>
                        <span className="tkt__visual-meta-lbl">PASS ID</span>
                        <span className="tkt__visual-meta-val">#{selectedEvent.passId}</span>
                      </div>
                    </div>
                  </div>
                  <div className="tkt__visual-divider">
                    <div className="notch-top" />
                    <div className="dashed-line" />
                    <div className="notch-bottom" />
                  </div>
                  <div className="tkt__visual-right">
                    <div className="tkt__visual-qr">
                      {[...Array(25)].map((_, i) => (
                        <div key={i} className="qr-dot" style={{ background: (i % 2 === 0 || i % 3 === 0) ? '#fff' : 'transparent' }} />
                      ))}
                    </div>
                    <span className="tkt__visual-stub-id">GASLESS MUSD</span>
                  </div>
                </div>
              )}

              <button className="btn btn-surface btn-lg" onClick={() => setCheckoutStep(0)}>
                Browse more events
              </button>
            </div>
          )}

          {checkoutStep === 0 && (
            <div className="card">
              <p className="t-label" style={{ marginBottom: 16 }}>Available NFT Tickets</p>
              <div className="tkt__list">
                {EVENTS.map(ev => (
                  <div key={ev.id} className="tkt__item">
                    <div className="tkt__item-symbol" style={{ background: ev.bg, color: ev.theme }}>
                      🎟
                    </div>
                    <div className="tkt__item-info">
                      <span className="tkt__item-name">{ev.name}</span>
                      <span className="tkt__item-meta">{ev.meta}</span>
                    </div>
                    <div className="tkt__item-action">
                      <div className="tkt__price-tag">${ev.price} <span className="tkt__price-unit">MUSD</span></div>
                      <button className="btn btn-primary btn-sm" onClick={() => handleMint(ev)}>
                        Mint gasless
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── My Tickets Sidebar ── */}
        <div className="tkt__side">
          <div className="card">
            <p className="t-label" style={{ marginBottom: 16 }}>My Purchased Tickets ({myTickets.length})</p>
            {myTickets.length === 0 ? (
              <div className="tkt__empty">
                <span className="tkt__empty-icon">🎟</span>
                <p className="tkt__empty-title">No tickets yet</p>
                <p className="tkt__empty-desc">Your purchased events will appear here as live dynamic NFT passes.</p>
              </div>
            ) : (
              <div className="tkt__my-list">
                {myTickets.map((t, idx) => (
                  <div key={idx} className="tkt__my-item">
                    <div className="tkt__my-info">
                      <h4 className="tkt__my-name">{t.name}</h4>
                      <p className="tkt__my-id">{t.ticketId}</p>
                    </div>
                    <span className="badge badge-green" style={{ fontSize: 9 }}>MINTED</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
