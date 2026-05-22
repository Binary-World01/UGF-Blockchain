import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import './Subscriptions.css'

const SUBS = [
  { id: 'pro', name: 'Omni Pro Membership', desc: 'Premium gasless routes & widgets', cost: '9.99', frequency: 'month', icon: '⚡' },
  { id: 'creator', name: 'Creator Support Pass', desc: 'Sponsor independent Base content', cost: '4.99', frequency: 'month', icon: '🎨' },
  { id: 'relay', name: 'Relayer Staker tier', desc: 'Help secure gasless executions', cost: '29.99', frequency: 'year', icon: '🛡' }
]

export default function Subscriptions() {
  const { balance, deductVirtualBalance } = useApp()
  const [activeSubs, setActiveSubs] = useState([
    { id: 'pro', name: 'Omni Pro Membership', desc: 'Premium gasless routes & widgets', cost: '9.99', frequency: 'month', icon: '⚡', streamed: 0.1234 }
  ])
  const [addingSub, setAddingSub] = useState(false)
  const [loadingId, setLoadingId] = useState(null)

  // Real-time Visual Streams (ticks every 100ms)
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSubs(current => 
        current.map(sub => {
          const costNum = parseFloat(sub.cost)
          // Calculate cents streamed per 100ms based on monthly rate
          const ratePer100ms = costNum / (30 * 24 * 60 * 60 * 10) 
          return {
            ...sub,
            streamed: sub.streamed + ratePer100ms
          }
        })
      )
    }, 100)

    return () => clearInterval(timer)
  }, [])

  async function handleAddSubscription(sub) {
    if (parseFloat(balance) < parseFloat(sub.cost)) {
      alert('Insufficient balance to fund starting stream!')
      return
    }

    setLoadingId(sub.id)
    await new Promise(r => setTimeout(r, 1200)) // Simulate gasless authorization

    deductVirtualBalance(sub.cost)
    setActiveSubs([
      ...activeSubs,
      {
        ...sub,
        streamed: 0.0000
      }
    ])
    
    setLoadingId(null)
    setAddingSub(false)
  }

  return (
    <div className="sub page-wrap anim-fade-in">
      {/* ── Topbar ── */}
      <div className="topbar">
        <div className="topbar__left">
          <span className="topbar__eyebrow">Recurring Payments</span>
          <span className="topbar__title">Streaming Subscriptions</span>
        </div>
        <div className="topbar__right">
          <button className="btn btn-primary btn-sm" onClick={() => setAddingSub(!addingSub)}>
            {addingSub ? 'View Active Streams' : '+ Create Streaming Contract'}
          </button>
        </div>
      </div>

      <div className="sub__body">
        {/* ── Main Stream Panel ── */}
        <div className="sub__main">
          
          {addingSub ? (
            <div className="card anim-scale-in">
              <h3 className="sub__title">Start a recurring gasless stream</h3>
              <p className="sub__subtitle">Authorize a streaming permit. Funds flow dynamically per second.</p>
              
              <div className="sub__grid">
                {SUBS.map(s => {
                  const isActive = activeSubs.some(active => active.id === s.id)
                  return (
                    <div key={s.id} className="sub__option-card">
                      <div className="sub__opt-header">
                        <span className="sub__opt-icon">{s.icon}</span>
                        <div>
                          <h4 className="sub__opt-name">{s.name}</h4>
                          <p className="sub__opt-desc">{s.desc}</p>
                        </div>
                      </div>
                      <div className="sub__opt-footer">
                        <span className="sub__opt-price">${s.cost} <span className="sub__opt-unit">/ {s.frequency}</span></span>
                        
                        {isActive ? (
                          <span className="badge badge-green" style={{ fontSize: 10 }}>ACTIVE STREAM</span>
                        ) : (
                          <button 
                            className="btn btn-surface btn-sm"
                            onClick={() => handleAddSubscription(s)}
                            disabled={loadingId !== null}
                          >
                            {loadingId === s.id ? <span className="spinner" /> : 'Authorize Stream'}
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="card">
              <p className="t-label" style={{ marginBottom: 16 }}>Live Streaming Contracts</p>
              
              {activeSubs.length === 0 ? (
                <div className="sub__empty">
                  <span>📅</span>
                  <p>No active streaming contracts</p>
                </div>
              ) : (
                <div className="sub__list">
                  {activeSubs.map(active => (
                    <div key={active.id} className="sub__item animate-glow">
                      <div className="sub__item-left">
                        <span className="sub__item-icon">{active.icon}</span>
                        <div>
                          <h4 className="sub__item-name">{active.name}</h4>
                          <span className="sub__item-cost">${active.cost} per {active.frequency}</span>
                        </div>
                      </div>
                      
                      <div className="sub__item-right">
                        <span className="sub__item-streamed-lbl">FUNDS STREAMED TO DATE</span>
                        <span className="sub__item-streamed-val green font-monospace">
                          ${active.streamed.toFixed(6)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Streaming Analytics Sidebar ── */}
        <div className="sub__side">
          <div className="card">
            <p className="t-label" style={{ marginBottom: 16 }}>Subscription Stats</p>
            
            <div className="sub__stats-box">
              <div className="sub__stat-row">
                <span className="sub__stat-lbl">Active Streams</span>
                <span className="sub__stat-val">{activeSubs.length}</span>
              </div>
              <div className="sub__stat-row">
                <span className="sub__stat-lbl">Projected Stream (monthly)</span>
                <span className="sub__stat-val font-monospace">
                  ${activeSubs.reduce((sum, s) => sum + (s.frequency === 'month' ? parseFloat(s.cost) : parseFloat(s.cost) / 12), 0).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="sub__streaming-info-card">
              <div className="sub__streaming-beam" />
              <h4 className="sub__info-title">What is Streaming?</h4>
              <p className="sub__info-desc">
                Unlike static monthly billings, Omni uses UGF micro-streams to stream fractions of Mock USD over time dynamically. Cancel at any millisecond with zero gas fees.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
