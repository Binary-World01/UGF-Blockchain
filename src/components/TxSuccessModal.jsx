import './TxSuccessModal.css'
const EXPLORER = 'https://sepolia.basescan.org/tx/'

export default function TxSuccessModal({ amount, recipient, txHash, onDone }) {
  return (
    <div className="success card anim-scale-in">
      <div className="success__header">
        <div className="success__check">
          <svg viewBox="0 0 24 24" fill="none" width="22" height="22">
            <path d="M5 12l4 4L19 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div>
          <h2 className="success__title">Sent successfully</h2>
          <p className="success__sub">Gasless transaction confirmed on Base Sepolia</p>
        </div>
      </div>
      <div className="hr" />
      <div className="detail-row"><span className="detail-row__label">Amount</span><span className="detail-row__val green">${amount} Mock USD</span></div>
      <div className="detail-row"><span className="detail-row__label">To</span><span className="detail-row__val">{recipient}</span></div>
      <div className="detail-row"><span className="detail-row__label">⚡ Gas fee</span><span className="detail-row__val blue">Paid in Mock USD · UGF</span></div>
      <div className="detail-row"><span className="detail-row__label">Network</span><span className="badge badge-green"><span className="dot dot-green dot-pulse" style={{width:5,height:5}}/> Base Sepolia</span></div>
      {txHash && <div className="detail-row"><span className="detail-row__label">Tx Hash</span>
        <a className="success__link" href={`${EXPLORER}${txHash}`} target="_blank" rel="noopener noreferrer">
          {txHash.slice(0,10)}…{txHash.slice(-6)} ↗
        </a>
      </div>}
      <div style={{display:'flex',gap:10,marginTop:20}}>
        <button id="btn-done-success" className="btn btn-primary btn-xl" style={{flex:1}} onClick={onDone}>Done</button>
        {txHash && <a className="btn btn-surface btn-xl" href={`${EXPLORER}${txHash}`} target="_blank" rel="noopener noreferrer">Explorer ↗</a>}
      </div>
    </div>
  )
}
