import './ComingSoon.css'

const CFG = {
  tickets: {
    label:'Tickets', color:'var(--violet-500)', bg:'rgba(139,92,246,0.1)',
    items:[
      {name:'Base Hackathon Night', meta:'May 24 · 42 seats left', price:'$15', badge:'badge-violet'},
      {name:'Web3 Builder Meetup',  meta:'June 1 · 120 seats left', price:'$5',  badge:'badge-green'},
      {name:'DeFi Summit 2026',     meta:'June 15 · 8 seats left',  price:'$50', badge:'badge-red'},
    ]
  },
  invest: {
    label:'Invest', color:'var(--amber-500)', bg:'rgba(245,158,11,0.1)',
    items:[
      {name:'mAAPL', meta:'Mock Apple Inc.', price:'$187.42', chg:'+1.24%', up:true},
      {name:'mTSLA', meta:'Mock Tesla Inc.',  price:'$248.90', chg:'-0.81%', up:false},
      {name:'mGOOG', meta:'Mock Alphabet',    price:'$175.30', chg:'+0.53%', up:true},
      {name:'mMSFT', meta:'Mock Microsoft',   price:'$420.15', chg:'+2.10%', up:true},
    ]
  },
  subscribe: {
    label:'Subscriptions', color:'var(--red-500)', bg:'rgba(239,68,68,0.1)',
    items:[
      {name:'Omni Pro',       meta:'Premium features + priority support', price:'$9.99/mo'},
      {name:'Creator Pass',   meta:'Support your favorite creators',       price:'$4.99/mo'},
      {name:'DAO Membership', meta:'Governance voting + staking rewards',  price:'$29.99/yr'},
    ]
  },
  receive: { label:'Receive', color:'var(--green-500)', bg:'rgba(34,197,94,0.1)', items:[] }
}

export default function ComingSoon({ page, wallet, profile }) {
  const cfg = CFG[page] || CFG.receive

  return (
    <div className="cs page-wrap">
      <div className="topbar">
        <div className="topbar__left">
          <span className="topbar__eyebrow">{cfg.label}</span>
          <span className="topbar__title">{cfg.label}</span>
        </div>
        <div className="topbar__right">
          <span className="badge badge-amber">🚧 Integration coming soon</span>
        </div>
      </div>

      <div className="cs__body">
        <div className="cs__main">
          {cfg.items.length > 0 && (
            <div className="card">
              <p className="t-label" style={{marginBottom:14}}>{cfg.label}</p>
              {cfg.items.map((item, i) => (
                <div key={i} className="cs__item">
                  <div className="cs__item-sym" style={{background:cfg.bg, color:cfg.color}}>
                    {item.name.slice(0,2)}
                  </div>
                  <div className="cs__item-info">
                    <span className="cs__item-name">{item.name}</span>
                    <span className="cs__item-meta">{item.meta}</span>
                  </div>
                  <div className="cs__item-right">
                    <span className="cs__item-price">{item.price}</span>
                    {item.chg !== undefined && (
                      <span className={`badge ${item.up?'badge-green':'badge-red'}`} style={{fontSize:10}}>{item.chg}</span>
                    )}
                    {item.badge && <span className={`badge ${item.badge}`} style={{fontSize:10}}>{item.meta.split('·')[1]?.trim()}</span>}
                    <button className="btn btn-surface btn-sm">
                      {page==='tickets'?'Mint':page==='invest'?'Buy':'Subscribe'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {page === 'receive' && (
            <div className="card cs__receive">
              <h2 style={{fontSize:17,fontWeight:700,letterSpacing:'-0.025em',marginBottom:20}}>Your Receive Address</h2>
              <div className="cs__qr">
                {[...Array(81)].map((_,i) => (
                  <div key={i} className="cs__qr-cell"
                    style={{background: (i%5===0||i%7===0||i%3===1) ? '#fff' : 'transparent'}} />
                ))}
              </div>
              <div style={{display:'flex',flexDirection:'column',gap:8,alignItems:'center',marginTop:16}}>
                <p style={{fontSize:15,fontWeight:700}}>{profile?.username ? `@${profile.username}` : 'No username set'}</p>
                {wallet?.address && (
                  <code style={{fontSize:11,color:'var(--text-tertiary)',background:'var(--surface-3)',border:'1px solid var(--border)',borderRadius:'var(--r-md)',padding:'6px 12px',wordBreak:'break-all',textAlign:'center',fontFamily:'monospace'}}>
                    {wallet.address}
                  </code>
                )}
                <div style={{display:'flex',gap:8,marginTop:8}}>
                  <button className="btn btn-primary" onClick={() => navigator.clipboard.writeText(profile?.username || '')}>Copy @username</button>
                  {wallet?.address && <button className="btn btn-surface" onClick={() => navigator.clipboard.writeText(wallet.address)}>Copy Address</button>}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="cs__side">
          <div className="card">
            <p className="t-label" style={{marginBottom:12}}>Module Info</p>
            <div className="detail-row"><span className="detail-row__label">Feature</span><span className="detail-row__val">{cfg.label}</span></div>
            <div className="detail-row"><span className="detail-row__label">Gas model</span><span className="detail-row__val blue">⚡ UGF</span></div>
            <div className="detail-row"><span className="detail-row__label">Network</span><span className="badge badge-green" style={{fontSize:10}}><span className="dot dot-green dot-pulse" style={{width:4,height:4}}/> Base Sepolia</span></div>
            <div className="detail-row"><span className="detail-row__label">Status</span><span className="badge badge-amber" style={{fontSize:10}}>🚧 Coming soon</span></div>
          </div>
        </div>
      </div>
    </div>
  )
}
