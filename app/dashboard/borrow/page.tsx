"use client";

import { useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAccount, useReadContract } from "wagmi";
import { formatUnits } from "viem";
import { ShieldCheck, AlertCircle } from "lucide-react";

import { MINIMUM_BALANCE } from "@/lib/utils";

import BelowMinimumEligibility from "./components/BelowMinimumEligibility";
import EligibleLoanOffer from "./components/EligibleLoanOffer";

const BSC_CHAIN_ID = 56;

const USDT_ADDRESS = "0x55d398326f99059fF775485246999027B3197955";

const USDT_ABI = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

/* =========================================================
   BORROW PAGE
========================================================= */

export default function BorrowPage() {
  const router = useRouter();
  const { address, isConnected, chainId, isConnecting, isReconnecting } =
    useAccount();

  const wasConnected = useRef(false);
  const previousAddress = useRef<`0x${string}` | undefined>(undefined);

  // Redirect users who do not have an active wallet connection.
  useEffect(() => {
    if (!isConnecting && !isReconnecting && !isConnected) {
      router.replace("/connect");
    }
  }, [isConnected, isConnecting, isReconnecting, router]);

  // Clear saved loan progress when an established wallet disconnects.
  useEffect(() => {
    if (wasConnected.current && !isConnected) {
      if (previousAddress.current) {
        localStorage.removeItem(
          `vaultiq-loan-session:${previousAddress.current.toLowerCase()}`,
        );
      }

      wasConnected.current = false;
      previousAddress.current = undefined;
      return;
    }

    if (isConnected && address) {
      wasConnected.current = true;
      previousAddress.current = address;
    }
  }, [isConnected, address]);

  const isCorrectNetwork = chainId === BSC_CHAIN_ID;

  const {
    data: balanceData,
    isLoading,
    isError,
  } = useReadContract({
    address: USDT_ADDRESS,
    abi: USDT_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: BSC_CHAIN_ID,
    query: {
      enabled: Boolean(address) && isConnected && isCorrectNetwork,
      refetchInterval: 15_000,
    },
  });

  const balance = useMemo(() => {
    if (typeof balanceData !== "bigint") return 0;
    return Number(formatUnits(balanceData, 18));
  }, [balanceData]);

  const networkReady = isConnected && isCorrectNetwork;
  const remainingBalance = Math.max(MINIMUM_BALANCE - balance, 0);

  const showBelowMinimum =
    networkReady && !isLoading && !isError && balance < MINIMUM_BALANCE;

  const showEligibleOffer =
    networkReady && !isLoading && !isError && balance >= MINIMUM_BALANCE;

  // Do not display dashboard content while checking or without a connection.
  if (!isConnected || isConnecting || isReconnecting) {
    return (
      <main className="flex min-h-[calc(100vh-76px)] items-center justify-center bg-[#070809] text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
          <p className="text-sm text-slate-400">
            Verifying wallet connection...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-76px)] bg-[#070809] px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-10">
      <div className="mx-auto max-w-[1440px] space-y-5">
        {/* Page introduction */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[11px] font-medium text-cyan-400">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              VAULTIQ LENDING
            </div>

            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              Borrow funds
            </h2>

            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Review your wallet balance and borrowing eligibility.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-full border border-cyan-400/15 bg-cyan-400/[0.06] px-3 py-2 sm:self-auto">
            <ShieldCheck size={14} className="text-cyan-400" />
            <span className="text-[10px] font-medium text-cyan-300">
              Secure wallet connection
            </span>
          </div>
        </div>

        {/* Network warning */}
        {!isCorrectNetwork && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.05] p-4">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-400" />

            <div>
              <p className="text-sm font-semibold text-amber-300">
                Unsupported network
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                Switch your wallet to BNB Smart Chain (Chain ID 56) to view your
                USDT balance and eligibility.
              </p>
            </div>
          </div>
        )}

        {/* Loading state */}
        {networkReady && isLoading && (
          <div className="rounded-xl border border-white/[0.07] bg-[#101216] p-5">
            <p className="text-xs text-slate-400">
              Loading your USDT balance and calculating eligibility...
            </p>
          </div>
        )}

        {/* Balance error */}
        {networkReady && isError && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.05] p-4">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-400" />

            <div>
              <p className="text-sm font-semibold text-amber-300">
                Unable to retrieve your balance
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                We could not retrieve your BEP-20 USDT balance. Please try again
                later.
              </p>
            </div>
          </div>
        )}

        {/* Below-minimum user */}
        {showBelowMinimum && (
          <BelowMinimumEligibility
            balance={balance}
            remainingBalance={remainingBalance}
          />
        )}

        {/* Eligible user */}
        {showEligibleOffer && address && (
          <EligibleLoanOffer balance={balance} address={address} />
        )}
      </div>
    </main>
  );
}