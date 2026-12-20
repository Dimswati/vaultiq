import type { Metadata } from "next";
import "./globals.css";
import WalletProvider from "@/context/WalletProvider";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Vaultiq — Unlock Liquidity. Unlock Potential.",
  description:
    "Credit against your crypto balance.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <WalletProvider>
          <Toaster position="top-center" richColors duration={4000} />
          {children}
        </WalletProvider>
      </body>
    </html>
  );
}
