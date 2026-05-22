# Omni — Web3 SuperApp · Full Implementation Plan

## Project Overview

**Omni** is a premium, hackathon-grade Web3 "Super App" built on **Base Sepolia** testnet, integrated with the **Universal Gas Framework (UGF)**. The core promise: every single blockchain action — sending money, minting tickets, subscribing, investing — happens **without the user ever needing to hold or spend ETH for gas**. Gas is paid in **Mock USD (TYI_MOCK_USD)**, making Web3 feel as frictionless as UPI, Venmo, or Stripe.

---

## The Core Concept

> **Omni** is a unified financial hub where a person can type `@parth` instead of `0x3a4b…9f2c` and instantly send tokenized money — gas-free.

This is achieved through two pillars:
1. **UGF (Universal Gas Framework)** — Handles all on-chain gas sponsorship via Mock USD
2. **Supabase (Global Username Registry)** — Acts as the "UPI Server" mapping `@usernames → wallet addresses` so payments work cross-device, cross-user

---

## 🖥️ Frontend Architecture

### Technology Stack

| Technology | Version | Purpose |
|---|---|---|
| **Vite** | 5.x | Build tool & dev server (ultra-fast HMR) |
| **React** | 18.x | Component-based UI framework |
| **JavaScript (JSX)** | ES2022 | Primary language — no TypeScript overhead for hackathon speed |
| **Vanilla CSS** | — | All styling — no Tailwind, full control over every pixel |
| **Inter (Google Fonts)** | Variable | Premium typography — the same font used by Linear, Vercel, Notion |
| **Lucide React** | — | Not used — replaced with hand-crafted inline SVGs for authenticity |
| **React Context API** | Built-in | Global state (wallet, profile, balance) — no Redux needed |

### Design System

The design system is built entirely in `src/index.css` as CSS custom properties (design tokens):

**Color Palette** — Pure blacks with layered surface system:
- `--surface-0` → `#000000` (base background)
- `--surface-1` → `#0a0a0b` (sidebar, card backgrounds)
- `--surface-2` → `#111113` (input backgrounds)
- `--surface-3/4` → `#161618 / #1c1c1f` (hover states)

**Text Hierarchy** — 4-level opacity system:
- `--text-primary` → 93% white (headings, values)
- `--text-secondary` → 55% white (body, labels)
- `--text-tertiary` → 30% white (captions, metadata)
- `--text-quaternary` → 15% white (placeholders, disabled)

**Brand Accent**: `#3b82f6` (blue-500) with violet `#8b5cf6` gradient

**Typography Scale**:
- `t-display` → 52px / 800 weight / -0.04em tracking (balance amount)
- `t-headline` → 20px / 700 weight / -0.03em tracking
- `t-title` → 15px / 600 weight (card titles)
- `t-body` → 13.5px / 400 weight (body text)
- `t-label` → 10.5px / 600 / uppercase / 0.09em tracking (section labels)

**Border & Depth**:
- Cards use `inset 0 1px 0 rgba(255,255,255,0.04)` (top shine effect)
- `border-subtle` → 5% white, `border` → 8%, `border-strong` → 13%
- No emoji icons anywhere — all icons are hand-crafted inline SVGs

**Radius Scale**: 4px → 6px → 10px → 14px → 18px → 24px → 32px

**Layout Model**: Sidebar-first desktop app shell (not mobile-first):
- Fixed `224px` sidebar — always visible on desktop
- Main area takes remaining width with its own scroll

### Layout Structure

