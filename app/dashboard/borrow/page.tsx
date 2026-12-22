
"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  useAccount,
  useReadContract,
} from "wagmi";
import { formatUnits } from "viem";
import { formatCurrency, formatToken } from "@/config/utils";
import {
  Wallet,
  ShieldCheck,
  TrendingUp,
  Info,
  ExternalLink,
  CircleCheck,
  AlertCircle,
} from "lucide-react";

const BSC_CHAIN_ID = 56;

const USDT_ADDRESS =
  "0x55d398326f99059fF775485246999027B3197955";

const USDT_ABI = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

// Illustrative eligibility settings from the reference design.
const MINIMUM_BALANCE = 500;
const LOAN_MULTIPLIER = 5;

export default function BorrowPage() {
  const { address, isConnected, chainId } = useAccount();

  const isCorrectNetwork = chainId === BSC_CHAIN_ID;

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
      enabled: Boolean(address) && isCorrectNetwork,
      refetchInterval: 15_000,
    },
  });

  const balance = useMemo(() => {
    if (typeof balanceData !== "bigint") return 0;

    return Number(formatUnits(balanceData, 18));
  }, [balanceData]);

  const eligible = balance >= MINIMUM_BALANCE;

  const availableToBorrow = eligible
    ? balance * LOAN_MULTIPLIER
    : 0;

  const remainingBalance = Math.max(
    MINIMUM_BALANCE - balance,
    0
  );

  const balanceDisplay = isLoading
    ? "Loading..."
    : isError
      ? "Unavailable"
      : `${formatToken(balanceData, 18)} USDT`;

  const networkReady = isConnected && isCorrectNetwork;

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
        {isConnected && !isCorrectNetwork && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.05] p-4">
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0 text-amber-400"
            />

            <div>
              <p className="text-sm font-semibold text-amber-300">
                Unsupported network
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                Switch your wallet to BNB Smart Chain (Chain ID 56)
                to view your USDT balance and eligibility.
              </p>
            </div>
          </div>
        )}

        {/* Connection warning */}
        {!isConnected && (
          <div className="flex items-start gap-3 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04] p-4">
            <Wallet
              size={18}
              className="mt-0.5 shrink-0 text-cyan-400"
            />

            <div>
              <p className="text-sm font-semibold">
                Connect your wallet
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                Connect your wallet to retrieve your BEP-20 USDT
                balance and calculate your borrowing eligibility.
              </p>
            </div>
          </div>
        )}

        {/* Balance selection */}
        <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101216]">
          <div className="border-b border-white/[0.06] px-5 py-5 sm:px-7">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-cyan-400/15 text-[10px] font-bold text-cyan-300">
                1
              </span>
              <p className="text-[11px] font-medium text-slate-300">
                First, check your available collateral
              </p>
            </div>

            <h3 className="mt-3 text-sm font-semibold sm:text-base">
              Your borrowing balance
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Your USDT balance determines your potential borrowing
              eligibility.
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <div className="flex flex-col gap-4 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/[0.08]">
                  <span className="text-lg font-bold text-cyan-400">
                    $
                  </span>
                </div>

                <div className="min-w-0">
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                    Using for loan eligibility
                  </p>

                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-semibold">
                      USDT
                    </h4>

                    <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[9px] text-slate-400">
                      BNB Smart Chain
                    </span>
                  </div>

                  <p className="mt-1 text-[11px] text-slate-400">
                    {balanceDisplay}
                    {!isLoading && !isError && (
                      <> · {formatCurrency(balance)}</>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-white/[0.06] pt-3 sm:border-0 sm:pt-0 sm:text-right">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                    Available to borrow
                  </p>

                  <p className="mt-1 text-xl font-bold tracking-tight text-cyan-300">
                    {isLoading
                      ? "..."
                      : formatCurrency(availableToBorrow)}
                  </p>

                  <span className={`mt-1 inline-flex rounded-full px-2 py-1 text-[9px] font-medium ${
                    eligible
                      ? "bg-cyan-400/10 text-cyan-300"
                      : "bg-amber-400/10 text-amber-300"
                  }`}>
                    {eligible ? "Eligible balance" : "Below minimum"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => refetch()}
                  disabled={!networkReady || isLoading}
                  aria-label="Refresh USDT balance"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] text-slate-400 transition hover:border-cyan-400/30 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <TrendingUp size={16} />
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2">
              <Info size={13} className="mt-0.5 shrink-0 text-cyan-400" />
              <p className="text-[10px] leading-5 text-slate-500">
                Your wallet balance is read-only. Checking eligibility
                does not move or transfer your USDT.
              </p>
            </div>
          </div>
        </section>

        {/* Wallet balances */}
        <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101216]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-5 sm:px-7">
            <div>
              <h3 className="text-sm font-semibold">
                Wallet balances
              </h3>
              <p className="mt-1 text-[10px] text-slate-500">
                Your detected BEP-20 asset balance
              </p>
            </div>

            <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-[10px] font-medium text-slate-300">
              1 asset
            </span>
          </div>

          {/* Desktop table headings */}
          <div className="hidden grid-cols-[1.5fr_1fr_1fr_0.8fr] gap-4 border-b border-white/[0.06] px-7 py-3 text-[9px] font-semibold uppercase tracking-wider text-slate-500 sm:grid">
            <span>Asset</span>
            <span className="text-right">Balance</span>
            <span className="text-right">USD value</span>
            <span className="text-right">Status</span>
          </div>

          <div className="grid gap-4 p-5 sm:grid-cols-[1.5fr_1fr_1fr_0.8fr] sm:items-center sm:gap-4 sm:px-7 sm:py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan-400/15 bg-cyan-400/[0.08] text-sm font-bold text-cyan-300">
                $
              </div>

              <div>
                <p className="text-xs font-semibold">USDT</p>
                <p className="mt-1 text-[10px] text-slate-500">
                  BNB Smart Chain · BEP-20
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:block sm:text-right">
              <span className="text-[10px] text-slate-500 sm:hidden">
                Balance
              </span>
              <p className="text-xs font-medium">
                {balanceDisplay}
              </p>
            </div>

            <div className="flex items-center justify-between sm:block sm:text-right">
              <span className="text-[10px] text-slate-500 sm:hidden">
                USD value
              </span>
              <p className="text-xs font-medium">
                {isLoading ? "..." : formatCurrency(balance)}
              </p>
            </div>

            <div className="flex items-center justify-between sm:justify-end">
              <span className="text-[10px] text-slate-500 sm:hidden">
                Status
              </span>

              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-medium ${
                !networkReady || isLoading || isError
                  ? "bg-white/[0.05] text-slate-400"
                  : eligible
                    ? "bg-cyan-400/10 text-cyan-300"
                    : "bg-amber-400/10 text-amber-300"
              }`}>
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {!networkReady
                  ? "Unavailable"
                  : isLoading
                    ? "Loading"
                    : isError
                      ? "Error"
                      : eligible
                        ? "Eligible"
                        : "Below minimum"}
              </span>
            </div>
          </div>
        </section>

        {/* Eligibility */}
        <section
          id="eligibility"
          className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101216]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-5 sm:px-7">
            <h3 className="text-sm font-semibold">
              Eligibility
            </h3>

            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[9px] font-semibold ${
              !networkReady || isLoading || isError
                ? "bg-white/[0.05] text-slate-400"
                : eligible
                  ? "bg-cyan-400/10 text-cyan-300"
                  : "bg-amber-400/10 text-amber-300"
            }`}>
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {!networkReady
                ? "Wallet unavailable"
                : isLoading
                  ? "Checking"
                  : isError
                    ? "Unable to verify"
                    : eligible
                      ? "Eligible"
                      : "Not eligible"}
            </span>
          </div>

          <div className="divide-y divide-white/[0.06] px-5 sm:px-7">
            <div className="flex items-center justify-between gap-4 py-5">
              <span className="text-xs text-slate-400">
                Qualifying balance
              </span>
              <span className="text-xs font-semibold">
                {isLoading ? "..." : formatCurrency(balance)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 py-5">
              <span className="text-xs text-slate-400">
                Minimum balance
              </span>
              <span className="text-xs font-semibold">
                {formatCurrency(MINIMUM_BALANCE)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 py-5">
              <span className="text-xs text-slate-400">
                Lending multiplier
              </span>
              <span className="text-xs font-semibold">
                ×{LOAN_MULTIPLIER}.0
              </span>
            </div>
          </div>

          <div className="border-t border-white/[0.06] px-5 py-5 sm:px-7">
            {eligible ? (
              <div className="flex items-start gap-2 text-cyan-300">
                <CircleCheck size={15} className="mt-0.5 shrink-0" />
                <p className="text-[11px] leading-5">
                  Your current USDT balance meets the displayed
                  minimum eligibility requirement.
                </p>
              </div>
            ) : (
              <div className="flex items-start gap-2 text-slate-400">
                <Info size={15} className="mt-0.5 shrink-0 text-amber-400" />
                <p className="text-[11px] leading-5">
                  {networkReady && !isLoading && !isError
                    ? `${formatCurrency(remainingBalance)} more is needed to reach the displayed minimum balance.`
                    : "Connect your wallet to check your borrowing eligibility."}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Footer note */}
        <div className="flex flex-col justify-between gap-4 border-t border-white/[0.06] pt-5 sm:flex-row sm:items-center">
          <p className="max-w-2xl text-[10px] leading-5 text-slate-500">
            Wallet balances and eligibility estimates may change as
            wallet activity and lending policies are updated.
            Displayed borrowing limits do not guarantee loan approval.
          </p>

          <Link
            href="/dashboard/help"
            className="inline-flex shrink-0 items-center gap-2 text-[11px] font-medium text-cyan-300 transition hover:text-cyan-200"
          >
            Need help?
            <ExternalLink size={13} />
          </Link>
        </div>

      </div>
    </main>
  );
}
