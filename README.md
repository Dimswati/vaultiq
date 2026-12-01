# Vaultiq — Next.js + Reown AppKit

Vaultiq is a Next.js 15 prototype for a proposed USDT-backed lending product on BNB Smart Chain. It uses Reown AppKit / WalletConnect with Wagmi.

## Wallet directory

The connection modal is configured to show the full WalletConnect / Reown wallet directory (`allWallets: 'SHOW'`). The following wallets are featured near the top when available:

- Trust Wallet
- SafePal
- Binance Web3 Wallet
- OKX Wallet
- Coinbase Wallet

The featured list is not an allowlist: users can open **All Wallets** to browse other wallets in the directory, including MetaMask when listed and compatible. New directory listings can appear without adding their IDs to this project. Availability depends on the wallet's WalletConnect listing, supported chain namespace, and the networks enabled for this app.

The app currently configures BNB Smart Chain (chain ID `56`) only. A wallet may appear in the directory but may not support BNB Smart Chain or the requested connection method.

## Setup

1. Install Node.js 20 or newer.
2. Create a Reown project at [dashboard.reown.com](https://dashboard.reown.com/) and copy its Project ID.
3. Copy `.env.example` to `.env.local` and set the ID:

   ```env
   NEXT_PUBLIC_PROJECT_ID="your_reown_project_id"
   ```

4. Install dependencies and start the app:

   ```bash
   npm install
   npm run dev
   ```

5. Open `http://localhost:3000` and select **Connect wallet**, then **Browse all available wallets**.

Add your production domain to the allowed domains / origins in your Reown dashboard before deploying. The Project ID is public by design; never place private keys, seed phrases, or server secrets in a `NEXT_PUBLIC_` variable.

## Wallet integration details

- `config/index.ts` configures the Reown Wagmi adapter, cookie storage for SSR, and BNB Smart Chain.
- `context/WalletProvider.tsx` initializes AppKit. Five wallets are featured, `allWallets: 'SHOW'` enables the complete directory, and no `includeWalletIds` allowlist is set.
- `components/VaultiqApp.tsx` opens the AppKit connection modal, displays the connected address/network, and supports disconnecting.

## Important product limitations

Wallet connection is live after a valid Reown Project ID is supplied. This does **not** mean lending is live. The current prototype does not read USDT balances, verify token contracts, request signatures, accept collateral, call lending contracts, issue loans, or manage custody. No funds are moved by connecting a wallet. Those features require separately audited contracts, approved token addresses, legal/compliance work, and explicit transaction flows.

## Commands

```bash
npm run dev
npm run build
npm run start
```