```
┌─────────────────────────────────────────────────────┐
│  .app-shell  (display: flex, height: 100vh)         │
│  ┌──────────────┐ ┌─────────────────────────────┐   │
│  │  .sidebar    │ │  .main-area                 │   │
│  │  224px fixed │ │  flex:1, overflow-y:auto    │   │
│  │              │ │  ┌───────────────────────┐  │   │
│  │  Logo        │ │  │  .topbar (sticky 52px)│  │   │
│  │  Nav groups  │ │  └───────────────────────┘  │   │
│  │  Spacer      │ │  ┌───────────────────────┐  │   │
│  │  Balance     │ │  │  Page content         │  │   │
│  │  Profile     │ │  │  (2-column grid)      │  │   │
│  │  Network dot │ │  └───────────────────────┘  │   │
│  └──────────────┘ └─────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

---

## 📄 Pages & Components

### Page 1 — Onboarding (`/src/pages/Onboarding.jsx`)
**Purpose**: Entry point for new users. Shown when no wallet + profile exist.

**Layout**: Two-panel full-screen (no sidebar) — `grid-template-columns: 1fr 420px`
- **Left panel** (hero): Gradient headline `"Web3 payments that feel like Web2"` + 4 feature rows + animated blue/violet orb glows + dot-grid overlay
- **Right panel** (form): Wallet connect button → then @username claim form

**Step flow**:
1. `welcome` → "Connect Wallet" button (calls MetaMask via ethers.js) or "Explore without a wallet"
2. `username` → `@username` input (validated → saved to Supabase `users` table)

**Key elements**:
- `BETA` badge on logo
- Gradient text (`Web2` in blue→violet) via `-webkit-background-clip: text`
- Footer bar: `Powered by UGF · Base Sepolia` + `● Testnet` badge
- "Skip for now" allows deferred wallet/username setup

---

### Page 2 — Dashboard (`/src/pages/Dashboard.jsx`)
**Purpose**: Main home screen showing balance, quick actions, activity, and market data.

**Layout**: `grid-template-columns: 1fr 288px` inside `.dash__content`

**Left column**:
1. **Balance Card** — Credit-card style dark navy panel with:
   - Dot-grid background pattern (CSS `background-image` grid lines)
   - Two radial glow orbs (blue + violet, `filter: blur(50px)`)
   - SVG "chip" graphic (SIM card aesthetic)
   - `$0.00` in 44px 800-weight with `$` in smaller weight
   - `● Live` pill (green dot + pulse animation)
   - "Claim free Mock USD" button when balance is 0

2. **Quick Actions** — 5 list-style rows (Send, Receive, Tickets, Invest, Subscribe):
   - Each has: colored square icon + `label + desc` + right-pointing SVG arrow
   - On hover: subtle `rgba(255,255,255,0.04)` background + arrow shifts 2px right

3. **Activity Feed** — Recent transactions from Supabase, or empty state with CTA

**Right column**:
1. **UGF Lifecycle Panel** — 4-step numbered flow (Quote → Settle → Execute → Confirm) with connecting lines
2. **Markets Ticker** — 3 mock stocks (mAAPL, mTSLA, mGOOG) with price + % change badge
3. **Network Status** — Detail rows: Network, Coin, Gas model, Chain ID

---

### Page 3 — Send (`/src/pages/Send.jsx`)
**Purpose**: The Web3 UPI payment flow — type a @username, send Mock USD gaslessly.

**Layout**: `grid-template-columns: 1fr 300px`

**Left column (form)**:
- **Recipient field**: `@` prefix (blue, bold) + text input for username or `0x…` address
- **Amount field**: `$` prefix (large, gray) + `input-xl` (70px height, 38px font) + 6 preset pills ($5/$10/$25/$50/$100/$250)
- **Note field**: Optional 100-char note
- **Balance display**: Available balance row
- **CTA**: "Review Payment →" button

**Step flow**:
1. `form` → user fills details
2. `confirm` → shows recipient wallet, amount, "⚡ Gas paid in Mock USD" row
3. `pending` → spinning Ω with 4 animated step rows (Quote → Settle → Execute → Execute)
4. `success` → `TxSuccessModal` with checkmark, detail rows, explorer link

**Right column (info)**:
- "How it works" — 4 numbered steps (01–04)
- "Gas is invisible" note card
- Your balance + network status card

**Username resolution logic**:
- If input starts with `0x` and is 42 chars → use as raw address
- Otherwise → query Supabase `resolveUsername()` → get wallet address

---

### Page 4 — Receive (`/src/pages/ComingSoon.jsx?page=receive`)
**Purpose**: Show the user's receive info (username + wallet address + QR).

**Layout**: Two-column, sidebar active on "Receive"

**Content**:
- QR code placeholder (CSS grid of squares)
- `@username` display
- Full wallet address in monospace code block
- "Copy @username" and "Copy Address" buttons

---

### Page 5 — Tickets (`/src/pages/ComingSoon.jsx?page=tickets`)
**Purpose**: Mockup of NFT ticket minting (coming soon).

**Content**: 3 event rows with name, date, seat count, price, "Mint Ticket" button

---

### Page 6 — Invest (`/src/pages/ComingSoon.jsx?page=invest`)
**Purpose**: Mockup of tokenized stock trading (coming soon).

**Content**: 4 mock stock rows (mAAPL, mTSLA, mGOOG, mMSFT) with price + % change + "Buy" button

---

### Page 7 — Subscriptions (`/src/pages/ComingSoon.jsx?page=subscribe`)
**Purpose**: Mockup of recurring ERC-3009 payments (coming soon).

**Content**: 3 subscription plans (Omni Pro $9.99/mo, Creator Pass $4.99/mo, DAO Membership $29.99/yr)

---

### Page 8 — Profile (`/src/pages/Profile.jsx`)
**Purpose**: Account overview, system info, resource links, wallet disconnect.

**Layout**: Two-column `grid-template-columns: 1fr 280px`

**Left column**:
- Avatar circle (gradient, initials)
- `@username` + truncated wallet address in monospace badge
- Balance display
- Account detail rows: username, wallet, balance, network

**Right column**:
- System info: version, gas model, chain ID, stage (Testnet badge)
- Resource links: UGF Docs, Faucet, UGF Scan, Base Explorer

---

### Shared Components

| Component | File | Purpose |
|---|---|---|
| `Sidebar` | `src/components/Sidebar.jsx` | Left nav with SVG icons, grouped nav, balance pill, network dot |
| `TxSuccessModal` | `src/components/TxSuccessModal.jsx` | Success state with checkmark, detail rows, explorer link |

---

### State Management (`src/context/AppContext.jsx`)

Global state via React Context:
```js
{
  wallet: { address, signer },   // ethers.js wallet object
  profile: { username, wallet_address },  // from Supabase
  balance: "0.00",               // Mock USD balance string
  loading: false,                // wallet connect loading
  handleConnect(),               // MetaMask connect flow
  refreshBalance(),              // re-fetch from UGF SDK
  setProfile(),                  // set after onboarding
  disconnect(),                  // clear wallet + profile
}
```

---

## 🗄️ Database (Supabase)

### Why Supabase

Supabase is used as the **"UPI Server"** — it's the central registry that makes the `@username → wallet address` lookup work across different devices and users. Without it, a user on Computer A would have no way to know the wallet address of a user on Computer B.

- **Free tier**: 500MB storage, unlimited API calls on free plan
- **PostgreSQL** under the hood — real SQL, not just key-value
- **Row Level Security (RLS)**: Can make reads public, restrict writes
- **JS SDK** (`@supabase/supabase-js`): Works directly in the browser — no backend server needed
- **Real-time**: Could enable live transaction notifications in v2

---

### Table 1 — `users`

**Purpose**: Global username registry. Maps `@username` → `wallet_address`. This is queried every time someone types a @username in the Send field.

```sql
CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username        TEXT NOT NULL UNIQUE,          -- the @handle (lowercase, [a-z0-9_])
  wallet_address  TEXT NOT NULL UNIQUE,          -- 0x... Ethereum address (lowercase)
  created_at      TIMESTAMPTZ DEFAULT NOW()      -- when they registered
);

