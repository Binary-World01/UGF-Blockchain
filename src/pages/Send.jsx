import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { resolveUsername, saveTransaction } from '../lib/supabase'
import { sendGaslessTransfer } from '../lib/ugf'
import TxSuccessModal from '../components/TxSuccessModal'
import './Send.css'

const PRESETS = ['5', '10', '25', '50', '100', '250']

export default function Send() {
  const { wallet, profile, balance, refreshBalance, deductVirtualBalance } = useApp()
  const [recipient, setRecipient] = useState('')
  const [amount, setAmount]       = useState('')
  const [note, setNote]           = useState('')
  const [step, setStep]           = useState('form')
  const [resolved, setResolved]   = useState(null)
  const [txHash, setTxHash]       = useState('')
  const [errMsg, setErrMsg]       = useState('')
  const [resolving, setResolving] = useState(false)
  const [activeStep, setActiveStep] = useState(0)

  async function handleReview() {
    if (!wallet) return setErrMsg('Please connect your wallet first')
    if (!recipient.trim() || !amount) return setErrMsg('Enter recipient and amount')
    if (parseFloat(amount) <= 0) return setErrMsg('Amount must be greater than 0')
    if (parseFloat(amount) > parseFloat(balance)) return setErrMsg('Insufficient balance')
    setResolving(true); setErrMsg('')
    try {
      if (recipient.trim().startsWith('0x') && recipient.trim().length === 42)
        setResolved({ wallet_address: recipient.trim(), username: null })
      else {
        const user = await resolveUsername(recipient.trim())
        if (!user) return setErrMsg(`User "@${recipient}" not found`)
        setResolved(user)
      }
      setStep('confirm')
    } catch (e) { setErrMsg(e.message) }
    finally { setResolving(false) }
  }

  async function handleSend() {
    setStep('pending'); setErrMsg('')
    setActiveStep(0)
    
    if (wallet?.isVirtual) {
      try {
        await new Promise(r => setTimeout(r, 800))
        setActiveStep(1)
        await new Promise(r => setTimeout(r, 1200))
        setActiveStep(2)
        await new Promise(r => setTimeout(r, 1000))
        setActiveStep(3)
        await new Promise(r => setTimeout(r, 1200))

        const mockHash = '0x' + Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('')
        
        await saveTransaction({
          from_address: wallet.address.toLowerCase(),
          to_address:   resolved.wallet_address.toLowerCase(),
          from_username: profile?.username || null,
          to_username:   resolved.username || null,
          amount: parseFloat(amount), 
          tx_hash: mockHash, 
          note: note || null,
        })
        
        deductVirtualBalance(amount)
        setTxHash(mockHash)
        setStep('success')
      } catch (e) {
        setErrMsg(e.message || 'Simulated transaction failed')
        setStep('error')
      }
    } else {
      try {
        // Authenticating
        setActiveStep(0)
        const { userTxHash } = await sendGaslessTransfer(wallet.signer, resolved.wallet_address, amount)
        setActiveStep(3)
        
        await saveTransaction({
          from_address: wallet.address.toLowerCase(),
          to_address:   resolved.wallet_address.toLowerCase(),
          from_username: profile?.username || null,
          to_username:   resolved.username || null,
          amount: parseFloat(amount), tx_hash: userTxHash, note: note || null,
        })
        setTxHash(userTxHash); await refreshBalance(); setStep('success')
      } catch (e) { setErrMsg(e.message || 'Transaction failed'); setStep('error') }
    }
  }

  function reset() {
    setRecipient(''); setAmount(''); setNote('')
    setResolved(null); setTxHash(''); setErrMsg(''); setStep('form')
  }

  return (
    <div className="send-page page-wrap">
      <div className="topbar">
        <div className="topbar__left">
          <span className="topbar__eyebrow">Web3 UPI · Gasless</span>
          <span className="topbar__title">Send Mock USD</span>
        </div>
        <div className="topbar__right">
          <span className="badge badge-blue">
            <svg viewBox="0 0 12 12" fill="none" width="10" height="10"><path d="M6 1l1.5 3.5H11L8.2 7l1 3.5L6 8.5 2.8 10.5l1-3.5L1 4.5h3.5L6 1z" fill="currentColor"/></svg>
            ⚡ UGF Powered
          </span>
        </div>
      </div>

      <div className="send-page__body">
        {/* Form / Confirm / Pending / Success */}
        <div className="send-page__col">
          {(step === 'form' || step === 'error') && (
            <div className="card anim-scale-in">
              <div className="send-page__field">
                <label className="send-page__label">To</label>
                <div className="send-page__prefix-wrap">
                  <span className="send-page__prefix send-page__prefix-at">@</span>
                  <input id="input-recipient" className="input input-lg send-page__input-at"
                    placeholder="username or 0x… address" value={recipient}
                    onChange={e => { setRecipient(e.target.value); setErrMsg('') }} />
                </div>
              </div>

              <div className="send-page__field">
                <label className="send-page__label">Amount (Mock USD)</label>
                <div className="send-page__prefix-wrap">
                  <span className="send-page__prefix send-page__prefix-dollar">$</span>
                  <input id="input-amount" className="input input-xl send-page__input-amount"
                    type="number" placeholder="0.00" min="0" value={amount}
                    onChange={e => { setAmount(e.target.value); setErrMsg('') }} />
                </div>
                <div className="send-page__presets">
                  {PRESETS.map(p => (
                    <button key={p} className={`send-page__preset ${amount===p?'active':''}`}
                      onClick={() => setAmount(p)}>${p}</button>
                  ))}
                </div>
              </div>

              <div className="send-page__field">
                <label className="send-page__label">Note (optional)</label>
                <input id="input-note" className="input input-lg" placeholder="What's this for?"
                  value={note} onChange={e => setNote(e.target.value)} maxLength={100} />
              </div>

              {errMsg && <div className="send-page__error">{errMsg}</div>}

              <div className="send-page__balance" style={{marginBottom:14}}>
                <span>Available balance</span>
                <strong>${balance} Mock USD</strong>
              </div>

              <button id="btn-review-send" className="btn btn-primary btn-xl btn-full"
                onClick={handleReview} disabled={resolving || !recipient || !amount}>
                {resolving ? <span className="spinner" /> : null}
                {resolving ? 'Looking up…' : 'Review Payment →'}
              </button>
            </div>
          )}

          {step === 'confirm' && resolved && (
            <div className="card anim-scale-in">
              <div className="send-page__confirm-amount">${amount}</div>
              <p className="send-page__confirm-sub">Mock USD · Gasless via UGF</p>
              <div className="hr" />
              <div className="detail-row">
                <span className="detail-row__label">To</span>
                <span className="detail-row__val">{resolved.username ? `@${resolved.username}` : `${resolved.wallet_address.slice(0,12)}…`}</span>
              </div>
              <div className="detail-row">
                <span className="detail-row__label">Wallet</span>
                <span className="detail-row__val" style={{fontFamily:'monospace',fontSize:11}}>{resolved.wallet_address.slice(0,16)}…</span>
              </div>
              {note && <div className="detail-row">
                <span className="detail-row__label">Note</span>
                <span className="detail-row__val">{note}</span>
              </div>}
              <div className="detail-row">
                <span className="detail-row__label">⚡ Gas fee</span>
                <span className="detail-row__val green">Paid in Mock USD · UGF</span>
              </div>
              <div className="detail-row">
                <span className="detail-row__label">Network</span>
                <span className="badge badge-green"><span className="dot dot-green dot-pulse" style={{width:5,height:5}} /> Base Sepolia</span>
              </div>
              <div style={{display:'flex',gap:10,marginTop:20}}>
                <button id="btn-confirm-send" className="btn btn-primary btn-xl" style={{flex:1}} onClick={handleSend}>Confirm & Send</button>
                <button className="btn btn-ghost btn-xl" onClick={() => setStep('form')}>Cancel</button>
              </div>
            </div>
          )}

          {step === 'pending' && (
            <div className="card send-page__pending anim-fade-in">
              <div className="send-page__spinner-wrap">
                <div className="send-page__spinner-ring" />
                <span className="send-page__spinner-center">Ω</span>
              </div>
              <h2>{wallet?.isVirtual ? 'Simulating UGF Relayer…' : 'Processing…'}</h2>
              <p>{wallet?.isVirtual ? 'Routing gasless virtual payment on Base Sepolia' : 'UGF is routing your gasless transaction on Base Sepolia'}</p>
              <div className="send-page__steps">
                {[
                  'Authenticating wallet',
                  'Getting UGF quote',
                  'Settling gas in Mock USD',
                  'Executing on-chain'
                ].map((s, i) => {
                  const isDone = activeStep > i
                  const isActive = activeStep === i
                  return (
                    <div key={i} className={`send-page__step ${isDone ? 'done' : ''} ${isActive ? 'active' : ''}`}>
                      <span className="step-indicator">
                        {isDone ? '✓' : isActive ? <span className="spinner" /> : '○'}
                      </span>
                      {s}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {step === 'success' && (
            <TxSuccessModal amount={amount}
              recipient={resolved?.username ? `@${resolved.username}` : resolved?.wallet_address}
              txHash={txHash} onDone={reset} />
          )}
        </div>

        {/* Info column */}
        <div className="send-page__col">
          <div className="card send-page__how">
            <p className="t-label" style={{marginBottom:14}}>How it works</p>
            {[
              { n:'01', title:'Type @username',        desc:'Our Supabase registry resolves it to a real wallet instantly' },
              { n:'02', title:'Choose amount',         desc:'Pick how much Mock USD to send' },
              { n:'03', title:'UGF quotes gas',        desc:'Gas is priced in Mock USD — zero ETH' },
              { n:'04', title:'On-chain execution',    desc:'Settles on Base Sepolia, fully verifiable' },
            ].map(s => (
              <div key={s.n} className="send-page__how-step">
                <div className="send-page__how-n">{s.n}</div>
                <div className="send-page__how-body">
                  <span className="send-page__how-title">{s.title}</span>
                  <span className="send-page__how-desc">{s.desc}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="send-page__note">
            <p className="send-page__note-title">⚡ Gas is invisible</p>
            <p className="send-page__note-body">
              No MetaMask gas popup. No ETH required. UGF deducts a tiny Mock USD fee and handles all the on-chain execution.
            </p>
          </div>

          <div className="card" style={{padding:'14px 16px'}}>
            <div className="detail-row">
              <span className="detail-row__label">Your balance</span>
              <span className="detail-row__val green">${balance} MUSD</span>
            </div>
            <div className="detail-row">
              <span className="detail-row__label">Gas model</span>
              <span className="detail-row__val blue">ERC-3009</span>
            </div>
            <div className="detail-row">
              <span className="detail-row__label">Network</span>
              <span className="badge badge-green" style={{fontSize:10}}><span className="dot dot-green dot-pulse" style={{width:4,height:4}} /> Base Sepolia</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
