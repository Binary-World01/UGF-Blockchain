import { ethers } from 'ethers'
import {
  BASE_SEPOLIA_CHAIN_ID,
  UGFClient,
} from '@tychilabs/ugf-testnet-js'

// TYI_MOCK_USD token contract on Base Sepolia
export const TYI_MOCK_USD_ADDRESS = '0x035315AE9b7B21Df3C1C03F24Bcd6C30fBf1BD4'
export const BASE_SEPOLIA_RPC = 'https://sepolia.base.org'
export const CHAIN_ID = BASE_SEPOLIA_CHAIN_ID

// ERC-20 minimal ABI for balance checking
const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function transfer(address to, uint256 amount) returns (bool)',
]

// Get TYI_MOCK_USD balance for a wallet address
export async function getMockUSDBalance(address) {
  try {
    const provider = new ethers.JsonRpcProvider(BASE_SEPOLIA_RPC)
    const token = new ethers.Contract(TYI_MOCK_USD_ADDRESS, ERC20_ABI, provider)
    const [balance, decimals] = await Promise.all([token.balanceOf(address), token.decimals()])
    return parseFloat(ethers.formatUnits(balance, decimals)).toFixed(2)
  } catch (e) {
    console.error('Balance fetch error:', e)
    return '0.00'
  }
}

// Execute a gasless ERC-20 transfer using UGF
// signer = ethers.Signer (from MetaMask)
// toAddress = recipient wallet address
// amountUSD = string like "10.5"
export async function sendGaslessTransfer(signer, toAddress, amountUSD) {
  const client = new UGFClient()

  // 1. Authenticate
  await client.auth.login(signer)

  // 2. Build transfer calldata
  const provider = new ethers.JsonRpcProvider(BASE_SEPOLIA_RPC)
  const token = new ethers.Contract(TYI_MOCK_USD_ADDRESS, ERC20_ABI, provider)
  const decimals = await token.decimals()
  const amountWei = ethers.parseUnits(amountUSD.toString(), decimals)
  const data = token.interface.encodeFunctionData('transfer', [toAddress, amountWei])

  const fromAddress = await signer.getAddress()

  // 3. Quote
  const quote = await client.quote.get({
    payer_address: fromAddress,
    tx_object: JSON.stringify({
      from: fromAddress,
      to: TYI_MOCK_USD_ADDRESS,
      data,
      value: '0',
    }),
  })

  // 4. Settle (ERC-3009 signature — no on-chain tx from user yet)
  await client.payment.x402.execute({ quote, signer })

  // 5. Execute + Confirm
  const { userTxHash } = await client.chains.evm.sponsorAndExecute(
    quote.digest,
    signer,
    async () => ({
      to: TYI_MOCK_USD_ADDRESS,
      data,
      value: 0n,
    }),
  )

  return { userTxHash, quote }
}

// Connect MetaMask and return { provider, signer, address }
export async function connectWallet() {
  if (!window.ethereum) throw new Error('No wallet found. Please install MetaMask.')

  const provider = new ethers.BrowserProvider(window.ethereum)
  await provider.send('eth_requestAccounts', [])

  // Switch to Base Sepolia
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: '0x14A34' }], // 84532 in hex
    })
  } catch (switchError) {
    if (switchError.code === 4902) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [{
          chainId: '0x14A34',
          chainName: 'Base Sepolia',
          nativeCurrency: { name: 'Ethereum', symbol: 'ETH', decimals: 18 },
          rpcUrls: ['https://sepolia.base.org'],
          blockExplorerUrls: ['https://sepolia.basescan.org'],
        }],
      })
    }
  }

  const signer = await provider.getSigner()
  const address = await signer.getAddress()
  return { provider, signer, address }
}
