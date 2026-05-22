import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { getTransactions } from '../lib/supabase'
import './Dashboard.css'

const FAUCET = 'https://universalgasframework.com/faucets'

const ACTIONS = [
  {
    id: 'send',
    label: 'Send Gasless Payment',
    desc: 'Pay @username handles without paying gas',
    icon: (
      <svg viewBox="0 0 16 16" fill="none" width="16" height="16">
        <path d="M2 8h12M10 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    color: '#3b82f6',
    dim: 'rgba(59,130,246,0.12)',
  },
  {
    id: 'receive',
    label: 'Receive Funds',
    desc: 'Show QR code and copy your blockchain handle',
    icon: (
      <svg viewBox="0 0 16 16" fill="none" width="16" height="16">
        <path d="M14 8H2M6 12l-4-4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    color: '#22c55e',
    dim: 'rgba(34,197,94,0.12)',
  },
  {
    id: 'tickets',
    label: 'Mint NFT Tickets',
    desc: 'Acquire event entry passes with sponsored gas',
    icon: (
      <svg viewBox="0 0 16 16" fill="none" width="16" height="16">
        <path d="M1.5 6.5A2 2 0 003.5 4.5V4a.5.5 0 01.5-.5h8a.5.5 0 01.5.5v.5a2 2 0 002 2v3a2 2 0 00-2 2v.5a.5.5 0 01-.5.5h-8a.5.5 0 01-.5-.5V12a2 2 0 00-2-2v-3z" stroke="currentColor" strokeWidth="1.2"/>
        <path d="M10.5 4v8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeDasharray="1.5 1.5"/>
      </svg>
    ),
    color: '#8b5cf6',
    dim: 'rgba(139,92,246,0.12)',
  },
  {
    id: 'invest',
    label: 'Invest in Stocks',
    desc: 'Trade mock shares gaslessly',
    icon: (
      <svg viewBox="0 0 16 16" fill="none" width="16" height="16">
        <path d="M2 12l4-5 3 3 5-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M11 3h3v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    color: '#f59e0b',
    dim: 'rgba(245,158,11,0.12)',
  },
  {
    id: 'subscribe',
    label: 'Create Recurring Streams',
    desc: 'Establish continuous real-time micro-payment streams',
    icon: (
      <svg viewBox="0 0 16 16" fill="none" width="16" height="16">
        <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.3"/>
        <path d="M8 5.5V8l2 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    color: '#ef4444',
    dim: 'rgba(239,68,68,0.12)',
  },
]

const STOCKS = [
  { sym:'AAPL', name:'Apple Inc.',  px:'178.45', chg:'+1.45%', up:true },
  { sym:'TSLA', name:'Tesla Inc.',  px:'184.20', chg:'-0.85%', up:false },
  { sym:'GOOG', name:'Alphabet Inc.', px:'152.10', chg:'+2.10%', up:true },
]

const ARROW = (
  <svg viewBox="0 0 12 12" fill="none" width="11" height="11">
    <path d="M2 6h8M7 3l3 3-3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

export default function Dashboard({ onNavigate }) {
  const { wallet, profile, balance, balanceLoading, refreshBalance, claimVirtualUSD } = useApp()
  const [txs, setTxs] = useState([])
  const [claimLoading, setClaimLoading] = useState(false)

  useEffect(() => {
    if (wallet?.address) getTransactions(wallet.address).then(setTxs)
  }, [wallet?.address, balance])

  useEffect(() => {
    refreshBalance()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const displayName = profile?.username
    ? `@${profile.username}`
    : wallet?.address
    ? `${wallet.address.slice(0,6)}…${wallet.address.slice(-4)}`
    : 'Guest'

  const shortAddr = wallet?.address
    ? `${wallet.address.slice(0,6)}…${wallet.address.slice(-4)}`
    : '0x0000…0000'

  return (
    <div className="dash page-wrap">

      {/* ── Topbar ── */}
      <div className="topbar">
        <div className="topbar__left">
          <span className="topbar__eyebrow">OMNI APP</span>
          <span className="topbar__divider">/</span>
          <span className="topbar__title">System Overview</span>
        </div>
        <div className="topbar__right">
          <div className="topbar__pill topbar__pill--network">BASE SEPOLIA SANDBOX</div>
          <div className="topbar__pill topbar__pill--profile">
            {displayName} <span className="topbar__pill-sep">|</span> {shortAddr}
          </div>
        </div>
      </div>

      {/* ── Content grid ── */}
      <div className="dash__grid">

        {/* ── Left column ── */}
        <div className="dash__col-main">

          {/* Balance card */}
          <div className="dash__hero anim-fade-up">
            <div className="dash__hero-bg" />
            
            {/* Custom microchip icon top-right */}
            <svg viewBox="0 0 24 24" fill="none" width="24" height="24" className="dash__hero-chip-icon">
              <rect x="5" y="5" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
              <path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
              <rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" opacity="0.25" />
            </svg>

            <div className="dash__hero-content">
              <div className="dash__hero-top">
                <div>
                  <p className="dash__hero-eyebrow">SPONSORED ASSET BALANCE</p>
                  <p className="dash__hero-sponsorship">● UGF SPONSORSHIP ONLINE</p>
                  
                  <div className="dash__hero-amount">
                    {balanceLoading ? (
                      <span className="dash__hero-num sb__shimmer" style={{ fontSize: 24, letterSpacing: 0, fontWeight: 500 }}>Fetching…</span>
                    ) : (
                      <>
                        <span className="dash__hero-currency">$</span>
                        <span className="dash__hero-num">{parseFloat(balance).toFixed(2)}</span>
                        <span className="dash__hero-token-lbl">TYI_MOCK_USD</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="dash__hero-bottom">
                <span className="dash__hero-addr">{shortAddr}</span>
                {parseFloat(balance) < 1000 && (
                  <button className="btn btn-surface btn-sm dash__hero-cta" id="btn-claim-faucet"
                    onClick={async () => {
                      if (wallet?.isVirtual) {
                        setClaimLoading(true)
                        await new Promise(r => setTimeout(r, 1200))
                        await claimVirtualUSD()
                        setClaimLoading(false)
                      } else {
                        window.open(FAUCET, '_blank')
                      }
                    }}
                    disabled={claimLoading}
                  >
                    {claimLoading ? (
                      <span className="spinner" style={{width: 10, height: 10, border: '1.5px solid var(--text-primary)', borderTopColor: 'transparent'}} />
                    ) : null}
                    {claimLoading ? 'Claiming…' : 'Claim Free USD Faucet'}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions Label */}
          <div className="dash__section-lbl anim-fade-up" style={{ animationDelay: '0.04s' }}>
            QUICK ACTIONS
          </div>

          {/* Action list */}
          <div className="dash__actions-wrap anim-fade-up" style={{animationDelay:'0.06s'}}>
            {ACTIONS.map((a, i) => (
              <button
                key={a.id}
                id={`btn-action-${a.id}`}
                className="dash__action"
                onClick={() => onNavigate(a.id)}
                style={{'--action-color': a.color, '--action-dim': a.dim, animationDelay: `${0.06 + i*0.03}s`}}
              >
                <div className="dash__action-icon" style={{background: a.color, color: '#fff', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28}}>
                  {a.icon}
                </div>
                <div className="dash__action-body">
                  <span className="dash__action-label">{a.label}</span>
                  <span className="dash__action-desc">{a.desc}</span>
                </div>
                <div className="dash__action-arrow">{ARROW}</div>
              </button>
            ))}
          </div>

          {/* Activity */}
          <div className="card anim-fade-up" style={{animationDelay:'0.22s'}}>
            <div className="dash__section-head">
              <span className="t-title">Activity</span>
              {txs.length > 0 && (
                <span className="dash__tx-count">{txs.length}</span>
              )}
            </div>

            {txs.length === 0 ? (
              <div className="dash__empty">
                <div className="dash__empty-icon">
                  <svg viewBox="0 0 32 32" fill="none" width="32" height="32">
                    <circle cx="16" cy="16" r="13" stroke="var(--border-strong)" strokeWidth="1.5"/>
                    <path d="M10 16h12M16 10v12" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </div>
                <p className="dash__empty-title">No transactions yet</p>
                <p className="dash__empty-sub">Your gasless payments will appear here</p>
                <button className="btn btn-surface btn-sm" onClick={() => onNavigate('send')} style={{marginTop:8}}>
                  Make your first payment →
                </button>
              </div>
            ) : txs.map((tx, i) => {
              const sent = tx.from_address === wallet?.address?.toLowerCase()
              const who = sent
                ? (tx.to_username   ? `@${tx.to_username}`   : `${tx.to_address?.slice(0,8)}…`)
                : (tx.from_username ? `@${tx.from_username}` : `${tx.from_address?.slice(0,8)}…`)
              const when = new Date(tx.created_at).toLocaleDateString('en-US',{month:'short',day:'numeric'})
              return (
                <div key={tx.id} className="dash__tx anim-fade-up" style={{ animationDelay: `${0.2 + i * 0.05}s` }}>
                  <div className={`dash__tx-dot ${sent ? 'neg' : 'pos'}`}>
                    <svg viewBox="0 0 12 12" fill="none" width="11" height="11">
                      {sent
                        ? <path d="M6 9V3m0 0L3.5 5.5M6 3l2.5 2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                        : <path d="M6 3v6m0 0L3.5 6.5M6 9l2.5-2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                      }
                    </svg>
                  </div>
                  <div className="dash__tx-body">
                    <span className="dash__tx-who">{who}</span>
                    <span className="dash__tx-when">{tx.note ? `${tx.note} · ` : ''}{when}</span>
                  </div>
                  <span className={`dash__tx-amt ${sent ? 'neg' : 'pos'}`}>
                    {sent ? '−' : '+'}{tx.amount}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* ── Right column ── */}
        <div className="dash__col-side">

          {/* UGF panel */}
          <div className="card dash__ugf anim-fade-up" style={{animationDelay:'0.04s'}}>
            <div className="dash__ugf-tag">POWERED BY UGF</div>
            <h3 className="dash__ugf-title">Gasless by default</h3>
            <p className="dash__ugf-body">
              Every action uses the Universal Gas Framework —
              gas is paid in Mock USD, not ETH.
            </p>
            <div className="dash__ugf-steps">
              {[
                {n:'1', label:'Request Quote',     desc:'UGF quotes gas cost denominated in Mock USD'},
                {n:'2', label:'Settle gas fee',    desc:'ERC-3009 permit signature authorizes fee deduction'},
                {n:'3', label:'Relayer execution', desc:'UGF sponsored execution node broadcasts transaction'},
                {n:'4', label:'Base Settlement',   desc:'Mined gaslessly on Base Sepolia blockchain'},
              ].map((s,i,arr) => (
                <div key={s.n} className="dash__ugf-step">
                  <div className="dash__ugf-step-track">
                    <div className="dash__ugf-step-dot">{s.n}</div>
                    {i < arr.length-1 && <div className="dash__ugf-step-line"/>}
                  </div>
                  <div className="dash__ugf-step-text">
                    <span className="dash__ugf-step-label">{s.label}</span>
                    <span className="dash__ugf-step-desc">{s.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Markets */}
          <div className="card anim-fade-up" style={{animationDelay:'0.09s'}}>
            <div className="dash__section-head" style={{marginBottom:16}}>
              <span className="t-title" style={{fontSize: 10, letterSpacing: '0.06em', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase'}}>TOKENIZED EQUITIES</span>
            </div>
            {STOCKS.map(s => (
              <div key={s.sym} className="dash__stock" onClick={() => onNavigate('invest')}>
                <div className="dash__stock-sym">{s.sym.slice(0,2)}</div>
                <div className="dash__stock-info">
                  <span className="dash__stock-ticker">m{s.sym}</span>
                  <span className="dash__stock-name">{s.name}</span>
                </div>
                <div className="dash__stock-right">
                  <span className="dash__stock-px">${s.px}</span>
                  <span className={`dash__stock-chg ${s.up ? 'pos' : 'neg'}`}>{s.chg}</span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  )
}
