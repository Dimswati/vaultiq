import type { Metadata } from 'next';
import './globals.css';
import WalletProvider from '@/context/WalletProvider';

export const metadata: Metadata = {
  title: 'Vaultiq — Unlock Liquidity. Unlock Potential.',
  description: 'A proposed USDT-backed lending platform concept on BNB Smart Chain.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <WalletProvider>{children}</WalletProvider>
      </body>
    </html>
  );
}
