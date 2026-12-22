"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccount, useReadContract } from "wagmi";
import { formatUnits } from "viem";
import {
  formatCurrency,
  formatToken,
  MINIMUM_BALANCE,
  LOAN_MULTIPLIER,
} from "@/config/utils";

import {
  ShieldCheck,
  ArrowUpRight,
  TrendingUp,
  Coins,
  History,
  ChevronRight,
} from "lucide-react";

const USDT_ADDRESS = "0x55d398326f99059fF775485246999027B3197955" as const;
const BSC_CHAIN_ID = 56;

const USDT_ABI = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

export default function DashboardPage() {
  const router = useRouter();
  const { address, isConnected, chainId } = useAccount();

  const isCorrectNetwork = chainId === BSC_CHAIN_ID;

  // Read BEP-20 USDT balance from BNB Smart Chain.
  const {
    data: usdtBalance,
    isLoading: usdtLoading,
    isError: usdtError,
  } = useReadContract({
    address: USDT_ADDRESS,
    abi: USDT_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: BSC_CHAIN_ID,
    query: {
      enabled: Boolean(address) && isCorrectNetwork,
      refetchInterval: 15_000,
    },
  });

  const balance = useMemo(() => {
    if (typeof usdtBalance !== "bigint") return 0;

    return Number(formatUnits(usdtBalance, 18));
  }, [usdtBalance]);

  const eligible = balance >= MINIMUM_BALANCE;

  const availableToBorrow = eligible ? balance * LOAN_MULTIPLIER : 0;

  const remainingBalance = Math.max(MINIMUM_BALANCE - balance, 0);

  useEffect(() => {
    if (!isConnected) {
      router.replace("/connect");
    }
  }, [isConnected, router]);

  const usdtAmount = usdtBalance as bigint | undefined;

  if (!isConnected) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#070809] text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
          <p className="text-sm text-slate-400">
            Checking wallet connection...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#070809] text-white">
      <div className="mx-auto max-w-[1450px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
        {/* Welcome */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[1.7px] text-cyan-400">
              Vaultiq workspace
            </p>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Welcome back.
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Here&apos;s an overview of your connected wallet.
            </p>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            Wallet connected
          </div>
        </div>

        {/* Wrong network warning */}
        {!isCorrectNetwork && (
          <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-amber-300">
                BNB Smart Chain required
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Switch your wallet to BNB Smart Chain to display your BEP-20
                USDT balance.
              </p>
            </div>
            <span className="text-xs text-amber-300">
              Connected chain: {chainId ?? "Unknown"}
            </span>
          </div>
        )}

        <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Main borrowing card */}
          <div className="relative overflow-hidden rounded-2xl border border-cyan-400/15 bg-gradient-to-br from-[#101b29] via-[#10151d] to-[#101216] p-5 sm:p-7">
            <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-cyan-400/[0.07] blur-3xl" />

            <div className="relative">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-400/10">
                  <Coins size={16} className="text-cyan-400" />
                </div>

                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Available to borrow
                </p>
              </div>

              <div className="mt-6">
                <p className="text-4xl font-bold tracking-tight text-cyan-300 sm:text-5xl">
                  {usdtLoading ? "..." : formatCurrency(availableToBorrow)}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  Indicative borrowing limit based on your USDT balance.
                </p>
              </div>

              <div className="my-6 h-px bg-white/[0.07]" />

              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                <span className="font-semibold text-white">
                  {formatCurrency(balance)}
                </span>
                <span className="text-slate-500">Qualifying balance</span>

                <span className="text-slate-600">×</span>

                <span className="font-semibold text-white">
                  {LOAN_MULTIPLIER}.0
                </span>
                <span className="text-slate-500">Multiplier</span>

                <span className="text-slate-600">=</span>

                <span className="font-semibold text-cyan-300">
                  {formatCurrency(availableToBorrow)}
                </span>
                <span className="text-slate-500">Limit</span>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  type="button"
                  href="/dashboard/borrow"
                  className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2 text-xs font-bold text-[#07100d] transition hover:bg-cyan-300"
                >
                  Borrow funds
                  <ArrowUpRight size={15} />
                </Link>

                <a
                  href="#eligibility"
                  className="flex h-10 items-center gap-2 rounded-lg px-3 text-xs font-medium text-slate-300 transition hover:bg-white/[0.05] hover:text-cyan-300"
                >
                  View eligibility
                  <ChevronRight size={14} />
                </a>
              </div>

              <p className="mt-4 text-[10px] leading-5 text-slate-500">
                Borrowing is not yet enabled. Your displayed limit is an
                illustrative estimate, not a lending commitment.
              </p>
            </div>
          </div>

          {/* Balance statistics */}
          <div className="flex flex-col justify-between gap-7 rounded-2xl border border-white/[0.07] bg-[#101216] p-5 sm:p-7">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Eligible balance
              </p>

              <p className="mt-2 text-3xl font-bold tracking-tight text-cyan-300">
                {usdtLoading ? "..." : formatCurrency(balance)}
              </p>

              <p className="mt-2 text-[10px] text-slate-500">
                USDT balance on BNB Smart Chain
              </p>
            </div>

            <div className="h-px bg-white/[0.06]" />

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Minimum qualifying balance
              </p>

              <p className="mt-2 text-3xl font-bold tracking-tight text-white">
                {formatCurrency(MINIMUM_BALANCE)}
              </p>

              <p className="mt-2 text-[10px] text-slate-500">
                Required USDT balance for eligibility
              </p>
            </div>
          </div>
        </section>

        {/* Account overview */}
        <div className="mt-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold">Account overview</h3>
              <p className="mt-1 text-xs text-slate-400">
                Your current wallet information.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl border border-white/[0.06] bg-[#111315] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-400">USDT holdings</p>
                <TrendingUp size={17} className="text-cyan-400" />
              </div>
              <p className="mt-5 text-xl font-semibold">
                {usdtLoading
                  ? "Loading..."
                  : usdtError || !isCorrectNetwork
                    ? "Unavailable"
                    : `${formatToken(usdtAmount, 18)} USDT`}
              </p>
              <p className="mt-2 text-[11px] text-slate-500">
                Live BEP-20 token balance
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.06] bg-[#111315] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-400">Asset network</p>
                <Coins size={17} className="text-[#26a17b]" />
              </div>
              <p className="mt-5 text-xl font-semibold">BEP-20</p>
              <p className="mt-2 text-[11px] text-slate-500">
                USDT on BNB Smart Chain
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.06] bg-[#111315] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-400">Network status</p>
                <ShieldCheck size={17} className="text-cyan-400" />
              </div>
              <p className="mt-5 text-xl font-semibold">
                {isCorrectNetwork ? "Connected" : "Incorrect network"}
              </p>
              <p className="mt-2 text-[11px] text-slate-500">
                {isCorrectNetwork
                  ? "BNB Smart Chain · Chain ID 56"
                  : `Current chain ID: ${chainId ?? "Unknown"}`}
              </p>
            </div>
          </div>
        </div>

        {/* Borrowing overview */}
        <div className="mt-8 grid gap-5 xl:grid-cols-[1.3fr_1fr]">
          <div className="rounded-[22px] border border-white/[0.06] bg-[#111315] p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold">Borrowing overview</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Your lending eligibility and available facilities.
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/[0.08]">
                <ArrowUpRight size={19} className="text-cyan-400" />
              </div>
            </div>

            <div className="mt-7 rounded-xl border border-white/[0.06] bg-white/[0.02] p-5">
              <p className="text-xs font-medium text-slate-300">
                Borrowing assessment
              </p>
              <p className="mt-2 text-lg font-semibold">Not yet available</p>
              <p className="mt-2 max-w-lg text-xs leading-5 text-slate-400">
                Your USDT wallet balance is visible. A borrowing limit will only
                be displayed once Vaultiq&apos;s eligibility criteria and
                lending terms have been configured.
              </p>
            </div>

            <Link
              href="/dashboard/borrow"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-3 text-xs font-bold text-[#07100d] transition hover:bg-cyan-300"
            >
              Explore borrowing
              <ArrowUpRight size={15} />
            </Link>
          </div>

          {/* Security card */}
          <div className="rounded-[22px] border border-white/[0.06] bg-[#111315] p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/[0.08]">
                <ShieldCheck size={19} className="text-cyan-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Security status</h3>
                <p className="mt-1 text-[11px] text-slate-400">
                  Your wallet connection
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <span className="text-xs text-slate-400">Connection</span>
                <span className="text-xs font-medium text-cyan-300">
                  Active
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <span className="text-xs text-slate-400">Wallet access</span>
                <span className="text-xs text-slate-300">Read-only</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Network</span>
                <span className="text-xs text-slate-300">BNB Smart Chain</span>
              </div>
            </div>

            <Link
              href="/dashboard/security"
              className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-cyan-300 hover:text-white"
            >
              Manage security
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

        {/* Activity placeholder */}
        <div className="mt-8 rounded-[22px] border border-white/[0.06] bg-[#111315] p-6 sm:p-7">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-semibold">Recent activity</h3>
              <p className="mt-1 text-xs text-slate-400">
                Your recent Vaultiq account activity.
              </p>
            </div>

            <Link
              href="/dashboard/activity"
              className="text-xs font-semibold text-cyan-300 hover:text-white"
            >
              View all activity →
            </Link>
          </div>

          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.06] bg-white/[0.025]">
              <History size={19} className="text-slate-400" />
            </div>
            <p className="mt-4 text-sm font-medium text-slate-300">
              No recent activity
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Your Vaultiq activity will appear here when available.
            </p>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-10 flex flex-col justify-between gap-3 border-t border-white/[0.06] py-6 text-[10px] text-slate-500 sm:flex-row sm:items-center">
          <p>© 2026 Vaultiq. All rights reserved.</p>
          <p>BNB Smart Chain · USDT (BEP-20)</p>
        </footer>
      </div>
    </main>
  );
}
