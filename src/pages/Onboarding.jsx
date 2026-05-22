import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { registerUser, usernameExists } from '../lib/supabase'
import { OmniMark } from '../components/OmniLogo'
import { BackgroundGradient } from '../components/BackgroundGradient'
import { TypewriterText } from '../components/Typewriter'
import './Onboarding.css'

const FEATURES = [
  {
    svg: <svg viewBox="0 0 16 16" fill="none" width="14" height="14"><path d="M8 1.5l1.5 3.5H13L10.2 7l1 3.5L8 8.5 4.8 10.5l1-3.5L3 4.5h3.5L8 1.5z" stroke="currentColor" strokeWidth="1.15" strokeLinejoin="round"/></svg>,
    label: 'Gasless by default',
    desc: 'Gas is paid in Mock USD via UGF — never buy ETH just to transact'
  },
  {
    svg: <svg viewBox="0 0 16 16" fill="none" width="14" height="14"><path d="M13 8A5 5 0 113 8" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/><circle cx="8" cy="3" r="1.25" fill="currentColor"/></svg>,
    label: '@Username payments',
    desc: 'Send with a name, not a 42-character wallet address'
  },
  {
    svg: <svg viewBox="0 0 16 16" fill="none" width="14" height="14"><rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.25"/><path d="M5 8h6M8 5v6" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/></svg>,
    label: 'Base Sepolia testnet',
    desc: 'Full UGF lifecycle: quote → settle → execute → confirm'
  },
  {
    svg: <svg viewBox="0 0 16 16" fill="none" width="14" height="14"><rect x="2.5" y="4.5" width="11" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.25"/><path d="M5 4.5V3.5a3 3 0 016 0v1" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/><circle cx="8" cy="9" r="1.25" fill="currentColor"/></svg>,
    label: 'Non-custodial',
    desc: 'Your keys, your crypto — we never touch your funds'
  },
]

