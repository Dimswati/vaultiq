'use client';

import { ReactNode, useState } from 'react';
import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createAppKit } from '@reown/appkit/react';

import {
  config,
  projectId,
  networks,
  wagmiAdapter,
  vaultiqWalletIds
} from '@/config';

// Initialize AppKit once
createAppKit({
  adapters: [wagmiAdapter],
  projectId,
  networks,
  defaultNetwork: networks[0],
  metadata: {
    name: 'Vaultiq',
    description: 'USDT-backed lending platform concept',
    url: 'http://localhost:3000',
    icons: ['https://vaultiq.reown.appkit.io/favicon.ico']
  },

  // Feature your preferred wallets,
  featuredWalletIds: [...vaultiqWalletIds],
  // Display the full wallet directory
  allWallets: 'SHOW',

  // Mobile WalletConnect remains enabled
  enableInjected: false,
  enableEIP6963: false,

  features: {
    analytics: true,
    email: false,
    socials: false,
    onramp: false,
    swaps: false,
  },

  themeMode: 'dark',

  themeVariables: {
    '--w3m-accent': '#08a8ff',
    '--w3m-border-radius-master': '12px',
  },
});

export default function WalletProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </WagmiProvider>
  );
}
