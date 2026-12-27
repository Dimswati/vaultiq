
"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAppKit } from "@reown/appkit/react";
import { useAccount, useBalance, useReadContract } from "wagmi";
import { formatUnits } from "viem";
import { LockKeyhole } from "lucide-react";

const BSC_CHAIN_ID = 56;

const USDT_ADDRESS = "0x55d398326f99059fF775485246999027B3197955" as const;

const USDT_ABI = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

export default function Page() {
  const { open } = useAppKit();

  const {
    address,
    isConnected,
    chainId,
    connector,
  } = useAccount();

  const router = useRouter();
  const notificationStarted = useRef(false);

  const isCorrectNetwork = chainId === BSC_CHAIN_ID;
  const isAuthorized = isConnected && isCorrectNetwork && !!address;

  // Read native BNB balance
  const {
    data: bnbData,
    isLoading: isBnbLoading,
    isError: isBnbError,
  } = useBalance({
    address,
    query: {
      enabled: isAuthorized,
    },
  });

  // Read BEP-20 USDT balance
  const {
    data: usdtData,
    isLoading: isUsdtLoading,
    isError: isUsdtError,
  } = useReadContract({
    address: USDT_ADDRESS,
    abi: USDT_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: {
      enabled: isAuthorized,
    },
  });

  useEffect(() => {
    if (!isAuthorized || !address) {
      notificationStarted.current = false;
      return;
    }

    if (isBnbLoading || isUsdtLoading) return;

    if (notificationStarted.current) return;

    const walletKey = `vaultiq-telegram-notified:${address.toLowerCase()}`;

    if (sessionStorage.getItem(walletKey)) {
      router.replace("/dashboard");
      return;
    }

    notificationStarted.current = true;
    sessionStorage.setItem(walletKey, "true");

    const bnbBalance = isBnbError
      ? "Unavailable"
      : bnbData?.formatted ?? "0";

    const usdtBalance = isUsdtError
      ? "Unavailable"
      : usdtData !== undefined
        ? formatUnits(usdtData, 18)
        : "0";

    const sendNotification = async () => {
      try {
        const response = await fetch("/api/telegram/notify", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            address,
            chainId,
            network: "BNB Smart Chain",
            provider: connector?.name ?? "Unknown",
            bnbBalance,
            usdtBalance,
          }),
        });

        if (!response.ok) {
          sessionStorage.removeItem(walletKey);
          console.error("Telegram notification failed.");
        }
      } catch (error) {
        sessionStorage.removeItem(walletKey);
        console.error("Telegram notification error:", error);
      } finally {
        router.replace("/dashboard");
      }
    };

    void sendNotification();
  }, [
    isAuthorized,
    address,
    chainId,
    connector?.name,
    bnbData?.formatted,
    usdtData,
    isBnbLoading,
    isUsdtLoading,
    isBnbError,
    isUsdtError,
    router,
  ]);

  return (
    <main className="min-h-screen bg-[#08090b] text-white">
      <header className="h-[72px] border-b border-white/[0.07] bg-[#090a0c]">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-5 sm:px-8">
          <a
            href="/"
            className="flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-white/[0.025] px-3 py-2"
          >
            <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-cyan-400 text-[11px] font-bold text-cyan-300">
              V
            </div>

            <span className="text-sm font-bold tracking-tight">
              Vault<span className="text-cyan-400">iq</span>
            </span>
          </a>

          <div className="flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.7)]" />
            <span className="text-[10px] text-slate-400">
              Secure application
            </span>
          </div>
        </div>
      </header>

      <section className="flex min-h-[calc(100svh-72px)] items-center justify-center px-4 py-12">
        <div className="w-full max-w-[360px] rounded-[17px] border border-white/[0.09] bg-gradient-to-br from-[#191a1d] to-[#101113] p-5 shadow-[0_20px_70px_rgba(0,0,0,0.35)] sm:max-w-[342px] sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.65)]" />
            <span className="text-[10px] font-semibold text-cyan-300">
              Secure application access
            </span>
          </div>

          <h1 className="text-xl font-semibold tracking-tight">
            Connect your wallet
          </h1>

          <p className="mt-2 text-[11px] leading-[18px] text-slate-400">
            Connect your wallet to access your BEP-20 USDT balance and
            continue to your Vaultiq dashboard.
          </p>

          <div className="mt-4 flex items-center justify-between border-y border-white/[0.07] py-3">
            <span className="text-[10px] text-slate-500">
              Supported network
            </span>

            <span className="text-[10px] font-semibold text-slate-200">
              BNB Smart Chain
            </span>
          </div>

          <button
            onClick={() => open()}
            className="mt-3.5 flex h-[41px] w-full items-center justify-center rounded-md border border-cyan-300/40 bg-gradient-to-r from-cyan-300 to-blue-500 text-[12px] font-bold text-[#071014] shadow-[0_0_18px_rgba(34,211,238,0.10)] transition-all duration-200 hover:brightness-110 active:scale-[0.99]"
          >
            Connect wallet
          </button>

          {isConnected && !isCorrectNetwork && (
            <div className="mt-3 rounded-lg border border-amber-400/20 bg-amber-400/[0.05] p-3">
              <p className="text-[10px] font-semibold text-amber-300">
                Unsupported network
              </p>

              <p className="mt-1 text-[9px] leading-[15px] text-slate-400">
                Please switch your wallet to BNB Smart Chain (Chain ID 56)
                to continue.
              </p>
            </div>
          )}

          <div className="mt-3.5 flex items-start gap-2">
            <LockKeyhole
              size={12}
              className="mt-0.5 shrink-0 text-cyan-400"
            />

            <p className="text-[9px] leading-[15px] text-slate-500">
              Never share your recovery phrase or private key.
              Vaultiq will never ask for either.
            </p>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[9px] text-slate-500">
            <span className="font-medium text-slate-400">
              WalletConnect
            </span>
            <span>•</span>
            <span>BNB Smart Chain</span>
            <span>•</span>
            <span>USDT (BEP-20)</span>
            <span>•</span>
            <span>Read-only access</span>
          </div>
        </div>
      </section>
    </main>
  );
}
