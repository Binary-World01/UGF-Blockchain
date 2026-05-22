/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from 'react'
import { ethers } from 'ethers'
import { connectWallet, getMockUSDBalance, BASE_SEPOLIA_RPC } from '../lib/ugf'
import { getUserByWallet } from '../lib/supabase'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [wallet, setWallet] = useState(null)      // { address, signer, provider, isVirtual }
  const [profile, setProfile] = useState(null)    // { username, wallet_address }
  const [balance, setBalance] = useState('0.00')
  const [balanceLoading, setBalanceLoading] = useState(false)
  const [loading, setLoading] = useState(false)

  // Auto-reconnect if user had connected before
  useEffect(() => {
    const savedPkey = localStorage.getItem('omni_virtual_pkey')
    const savedAddr = localStorage.getItem('omni_wallet')

    if (savedPkey) {
      handleConnectVirtual(savedPkey, true)
    } else if (savedAddr && window.ethereum) {
      handleConnect(true)
    }
  }, [])

  // Real MetaMask Connection
  async function handleConnect(silent = false) {
    try {
      if (!silent) setLoading(true)
      const { provider, signer, address } = await connectWallet()
      setWallet({ provider, signer, address, isVirtual: false })
      localStorage.setItem('omni_wallet', address)
      localStorage.removeItem('omni_virtual_pkey') // Clear virtual if connecting real

      // Fetch Supabase profile gracefully
      try {
        const userProfile = await getUserByWallet(address)
        setProfile(userProfile)
      } catch (err) {
        console.warn("Supabase profile fetch failed:", err)
        setProfile({ username: null, wallet_address: address })
      }

      // Fetch real balance with loading indicators
      setBalanceLoading(true)
      const bal = await getMockUSDBalance(address)
      setBalance(bal)
    } catch (e) {
      if (!silent) throw e
    } finally {
      setBalanceLoading(false)
      if (!silent) setLoading(false)
    }
  }

  // Virtual Passkey Connection for easy testing & judges
  async function handleConnectVirtual(existingPkey = null, silent = false) {
    try {
      if (!silent) setLoading(true)
      
      let pkey = existingPkey || localStorage.getItem('omni_virtual_pkey')
      if (!pkey) {
        // Generate new random private key
        const randomWallet = ethers.Wallet.createRandom()
        pkey = randomWallet.privateKey
        localStorage.setItem('omni_virtual_pkey', pkey)
        
        // Give new virtual wallet a starting balance of $1,000.00 USD
        localStorage.setItem('omni_virtual_balance', '1000.00')
      }

      const provider = new ethers.JsonRpcProvider(BASE_SEPOLIA_RPC)
      const signer = new ethers.Wallet(pkey, provider)
      const address = signer.address

      setWallet({ provider, signer, address, isVirtual: true })
      localStorage.setItem('omni_wallet', address)

      // Fetch Supabase profile gracefully
      try {
        const userProfile = await getUserByWallet(address)
        setProfile(userProfile)
      } catch (err) {
        console.warn("Supabase profile fetch failed, using fallback:", err)
        setProfile({ username: null, wallet_address: address })
      }

      // Fetch balance from localStorage for virtual mode
      setBalanceLoading(true)
      await new Promise(r => setTimeout(r, 600)) // Simulate network latency for immersive demo
      const savedBal = localStorage.getItem('omni_virtual_balance') || '1000.00'
      setBalance(parseFloat(savedBal).toFixed(2))
    } catch (e) {
      if (!silent) throw e
    } finally {
      setBalanceLoading(false)
      if (!silent) setLoading(false)
    }
  }

  // Claim Faucet USD (directly update virtual balance if using virtual wallet)
  async function claimVirtualUSD() {
    if (wallet?.isVirtual) {
      setBalanceLoading(true)
      await new Promise(r => setTimeout(r, 800))
      const current = parseFloat(localStorage.getItem('omni_virtual_balance') || '1000.00')
      const updated = (current + 1000.00).toFixed(2)
      localStorage.setItem('omni_virtual_balance', updated)
      setBalance(updated)
      setBalanceLoading(false)
      return true
    }
    return false
  }

  async function refreshBalance() {
    if (!wallet) return
    setBalanceLoading(true)
    try {
      if (wallet.isVirtual) {
        await new Promise(r => setTimeout(r, 600))
        const savedBal = localStorage.getItem('omni_virtual_balance') || '1000.00'
        setBalance(parseFloat(savedBal).toFixed(2))
      } else {
        const bal = await getMockUSDBalance(wallet.address)
        setBalance(bal)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setBalanceLoading(false)
    }
  }

  // Force set a simulated transaction balance deduct
  function deductVirtualBalance(amount) {
    if (wallet?.isVirtual) {
      const current = parseFloat(localStorage.getItem('omni_virtual_balance') || '1000.00')
      const updated = Math.max(0, current - parseFloat(amount)).toFixed(2)
      localStorage.setItem('omni_virtual_balance', updated)
      setBalance(updated)
    }
  }

  function disconnect() {
    setWallet(null)
    setProfile(null)
    setBalance('0.00')
    localStorage.removeItem('omni_wallet')
    localStorage.removeItem('omni_virtual_pkey')
  }

  return (
    <AppContext.Provider value={{
      wallet, profile, setProfile,
      balance, balanceLoading, refreshBalance,
      loading, handleConnect, handleConnectVirtual,
      claimVirtualUSD, deductVirtualBalance, disconnect
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}