-- Index for fast username lookups (case-insensitive)
CREATE UNIQUE INDEX idx_users_username_lower ON users (LOWER(username));
```

**Row example**:
| id | username | wallet_address | created_at |
|---|---|---|---|
| uuid-1 | parth | 0x3a4b…9f2c | 2026-05-17T06:00:00Z |
| uuid-2 | teammate | 0xd1e2…4a8b | 2026-05-17T06:05:00Z |

**Queries used**:
- `resolveUsername(username)` → `SELECT * FROM users WHERE LOWER(username) = LOWER($1)`
- `usernameExists(username)` → `SELECT count(*) FROM users WHERE LOWER(username) = LOWER($1)`
- `registerUser(username, address)` → `INSERT INTO users (username, wallet_address)`

---

### Table 2 — `transactions`

**Purpose**: Stores every completed Send transaction for the Activity feed on the dashboard. This is how users see their history without querying the blockchain every time.

```sql
CREATE TABLE transactions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_address    TEXT NOT NULL,                 -- sender wallet (lowercase)
  to_address      TEXT NOT NULL,                 -- recipient wallet (lowercase)
  from_username   TEXT,                          -- sender @username (if known)
  to_username     TEXT,                          -- recipient @username (if known)
  amount          NUMERIC(18,6) NOT NULL,        -- Mock USD amount
  tx_hash         TEXT,                          -- on-chain transaction hash
  note            TEXT,                          -- optional payment note
  created_at      TIMESTAMPTZ DEFAULT NOW()      -- when transaction was recorded
);

