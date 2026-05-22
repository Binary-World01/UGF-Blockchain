import { useState } from 'react'
import { useApp } from '../context/AppContext'
import './Invest.css'

const STOCKS = [
  { symbol: 'mAAPL', name: 'Mock Apple Inc.', price: '187.42', chg: '+1.24%', up: true },
  { symbol: 'mTSLA', name: 'Mock Tesla Inc.', price: '248.90', chg: '-0.81%', up: false },
  { symbol: 'mGOOG', name: 'Mock Alphabet', price: '175.30', chg: '+0.53%', up: true },
  { symbol: 'mNVDA', name: 'Mock NVIDIA Corp.', price: '943.50', chg: '+4.82%', up: true }
]

export default function Invest() {
  const { balance, deductVirtualBalance } = useApp()
  const [selectedStock, setSelectedStock] = useState(STOCKS[0])
  const [buyAmount, setBuyAmount] = useState('')
  const [tradeStep, setTradeStep] = useState(0) // 0: Idle, 1: Quote, 2: Execute, 3: Success
  const [holdings, setHoldings] = useState([
    { symbol: 'mAAPL', qty: '2.500', value: '468.55' }
  ])

  // Recalculate portfolio value
  const portfolioTotal = holdings.reduce((sum, h) => {
    const stock = STOCKS.find(s => s.symbol === h.symbol) || { price: '0' }
    return sum + (parseFloat(h.qty) * parseFloat(stock.price))
  }, 0).toFixed(2)

  function handleQuickPercent(pct) {
    const total = parseFloat(balance)
    if (total > 0) {
      setBuyAmount(((total * pct) / 100).toFixed(2))
    }
  }

  async function handleExecuteTrade() {
    const amt = parseFloat(buyAmount)
    if (isNaN(amt) || amt <= 0) return alert('Enter a valid amount')
    if (amt > parseFloat(balance)) return alert('Insufficient balance')

    setTradeStep(1)

    // Step 1: Permit signing & quote request
    await new Promise(r => setTimeout(r, 1000))
    setTradeStep(2)

    // Step 2: Relayer broadcasts on Base
    await new Promise(r => setTimeout(r, 1400))

    // Step 3: Success
    deductVirtualBalance(amt)
    
    // Add or update holding
    const sharesBought = (amt / parseFloat(selectedStock.price)).toFixed(4)
    const existingIdx = holdings.findIndex(h => h.symbol === selectedStock.symbol)
    if (existingIdx !== -1) {
      const updated = [...holdings]
      updated[existingIdx].qty = (parseFloat(updated[existingIdx].qty) + parseFloat(sharesBought)).toFixed(3)
      updated[existingIdx].value = (parseFloat(updated[existingIdx].qty) * parseFloat(selectedStock.price)).toFixed(2)
      setHoldings(updated)
    } else {
      setHoldings([
        ...holdings,
        {
          symbol: selectedStock.symbol,
          qty: sharesBought,
          value: amt.toFixed(2)
        }
      ])
    }

    setBuyAmount('')
    setTradeStep(3)
    setTimeout(() => setTradeStep(0), 2000)
  }

  return (
    <div className="inv page-wrap anim-fade-in">
      {/* ── Topbar ── */}
      <div className="topbar">
        <div className="topbar__left">
          <span className="topbar__eyebrow">Synthetics Exchange</span>
          <span className="topbar__title">Trade Assets</span>
        </div>
        <div className="topbar__right">
          <span className="badge badge-amber">
            <span className="dot dot-amber dot-pulse" /> Gas sponsored by relayer
          </span>
        </div>
      </div>

      <div className="inv__body">
        {/* ── Main Asset Interface ── */}
        <div className="inv__main">
          
          {/* Chart Card */}
          <div className="card inv__chart-card">
            <div className="inv__chart-header">
              <div>
                <span className="inv__chart-symbol">{selectedStock.symbol}</span>
                <span className="inv__chart-name">{selectedStock.name}</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className="inv__chart-price">${selectedStock.price}</span>
                <span className={`badge ${selectedStock.up ? 'badge-green' : 'badge-red'}`} style={{ marginLeft: 8 }}>
                  {selectedStock.chg}
                </span>
              </div>
            </div>

            {/* Sparkline Visual SVG */}
            <div className="inv__sparkline-container">
              <svg viewBox="0 0 500 120" className="inv__sparkline-svg">
                <defs>
                  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={selectedStock.up ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'} />
                    <stop offset="100%" stopColor="transparent" />
                  </linearGradient>
                </defs>
                <path 
                  d={selectedStock.up 
                    ? "M0,90 Q70,40 140,80 T280,30 T420,70 L500,20" 
                    : "M0,20 Q70,80 140,40 T280,90 T420,50 L500,100"
                  } 
                  fill="none" 
                  stroke={selectedStock.up ? 'var(--green-500)' : 'var(--red-500)'} 
                  strokeWidth="2.5" 
                />
                <path 
                  d={selectedStock.up 
                    ? "M0,90 Q70,40 140,80 T280,30 T420,70 L500,20 L500,120 L0,120 Z" 
                    : "M0,20 Q70,80 140,40 T280,90 T420,50 L500,100 L500,120 L0,120 Z"
                  } 
                  fill="url(#chartGrad)" 
                />
              </svg>
            </div>
          </div>

          {/* Stock selector grid */}
          <div className="card">
            <p className="t-label" style={{ marginBottom: 16 }}>Available Synthetic Stocks</p>
            <div className="inv__stock-grid">
              {STOCKS.map(st => (
                <div 
                  key={st.symbol} 
                  className={`inv__stock-card ${selectedStock.symbol === st.symbol ? 'active' : ''}`}
                  onClick={() => setSelectedStock(st)}
                >
                  <span className="inv__st-symbol">{st.symbol}</span>
                  <span className="inv__st-name">{st.name.replace('Mock ', '')}</span>
                  <div className="inv__st-price-row">
                    <span className="inv__st-price">${st.price}</span>
                    <span className={st.up ? 'green' : 'red'}>{st.chg}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Buy / Sell Sidebar ── */}
        <div className="inv__side">
          <div className="card inv__trade-panel">
            <h3 className="inv__trade-title">Buy Synthetic Share</h3>
            <p className="inv__trade-sub">Zero gas fees · Instant relayer matching</p>

            <div className="inv__trade-inputs">
              <div className="input-group">
                <label className="input-label">Spend (MUSD)</label>
                <div className="input-wrap">
                  <span className="input-prefix">$</span>
                  <input 
                    type="number" 
                    className="input input-lg" 
                    placeholder="0.00" 
                    value={buyAmount}
                    onChange={e => setBuyAmount(e.target.value)}
                    disabled={tradeStep > 0}
                  />
                </div>
              </div>

              <div className="inv__quick-percentages">
                <button className="btn btn-surface btn-xs" onClick={() => handleQuickPercent(25)}>25%</button>
                <button className="btn btn-surface btn-xs" onClick={() => handleQuickPercent(50)}>50%</button>
                <button className="btn btn-surface btn-xs" onClick={() => handleQuickPercent(100)}>Max</button>
              </div>

              {buyAmount && (
                <div className="inv__calc-box">
                  <div className="detail-row">
                    <span className="detail-row__label">Shares Received</span>
                    <span className="detail-row__val">
                      {(parseFloat(buyAmount) / parseFloat(selectedStock.price)).toFixed(4)} {selectedStock.symbol.slice(1)}
                    </span>
                  </div>
                </div>
              )}

              {tradeStep === 0 && (
                <button 
                  className="btn btn-primary btn-xl btn-full" 
                  onClick={handleExecuteTrade}
                  disabled={!buyAmount || parseFloat(buyAmount) <= 0}
                >
                  Confirm Gasless Purchase
                </button>
              )}

              {tradeStep === 1 && (
                <button className="btn btn-surface btn-xl btn-full" disabled>
                  <span className="spinner" style={{ marginRight: 8 }} /> Signing Permit…
                </button>
              )}

              {tradeStep === 2 && (
                <button className="btn btn-surface btn-xl btn-full" disabled>
                  <span className="spinner" style={{ marginRight: 8 }} /> Executing on Base…
                </button>
              )}

              {tradeStep === 3 && (
                <button className="btn btn-success btn-xl btn-full" disabled>
                  ✓ Shares Acquired!
                </button>
              )}
            </div>

            <div className="sb__divider" style={{ margin: '24px 0' }} />

            <h4 className="t-label" style={{ marginBottom: 12 }}>Your Holdings</h4>
            <div className="inv__holdings-list">
              {holdings.map(h => (
                <div key={h.symbol} className="inv__holding-row">
                  <div>
                    <span className="inv__holding-sym">{h.symbol}</span>
                    <span className="inv__holding-qty">{h.qty} shares</span>
                  </div>
                  <span className="inv__holding-val">${h.value}</span>
                </div>
              ))}
              <div className="inv__portfolio-summary">
                <span>Total Portfolio</span>
                <span className="green">${portfolioTotal}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