export default function Onboarding({ onComplete }) {
  const { wallet, handleConnect, handleConnectVirtual, setProfile, loading } = useApp()
  const [step, setStep] = useState('welcome')
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function onConnect() {
    try { await handleConnect(); setStep('username') }
    catch (e) { setError(e.message || 'Failed to connect wallet') }
  }

  async function onConnectVirtual() {
    try { await handleConnectVirtual(); setStep('username') }
    catch (e) { setError(e.message || 'Failed to generate virtual wallet') }
  }

  async function onSaveUsername() {
    const clean = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '')
    if (clean.length < 3) return setError('Must be at least 3 characters')
    setSaving(true); setError('')
    try {
      if (await usernameExists(clean)) return setError('Username taken — try another')
      const profile = await registerUser(clean, wallet.address.toLowerCase())
      setProfile(profile)
      onComplete()
    } catch (e) {
      console.warn("Supabase username registration failed, continuing with mock registration:", e)
      const mockProfile = { username: clean, wallet_address: wallet?.address || '0x' }
      setProfile(mockProfile)
      onComplete()
    }
    finally { setSaving(false) }
  }

  function onSkipAll() { 
    setProfile({ username: null, wallet_address: null })
    onComplete()
  }
  function onSkipUsername() { 
    setProfile({ username: null, wallet_address: wallet?.address })
    onComplete()
  }

  return (
    <div className="ob">
      {/* ─ Left panel ─ */}
      <div className="ob__left">
        <BackgroundGradient />
        <div className="ob__left-gfx-grid" />

        <div className="ob__left-inner">
          <div className="ob__brand">
            <OmniMark size={30} />
            <span className="ob__brand-name">Omni</span>
          </div>

          <h1 className="ob__headline">
            Web3 payments<br />
            that feel like <TypewriterText words={['Web2', 'Magic', 'the Future']} />
          </h1>
          <p className="ob__tagline">
            Send money using a @username. Pay gas in Mock USD.
            No crypto knowledge required — built on Base Sepolia.
          </p>

          <div className="ob__features">
            {FEATURES.map(f => (
              <div key={f.label} className="ob__feature">
                <div className="ob__feature-icon">{f.svg}</div>
                <div>
                  <div className="ob__feature-label">{f.label}</div>
                  <div className="ob__feature-desc">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="ob__network">
          <span className="ob__network-dot" />
          <span>Base Sepolia Testnet</span>
          <span className="ob__network-sep">·</span>
          <span>Mainnet coming soon</span>
        </div>
      </div>

      {/* ─ Right panel ─ */}
      <div className="ob__right">
        <div className="ob__right-inner">
          {step === 'welcome' && <>
            <div>
              <h2 className="ob__form-title">Get started</h2>
              <p className="ob__form-sub">Choose a connection method to access Omni's gasless payment network.</p>
            </div>
            
            <div className="ob__connection-options">
              {/* Option 1: MetaMask / Browser Wallet */}
              <div className="ob__conn-card" onClick={onConnect} style={{ opacity: loading ? 0.7 : 1 }}>
                <div className="ob__conn-header">
                  <div className="ob__conn-icon ob__conn-icon--metamask">
                    <svg viewBox="0 0 24 24" fill="none" width="20" height="20">
                      <rect x="3" y="6" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="1.5"/>
                      <path d="M3 10h18" stroke="currentColor" strokeWidth="1.5"/>
                      <circle cx="17" cy="14" r="2" fill="currentColor"/>
                    </svg>
                  </div>
                  <div>
                    <h3 className="ob__conn-title">Browser Web3 Wallet</h3>
                    <p className="ob__conn-sub">Connect MetaMask, Coinbase, or Rabby</p>
                  </div>
                </div>
                <div className="ob__conn-arrow">→</div>
              </div>

              {/* Option 2: Virtual Test Wallet (Developer/Student) */}
              <div className="ob__conn-card ob__conn-card--virtual" onClick={onConnectVirtual} style={{ opacity: loading ? 0.7 : 1 }}>
                <div className="ob__conn-header">
                  <div className="ob__conn-icon ob__conn-icon--virtual">
                    <svg viewBox="0 0 24 24" fill="none" width="20" height="20">
                      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div>
                    <h3 className="ob__conn-title">Instant Virtual Wallet</h3>
                    <p className="ob__conn-sub">Pre-funded $1,000 MUSD (Perfect for quick testing)</p>
                  </div>
                </div>
                <div className="ob__conn-arrow">→</div>
              </div>
            </div>

            {error && (
              <div className="ob__error-wrap">
                <div className="ob__error-icon">⚠</div>
                <div className="ob__error-text">{error}</div>
              </div>
            )}

            <div className="ob__divider">or</div>
            
            <button className="btn btn-surface btn-xl btn-full" onClick={onSkipAll} disabled={loading}>
              Explore without a wallet
            </button>
            <p className="ob__terms">No gas tokens or crypto needed — UGF sponsor Relayer covers the base network gas fee automatically.</p>
          </>}

          {step === 'username' && <>
            <div>
              <h2 className="ob__form-title">Choose a @username</h2>
              <p className="ob__form-sub">Anyone can send you Mock USD by typing <code>@yourname</code> — no wallet address needed.</p>
            </div>
            <div className="ob__username-wrap">
              <span className="ob__at">@</span>
              <input id="input-username" className="input input-lg ob__username-input"
                placeholder="yourname" value={username}
                onChange={e => { setUsername(e.target.value); setError('') }}
                onKeyDown={e => e.key === 'Enter' && onSaveUsername()}
                maxLength={20} autoFocus />
            </div>
            {error && (
              <div className="ob__error-wrap" style={{ marginTop: 0 }}>
                <div className="ob__error-icon">⚠</div>
                <div className="ob__error-text">{error}</div>
              </div>
            )}
            <button id="btn-save-username" className="btn btn-primary btn-xl btn-full"
              onClick={onSaveUsername} disabled={saving || !username.trim()}>
              {saving ? <span className="spinner" /> : null}
              {saving ? 'Claiming…' : 'Claim @' + (username || 'username')}
            </button>
            <button className="btn btn-ghost btn-lg btn-full" onClick={onSkipUsername}>
              Skip for now — I'll add it later
            </button>
          </>}
        </div>

        <div className="ob__right-foot">
          <span>Powered by Universal Gas Framework</span>
          <div className="ob__right-foot-status">
            <span className="ob__network-dot" />
            <span>Base Sepolia</span>
          </div>
        </div>
      </div>
    </div>
  )
}
