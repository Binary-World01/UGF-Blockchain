// Supabase config — replace with your project URL + anon key from supabase.com
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// --- Username Registry helpers ---

// Save a new user: { username, wallet_address }
export async function registerUser(username, walletAddress) {
  const { data, error } = await supabase
    .from('users')
    .insert([{ username: username.toLowerCase(), wallet_address: walletAddress }])
    .select()
  if (error) throw error
  return data[0]
}

// Check if a username is taken
export async function usernameExists(username) {
  const { data } = await supabase
    .from('users')
    .select('username')
    .eq('username', username.toLowerCase())
    .maybeSingle()
  return !!data
}

// Resolve @username → wallet address
export async function resolveUsername(username) {
  const clean = username.startsWith('@') ? username.slice(1) : username
  const { data } = await supabase
    .from('users')
    .select('wallet_address, username')
    .eq('username', clean.toLowerCase())
    .maybeSingle()
  return data // { wallet_address, username } or null
}

// Get user profile by wallet address
export async function getUserByWallet(walletAddress) {
  const { data } = await supabase
    .from('users')
    .select('*')
    .eq('wallet_address', walletAddress.toLowerCase())
    .maybeSingle()
  return data
}

// Get recent transactions for a wallet
export async function getTransactions(walletAddress) {
  const { data } = await supabase
    .from('transactions')
    .select('*')
    .or(`from_address.eq.${walletAddress.toLowerCase()},to_address.eq.${walletAddress.toLowerCase()}`)
    .order('created_at', { ascending: false })
    .limit(10)
  return data || []
}

// Save a transaction record
export async function saveTransaction(tx) {
  const { error } = await supabase.from('transactions').insert([tx])
  if (error) console.error('Save tx error:', error)
}
