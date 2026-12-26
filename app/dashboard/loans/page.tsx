
"use client";

import Link from "next/link";
import { useAccount, useReadContract } from "wagmi";
import { formatUnits } from "viem";
import {
  ArrowRight,
  RefreshCw,
  FileText,
  ShieldCheck,
  Wallet,
  Clock3,
} from "lucide-react";

import { MINIMUM_BALANCE, LOAN_MULTIPLIER } from "@/config/utils";

const BSC_CHAIN_ID = 56;

const USDT_ADDRESS =
  "0x55d398326f99059fF775485246999027B3197955" as const;

const USDT_ABI = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

const formatUSDT = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

export default function LoansPage() {
  const { address, chainId } = useAccount();

  const {
    data: balanceData,
    isLoading,
    isError,
    refetch,
  } = useReadContract({
    address: USDT_ADDRESS,
    abi: USDT_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: BSC_CHAIN_ID,
    query: {
      enabled: Boolean(address) && chainId === BSC_CHAIN_ID,
      refetchInterval: 15000,
    },
  });

  const usdtBalance = balanceData
    ? Number(formatUnits(balanceData, 18))
    : 0;

  const borrowingAvailability =
    usdtBalance >= MINIMUM_BALANCE
      ? usdtBalance * LOAN_MULTIPLIER
      : 0;

  const belowMinimum = usdtBalance < MINIMUM_BALANCE;

  return (
    <main className="min-h-[calc(100vh-76px)] px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[1500px]">
        {/* Heading */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <FileText size={18} className="text-cyan-400" />
              <h2 className="text-xl font-semibold tracking-tight">
                My loans
              </h2>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              View your borrowing status and current loan availability.
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isLoading}
            className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#101216] px-4 py-3 text-xs font-semibold text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={isLoading ? "animate-spin" : ""}
            />
            Refresh balance
          </button>
        </div>

        {/* Loan status */}
        <section className="mb-6 rounded-2xl border border-white/[0.06] bg-[#101216] p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/[0.06] px-3 py-1.5 text-[11px] font-medium text-cyan-300">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                Loan status
              </div>

              <h3 className="text-lg font-semibold text-white">
                You haven't taken a loan yet
              </h3>

              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                Your loan details will appear here once you have successfully
                borrowed through Vaultiq.
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.025]">
              <FileText size={21} className="text-slate-400" />
            </div>
          </div>

          <div className="mt-7 border-t border-white/[0.06] pt-6">
            <p className="text-xs font-medium text-slate-500">
              Current borrowing availability
            </p>

            <div className="mt-2 flex flex-wrap items-end gap-3">
              {isLoading ? (
                <div className="h-10 w-48 animate-pulse rounded-lg bg-white/[0.06]" />
              ) : isError ? (
                <p className="text-2xl font-bold text-rose-400">
                  Unable to load
                </p>
              ) : (
                <p className="text-3xl font-bold tracking-tight text-cyan-300 sm:text-4xl">
                  {formatUSDT(borrowingAvailability)}
                </p>
              )}

              <span className="pb-1 text-sm text-slate-500">USDT</span>
            </div>

            {!isLoading && !isError && belowMinimum && (
              <p className="mt-3 text-xs text-amber-400">
                Your current USDT balance is below the minimum collateral
                requirement.
              </p>
            )}

            {!isLoading && !isError && !belowMinimum && (
              <p className="mt-3 text-xs text-slate-500">
                Based on your current eligible USDT balance.
              </p>
            )}

            <Link
              href="/dashboard/borrow"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3.5 text-sm font-semibold text-[#061018] shadow-lg shadow-cyan-400/10 transition hover:bg-cyan-300"
            >
              Borrow funds
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        {/* Summary cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.06] bg-[#101216] p-5">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Wallet size={15} className="text-cyan-400" />
              Current USDT balance
            </div>

            <p className="mt-4 text-2xl font-semibold tabular-nums text-white">
              {isLoading
                ? "Loading..."
                : isError
                  ? "Unavailable"
                  : `${usdtBalance.toLocaleString("en-US", {
                      maximumFractionDigits: 2,
                    })} USDT`}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Your connected BNB Smart Chain wallet.
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-[#101216] p-5">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Clock3 size={15} className="text-cyan-400" />
              Active loans
            </div>

            <p className="mt-4 text-2xl font-semibold text-white">0</p>

            <p className="mt-2 text-xs text-slate-500">
              You currently have no active loans.
            </p>
          </div>
        </div>

        {/* Information */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.035] p-5">
          <ShieldCheck
            size={18}
            className="mt-0.5 shrink-0 text-cyan-400"
          />

          <div>
            <h4 className="text-sm font-semibold text-white">
              About your borrowing availability
            </h4>

            <p className="mt-1 text-xs leading-6 text-slate-400">
              Your displayed availability is an estimate based on your
              connected wallet's USDT balance and Vaultiq's configured
              borrowing requirements. Your final loan terms are shown on the
              Borrow funds page.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