-- Index for fast dashboard queries per wallet
CREATE INDEX idx_txs_from ON transactions (from_address);
CREATE INDEX idx_txs_to   ON transactions (to_address);
```

**Row example**:
| id | from_address | to_address | from_username | to_username | amount | tx_hash | note | created_at |
|---|---|---|---|---|---|---|---|---|
| uuid-a | 0x3a4b…9f2c | 0xd1e2…4a8b | parth | teammate | 25.00 | 0xabc… | Lunch | 2026-05-17T06:15:00Z |

**Queries used**:
- `saveTransaction(data)` → `INSERT INTO transactions (...)`
- `getTransactions(address)` → `SELECT * FROM transactions WHERE from_address = $1 OR to_address = $1 ORDER BY created_at DESC LIMIT 20`

---

### Supabase Access Pattern

```
Browser → supabase-js SDK → Supabase REST API → PostgreSQL
```

No separate backend server is needed. The Supabase anon key is used for public reads. Environment variables:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

> [!IMPORTANT]
> Row Level Security (RLS) must be configured on Supabase:
> - `users` table: Allow `SELECT` for all, allow `INSERT` for authenticated/anon
> - `transactions` table: Allow `SELECT` and `INSERT` for anon (testnet — no auth needed)

---

## ⛓️ Blockchain Layer (UGF SDK)

### Key Files
- `src/lib/ugf.js` — All blockchain interactions
- `src/lib/supabase.js` — All database interactions

### UGF Transaction Lifecycle (4 steps)

```
1. connectWallet()     → MetaMask popup → ethers.BrowserProvider → signer
2. getQuote()          → UGF quotes gas fee in TYI_MOCK_USD
3. settleGas()         → ERC-3009 permit signature authorizes Mock USD deduction
4. sponsorAndExecute() → UGF relayer executes ERC-20 transfer, pays ETH gas itself
```

### Token Addresses (Base Sepolia)
- **TYI_MOCK_USD**: The gas payment token (get from UGF faucet)
- **UGF Contracts**: Deployed and maintained by `@tychilabs`

---

## Verification Plan

### Cross-Device UPI Test
1. User A registers `@parth` on Computer 1 — wallet address saved to Supabase
2. User B registers `@teammate` on Computer 2 — wallet address saved to Supabase
3. User A types `@teammate` in the Send field
4. App queries Supabase → resolves to User B's wallet address
5. UGF executes gasless transfer
6. Transaction appears in both users' Activity feeds
7. Verify on `https://sepolia.basescan.org` — gas was paid in Mock USD, not ETH

### Getting Test Funds
1. Connect MetaMask to Base Sepolia (Chain ID: 84532)
2. Click "Claim free Mock USD" button on Dashboard — opens UGF faucet
3. Claim `TYI_MOCK_USD` test tokens (free, infinite supply on testnet)
4. Balance updates automatically via `refreshBalance()` 

---

## File Structure

```
src/
├── index.css              ← Complete design system (tokens, components, animations)
├── App.jsx                ← Shell: sidebar + page routing
├── App.css                ← Minimal reset
├── main.jsx               ← React entry point
│
├── context/
│   └── AppContext.jsx     ← Global state: wallet, profile, balance
│
├── lib/
│   ├── ugf.js             ← UGF SDK: connect wallet, get balance, send transfer
│   └── supabase.js        ← DB helpers: registerUser, resolveUsername, getTransactions
│
├── components/
│   ├── Sidebar.jsx/.css   ← Left nav (SVG icons, grouped, balance pill)
│   └── TxSuccessModal.jsx/.css ← Post-send success screen
│
└── pages/
    ├── Onboarding.jsx/.css  ← Entry (wallet connect + @username claim)
    ├── Dashboard.jsx/.css   ← Home (balance card, actions, activity, markets)
    ├── Send.jsx/.css        ← Web3 UPI (form → confirm → pending → success)
    ├── ComingSoon.jsx/.css  ← Receive, Tickets, Invest, Subscribe (mockups)
    └── Profile.jsx/.css     ← Account info, resources, disconnect
```
