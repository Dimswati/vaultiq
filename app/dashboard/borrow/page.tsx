"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAccount, useReadContract } from "wagmi";
import { formatUnits } from "viem";
import { ShieldCheck, AlertCircle, CheckCircle2 } from "lucide-react";

import { MINIMUM_BALANCE, LOAN_MULTIPLIER } from "@/config/utils";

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

const MONTHLY_INTEREST_RATE = 0.1; // 10% monthly interest rate

type LoanTerm = 14 | 30;

const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

const formatUSDT = (value: number) =>
  value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });

/* =========================================================
   BELOW-MINIMUM ELIGIBILITY
========================================================= */

function BelowMinimumEligibility({
  balance,
  remainingBalance,
}: {
  balance: number;
  remainingBalance: number;
}) {
  const requirements = [
    {
      name: "Loan eligibility asset",
      detail: `USDT selected · ${formatUSDT(balance)} USDT ≈ ${formatMoney(balance)}`,
      status: "Not met",
      passed: false,
    },
    {
      name: "Minimum balance",
      detail: `${formatMoney(balance)} held · ${formatMoney(remainingBalance)} short of the ${formatMoney(MINIMUM_BALANCE)} minimum`,
      status: "Not met",
      passed: false,
    },
    {
      name: "Supported asset balance",
      detail: `USDT: ${formatUSDT(balance)} USDT ≈ ${formatMoney(balance)}`,
      status: "Passed",
      passed: true,
    },
  ];

  const calculations = [
    ["Selected eligibility asset", "USDT · BEP-20"],
    ["Selected balance", `${formatUSDT(balance)} USDT`],
    ["Minimum balance required", formatMoney(MINIMUM_BALANCE)],
    ["Shortfall", formatMoney(remainingBalance)],
    ["USDT market value", "$1.00 / USDT (indicative peg)"],
    ["Risk haircut (illustrative)", "$0.00"],
    ["Adjusted balance", formatMoney(balance)],
    ["Qualifying balance", formatMoney(balance)],
    ["Lending multiplier", `×${LOAN_MULTIPLIER}`],
    ["Maximum lending amount", "$0.00"],
  ];

  return (
    <div className="space-y-5">
      {/* Eligibility result */}
      <section className="grid gap-6 rounded-2xl border border-white/[0.07] bg-[#101216] p-5 sm:grid-cols-[1.3fr_0.7fr] sm:p-7">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/10 px-3 py-1.5 text-[10px] font-semibold text-amber-300">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Not eligible
          </span>

          <h2 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
            Not eligible yet
          </h2>

          <p className="mt-2 max-w-xl text-xs leading-6 text-slate-400">
            Your selected balance is {formatMoney(remainingBalance)} below the{" "}
            {formatMoney(MINIMUM_BALANCE)} minimum required to borrow. Your
            eligibility can be reassessed when your USDT balance reaches the
            required minimum.
          </p>

          <button
            type="button"
            disabled
            className="mt-4 flex h-10 cursor-not-allowed items-center rounded-lg bg-cyan-400 px-5 text-xs font-semibold text-[#07121b] opacity-60"
          >
            Borrow funds
          </button>
        </div>

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-1 sm:gap-6">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
              Qualifying balance
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-white">
              {formatMoney(balance)}
            </p>
          </div>

          <div>
            <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
              Maximum lending amount
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-cyan-300">
              $0.00
            </p>
          </div>
        </div>
      </section>

      {/* Requirements */}
      <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101216]">
        <div className="border-b border-white/[0.06] px-5 py-5 sm:px-7">
          <h3 className="text-sm font-semibold">Requirements</h3>
        </div>

        <div className="hidden grid-cols-[1fr_1.7fr_100px] gap-4 border-b border-white/[0.06] bg-white/[0.015] px-5 py-3 text-[9px] font-semibold uppercase tracking-wider text-slate-500 sm:grid sm:px-7">
          <span>Requirement</span>
          <span>Detail</span>
          <span className="text-right">Status</span>
        </div>

        <div className="divide-y divide-white/[0.06]">
          {requirements.map((item) => (
            <div
              key={item.name}
              className="grid gap-2 px-5 py-4 sm:grid-cols-[1fr_1.7fr_100px] sm:items-center sm:gap-4 sm:px-7"
            >
              <p className="text-xs font-semibold text-slate-200">
                {item.name}
              </p>

              <p className="text-[10px] leading-5 text-slate-500">
                {item.detail}
              </p>

              <div className="sm:text-right">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                    item.passed
                      ? "bg-cyan-400/10 text-cyan-300"
                      : "bg-amber-400/10 text-amber-300"
                  }`}
                >
                  {item.passed ? "✓" : "•"} {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Calculation breakdown */}
      <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101216]">
        <div className="border-b border-white/[0.06] px-5 py-5 sm:px-7">
          <h3 className="text-sm font-semibold">
            How your limit is calculated
          </h3>
        </div>

        <div className="divide-y divide-white/[0.06] px-5 sm:px-7">
          {calculations.map(([label, value]) => (
            <div
              key={label}
              className="flex items-center justify-between gap-4 py-4"
            >
              <span className="text-[10px] text-slate-400 sm:text-xs">
                {label}
              </span>

              <span className="text-right text-[10px] font-semibold text-slate-200 sm:text-xs">
                {value}
              </span>
            </div>
          ))}

          <div className="flex items-center justify-between gap-4 py-5">
            <span className="text-xs font-semibold text-white">
              Other eligible balance
            </span>
            <span className="text-sm font-bold text-cyan-300">$0.00</span>
          </div>
        </div>

        <div className="border-t border-white/[0.06] px-5 py-4 sm:px-7">
          <p className="text-[10px] leading-5 text-slate-500">
            These figures are illustrative calculations based on the displayed
            minimum balance and lending multiplier.
          </p>
        </div>
      </section>
    </div>
  );
}

/* =========================================================
   ELIGIBLE USER: LOAN OFFER AND WITHDRAWAL PHASES
========================================================= */

function EligibleLoanOffer({
  balance,
  address,
}: {
  balance: number;
  address: `0x${string}`;
}) {
  const storageKey = `vaultiq-loan-session:${address.toLowerCase()}`;

  const [selectedTerm, setSelectedTerm] = useState<LoanTerm>(14);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [completedPhases, setCompletedPhases] = useState<number[]>([]);
  const [hydratedAddress, setHydratedAddress] = useState("");

  // Restore the saved loan session for this wallet.
  useEffect(() => {
    setHydratedAddress("");

    try {
      const saved = localStorage.getItem(storageKey);

      if (saved) {
        const session = JSON.parse(saved);

        if (
          (session.selectedTerm === 14 || session.selectedTerm === 30) &&
          session.termsAccepted === true
        ) {
          setSelectedTerm(session.selectedTerm);
          setTermsAccepted(true);

          setCompletedPhases(
            Array.isArray(session.completedPhases)
              ? session.completedPhases.filter(
                  (phase: number) =>
                    Number.isInteger(phase) && phase >= 1 && phase <= 3,
                )
              : [],
          );
        } else {
          setSelectedTerm(14);
          setTermsAccepted(false);
          setCompletedPhases([]);
        }
      } else {
        setSelectedTerm(14);
        setTermsAccepted(false);
        setCompletedPhases([]);
      }
    } catch {
      localStorage.removeItem(storageKey);
      setSelectedTerm(14);
      setTermsAccepted(false);
      setCompletedPhases([]);
    }

    setHydratedAddress(address.toLowerCase());
  }, [storageKey, address]);

  // Persist accepted terms and withdrawal progress.
  useEffect(() => {
    if (hydratedAddress !== address.toLowerCase()) return;

    if (!termsAccepted) {
      localStorage.removeItem(storageKey);
      return;
    }

    localStorage.setItem(
      storageKey,
      JSON.stringify({
        termsAccepted: true,
        selectedTerm,
        completedPhases,
        updatedAt: Date.now(),
      }),
    );
  }, [
    storageKey,
    address,
    hydratedAddress,
    termsAccepted,
    selectedTerm,
    completedPhases,
  ]);

  const principal = balance * LOAN_MULTIPLIER;

  // Simple interest prorated over a 30-day month.
  const interestRate = MONTHLY_INTEREST_RATE * (selectedTerm / 30);

  const interest = principal * interestRate;
  const totalRepayment = principal + interest;

  // Calculate phase allocations in cents.
  const principalCents = Math.round(principal * 100);

  const phaseOneCents = Math.min(Math.round(balance * 100), principalCents);

  const remainingCents = Math.max(principalCents - phaseOneCents, 0);

  const phaseTwoCents = Math.floor(remainingCents / 2);
  const phaseThreeCents = remainingCents - phaseTwoCents;

  const phases = [
    {
      id: 1,
      title: "Initial withdrawal",
      description: "Release an amount equal to your existing USDT balance.",
      amount: phaseOneCents / 100,
    },
    {
      id: 2,
      title: "Second withdrawal",
      description: "Release the first half of your remaining loan amount.",
      amount: phaseTwoCents / 100,
    },
    {
      id: 3,
      title: "Final withdrawal",
      description: "Release the remaining loan amount.",
      amount: phaseThreeCents / 100,
    },
  ];

  const isCompleted = (id: number) => completedPhases.includes(id);

  const isUnlocked = (id: number) => {
    if (!termsAccepted) return false;
    if (id === 1) return true;
    return completedPhases.includes(id - 1);
  };

  const handleTermChange = (term: LoanTerm) => {
    setSelectedTerm(term);
    setTermsAccepted(false);
    setCompletedPhases([]);
  };

  const handleAcceptTerms = () => {
    setTermsAccepted(true);
  };

  const handleConfirmWithdrawal = (id: number) => {
    if (!isUnlocked(id) || isCompleted(id)) return;

    setCompletedPhases((previous) =>
      previous.includes(id) ? previous : [...previous, id],
    );
  };

  const allPhasesCompleted = completedPhases.length === 3;

  // Avoid briefly displaying the wrong UI while restoring saved data.
  if (hydratedAddress !== address.toLowerCase()) {
    return (
      <div className="rounded-2xl border border-white/[0.07] bg-[#101216] p-6">
        <p className="text-xs text-slate-400">Restoring your loan session...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Review loan terms - hidden after acceptance */}
      {!termsAccepted && (
        <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101216]">
          <div className="border-b border-white/[0.06] px-5 py-5 sm:px-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-cyan-400/15">
                    1
                  </span>
                  Loan offer
                </div>

                <h2 className="text-lg font-semibold">Review loan terms</h2>

                <p className="mt-1 text-xs text-slate-400">
                  Review your personal loan offer and select your preferred
                  repayment duration.
                </p>
              </div>

              <span className="rounded-full border border-cyan-400/15 bg-cyan-400/[0.06] px-3 py-1.5 text-[10px] font-medium text-cyan-300">
                Personal loan offer
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-7">
            <div className="rounded-xl border border-cyan-400/15 bg-gradient-to-br from-[#102033] to-[#101216] p-5 sm:p-6">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Your available loan amount
              </p>

              <p className="mt-3 text-3xl font-bold tracking-tight text-cyan-300 sm:text-4xl">
                {formatMoney(principal)}
              </p>

              <p className="mt-2 text-[10px] text-slate-400">
                Calculated using your {formatUSDT(balance)} USDT balance and a{" "}
                {LOAN_MULTIPLIER}× lending multiplier.
              </p>
            </div>

            <div className="mt-6">
              <p className="text-xs font-semibold text-slate-200">
                Choose your loan term
              </p>

              <p className="mt-1 text-[10px] text-slate-500">
                Select a repayment duration to update your loan calculations.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {([14, 30] as const).map((days) => {
                  const selected = selectedTerm === days;
                  const rate = MONTHLY_INTEREST_RATE * (days / 30) * 100;

                  return (
                    <button
                      key={days}
                      type="button"
                      onClick={() => handleTermChange(days)}
                      aria-pressed={selected}
                      className={`rounded-xl border p-4 text-left transition ${
                        selected
                          ? "border-cyan-400/50 bg-cyan-400/[0.08]"
                          : "border-white/[0.08] bg-white/[0.02] hover:border-white/[0.15]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-sm font-semibold ${
                            selected ? "text-cyan-300" : "text-white"
                          }`}
                        >
                          {days} days
                        </span>

                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                            selected
                              ? "border-cyan-400 bg-cyan-400"
                              : "border-slate-600"
                          }`}
                        >
                          {selected && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#07121b]" />
                          )}
                        </span>
                      </div>

                      <p className="mt-2 text-lg font-bold text-white">
                        {rate.toFixed(2)}%
                      </p>

                      <p className="mt-1 text-[10px] text-slate-500">
                        Total interest rate
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-xs font-semibold text-slate-200">
                Loan calculation
              </h3>

              <div className="mt-3 divide-y divide-white/[0.06] rounded-xl border border-white/[0.06] px-4">
                {[
                  ["Loan principal", formatMoney(principal)],
                  ["Interest rate", "18% monthly"],
                  ["Selected duration", `${selectedTerm} days`],
                  ["Interest payable", formatMoney(interest)],
                  ["Total repayment", formatMoney(totalRepayment)],
                ].map(([label, value], index) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-3 py-4"
                  >
                    <span
                      className={`text-xs ${
                        index === 4
                          ? "font-semibold text-white"
                          : "text-slate-400"
                      }`}
                    >
                      {label}
                    </span>

                    <span
                      className={`${
                        index === 4
                          ? "text-base font-bold text-cyan-300"
                          : "text-xs font-semibold text-white"
                      }`}
                    >
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  size={17}
                  className="mt-0.5 shrink-0 text-cyan-400"
                />

                <div>
                  <p className="text-xs font-semibold text-slate-200">
                    Loan agreement acknowledgement
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-slate-400">
                    I have reviewed the loan amount, selected duration, interest
                    rate and total repayment amount displayed above. I agree to
                    proceed with these terms.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAcceptTerms}
                className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-cyan-400 text-xs font-semibold text-[#07121b] transition hover:bg-cyan-300"
              >
                Accept terms
              </button>

              <p className="mt-2 text-center text-[9px] text-slate-500">
                Accepting terms unlocks the first withdrawal phase.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Withdrawal phases */}
      {termsAccepted && (
        <section className="space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-cyan-400/15 text-[10px] font-bold text-cyan-300">
                {termsAccepted ? "1" : "2"}
              </span>

              <h2 className="text-sm font-semibold">Loan withdrawal phases</h2>
            </div>

            <p className="mt-2 text-[11px] leading-5 text-slate-400">
              Your loan amount is divided into three withdrawal phases. Complete
              each phase to unlock the next one.
            </p>
          </div>

          {phases.map((phase) => {
            const unlocked = isUnlocked(phase.id);
            const completed = isCompleted(phase.id);

            return (
              <article
                key={phase.id}
                className={`overflow-hidden rounded-2xl border bg-[#101216] transition ${
                  completed
                    ? "border-cyan-400/25"
                    : unlocked
                      ? "border-cyan-400/15"
                      : "border-white/[0.07] opacity-70"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold ${
                        completed
                          ? "bg-cyan-400 text-[#07121b]"
                          : unlocked
                            ? "bg-cyan-400/10 text-cyan-300"
                            : "bg-white/[0.05] text-slate-500"
                      }`}
                    >
                      {completed ? "✓" : phase.id}
                    </div>

                    <div>
                      <h3 className="text-xs font-semibold text-white">
                        Phase {phase.id}: {phase.title}
                      </h3>

                      <p className="mt-1 text-[10px] text-slate-500">
                        {completed
                          ? "Phase completed"
                          : unlocked
                            ? "Available for confirmation"
                            : phase.id === 1
                              ? "Awaiting acceptance of loan terms"
                              : `Complete Phase ${phase.id - 1} first`}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-[9px] font-semibold ${
                      completed || unlocked
                        ? "bg-cyan-400/10 text-cyan-300"
                        : "bg-white/[0.05] text-slate-500"
                    }`}
                  >
                    {completed ? "Completed" : unlocked ? "Unlocked" : "Locked"}
                  </span>
                </div>

                <div className="p-5 sm:p-6">
                  <p className="text-[10px] text-slate-400">
                    {phase.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                        Withdrawal amount
                      </p>

                      <p className="mt-1 text-2xl font-bold tracking-tight text-cyan-300">
                        {formatMoney(phase.amount)}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!unlocked || completed}
                      onClick={() => handleConfirmWithdrawal(phase.id)}
                      className={`flex h-10 w-full items-center justify-center gap-2 rounded-lg px-5 text-xs font-semibold transition sm:w-auto ${
                        completed
                          ? "cursor-not-allowed border border-cyan-400/20 bg-cyan-400/[0.06] text-cyan-300"
                          : unlocked
                            ? "bg-cyan-400 text-[#07121b] hover:bg-cyan-300"
                            : "cursor-not-allowed border border-white/[0.06] bg-white/[0.03] text-slate-500"
                      }`}
                    >
                      {completed
                        ? "Withdrawal confirmed"
                        : "Confirm withdrawal"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          {allPhasesCompleted && (
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/[0.05] p-4">
              <div className="flex items-center gap-2 text-cyan-300">
                <CheckCircle2 size={17} />
                <p className="text-xs font-semibold">
                  All withdrawal phases completed
                </p>
              </div>

              <p className="mt-2 text-[10px] leading-5 text-slate-400">
                All three frontend withdrawal steps have been confirmed. Actual
                loan disbursement must be verified through your lending
                contract.
              </p>
            </div>
          )}
        </section>
      )}

      <div className="border-t border-white/[0.06] pt-5">
        <p className="text-[10px] leading-5 text-slate-500">
          Interest is calculated using simple prorated interest based on a
          30-day month. Withdrawal confirmations currently update the interface
          only and do not transfer funds.
        </p>
      </div>
    </div>
  );
}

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
          `vaultiq-loan-session:${previousAddress.current.toLowerCase()}`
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
                Switch your wallet to BNB Smart Chain (Chain ID 56) to view
                your USDT balance and eligibility.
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
                We could not retrieve your BEP-20 USDT balance. Please try
                again later.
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


// "use client";

// import { useMemo } from "react";
// import Link from "next/link";
// import { useAccount, useReadContract } from "wagmi";
// import { formatUnits } from "viem";
// import { formatCurrency, formatToken, MINIMUM_BALANCE, LOAN_MULTIPLIER } from "@/config/utils";
// import {
//   Wallet,
//   ShieldCheck,
//   TrendingUp,
//   Info,
//   ExternalLink,
//   CircleCheck,
//   AlertCircle,
// } from "lucide-react";

// const BSC_CHAIN_ID = 56;

// const USDT_ADDRESS = "0x55d398326f99059fF775485246999027B3197955";

// const USDT_ABI = [
//   {
//     type: "function",
//     name: "balanceOf",
//     stateMutability: "view",
//     inputs: [{ name: "account", type: "address" }],
//     outputs: [{ name: "", type: "uint256" }],
//   },
// ] as const;

// // Illustrative eligibility settings from the reference design.
// function BelowMinimumEligibility({
//   balance,
//   remainingBalance,
// }: {
//   balance: number;
//   remainingBalance: number;
// }) {
//   const formatMoney = (value: number) =>
//     new Intl.NumberFormat("en-US", {
//       style: "currency",
//       currency: "USD",
//       minimumFractionDigits: 2,
//       maximumFractionDigits: 2,
//     }).format(value);

//   const formatUSDT = (value: number) =>
//     value.toLocaleString("en-US", {
//       minimumFractionDigits: 2,
//       maximumFractionDigits: 4,
//     });

//   const requirements = [
//     {
//       name: "Loan eligibility asset",
//       detail: `USDT selected · ${formatUSDT(balance)} USDT ≈ ${formatMoney(balance)}`,
//       status: "Not met",
//       passed: false,
//     },
//     {
//       name: "Minimum balance",
//       detail: `${formatMoney(balance)} held · ${formatMoney(remainingBalance)} short of the ${formatMoney(500)} minimum`,
//       status: "Not met",
//       passed: false,
//     },
//     {
//       name: "Supported asset balance",
//       detail: `USDT: ${formatUSDT(balance)} USDT ≈ ${formatMoney(balance)}`,
//       status: "Passed",
//       passed: true,
//     },
//   ];

//   const calculations = [
//     ["Selected eligibility asset", "USDT · BEP-20"],
//     ["Selected balance", `${formatUSDT(balance)} USDT`],
//     ["Minimum balance required", formatMoney(500)],
//     ["Shortfall", formatMoney(remainingBalance)],
//     ["USDT market value", "$1.00 / USDT (indicative peg)"],
//     ["Risk haircut (illustrative)", "$0.00"],
//     ["Adjusted balance", formatMoney(balance)],
//     ["Qualifying balance", formatMoney(balance)],
//     ["Lending multiplier", "×5.0"],
//     ["Maximum lending amount", "$0.00"],
//   ];

//   return (
//     <div className="space-y-5">
//       {/* Eligibility result */}
//       <section className="grid gap-6 rounded-2xl border border-white/[0.07] bg-[#101216] p-5 sm:grid-cols-[1.3fr_0.7fr] sm:p-7">
//         <div>
//           <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/10 px-3 py-1.5 text-[10px] font-semibold text-amber-300">
//             <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
//             Not eligible
//           </span>

//           <h2 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
//             Not eligible yet
//           </h2>

//           <p className="mt-2 max-w-xl text-xs leading-6 text-slate-400">
//             Your selected balance is {formatMoney(remainingBalance)} below the
//             $500 minimum required to borrow. Your eligibility can be reassessed
//             when your USDT balance reaches the required minimum.
//           </p>

//           <button
//             type="button"
//             disabled
//             title="Your balance does not meet the minimum borrowing requirement."
//             className="mt-4 flex h-10 cursor-not-allowed items-center gap-2 rounded-lg bg-cyan-400 px-5 text-xs font-semibold text-[#07121b] opacity-60"
//           >
//             Borrow funds
//           </button>
//         </div>

//         <div className="grid grid-cols-2 gap-5 sm:grid-cols-1 sm:gap-6">
//           <div>
//             <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
//               Qualifying balance
//             </p>
//             <p className="mt-2 text-2xl font-bold tracking-tight text-white">
//               {formatMoney(balance)}
//             </p>
//           </div>

//           <div>
//             <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
//               Maximum lending amount
//             </p>
//             <p className="mt-2 text-2xl font-bold tracking-tight text-cyan-300">
//               $0.00
//             </p>
//           </div>
//         </div>
//       </section>

//       {/* Requirements */}
//       <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101216]">
//         <div className="border-b border-white/[0.06] px-5 py-5 sm:px-7">
//           <h3 className="text-sm font-semibold">Requirements</h3>
//         </div>

//         <div className="hidden grid-cols-[1fr_1.7fr_100px] gap-4 border-b border-white/[0.06] bg-white/[0.015] px-5 py-3 text-[9px] font-semibold uppercase tracking-wider text-slate-500 sm:grid sm:px-7">
//           <span>Requirement</span>
//           <span>Detail</span>
//           <span className="text-right">Status</span>
//         </div>

//         <div className="divide-y divide-white/[0.06]">
//           {requirements.map((item) => (
//             <div
//               key={item.name}
//               className="grid gap-2 px-5 py-4 sm:grid-cols-[1fr_1.7fr_100px] sm:items-center sm:gap-4 sm:px-7"
//             >
//               <p className="text-xs font-semibold text-slate-200">
//                 {item.name}
//               </p>

//               <p className="text-[10px] leading-5 text-slate-500">
//                 {item.detail}
//               </p>

//               <div className="sm:text-right">
//                 <span
//                   className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-semibold ${
//                     item.passed
//                       ? "bg-cyan-400/10 text-cyan-300"
//                       : "bg-amber-400/10 text-amber-300"
//                   }`}
//                 >
//                   {item.passed ? "✓" : "•"} {item.status}
//                 </span>
//               </div>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* Calculation breakdown */}
//       <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101216]">
//         <div className="border-b border-white/[0.06] px-5 py-5 sm:px-7">
//           <h3 className="text-sm font-semibold">
//             How your limit is calculated
//           </h3>
//         </div>

//         <div className="divide-y divide-white/[0.06] px-5 sm:px-7">
//           {calculations.map(([label, value]) => (
//             <div
//               key={label}
//               className="flex items-center justify-between gap-4 py-4"
//             >
//               <span className="text-[10px] text-slate-400 sm:text-xs">
//                 {label}
//               </span>

//               <span className="text-right text-[10px] font-semibold text-slate-200 sm:text-xs">
//                 {value}
//               </span>
//             </div>
//           ))}

//           <div className="flex items-center justify-between gap-4 py-5">
//             <span className="text-xs font-semibold text-white">
//               Other eligible balance
//             </span>
//             <span className="text-sm font-bold text-cyan-300">$0.00</span>
//           </div>
//         </div>

//         <div className="border-t border-white/[0.06] px-5 py-4 sm:px-7">
//           <p className="text-[10px] leading-5 text-slate-500">
//             These figures are illustrative calculations based on the displayed
//             minimum balance and multiplier, not an approved lending offer.
//           </p>
//         </div>
//       </section>
//     </div>
//   );
// }

// export default function BorrowPage() {
//   const { address, isConnected, chainId } = useAccount();

//   const isCorrectNetwork = chainId === BSC_CHAIN_ID;

//   const {
//     data: balanceData,
//     isLoading,
//     isError,
//     refetch,
//   } = useReadContract({
//     address: USDT_ADDRESS,
//     abi: USDT_ABI,
//     functionName: "balanceOf",
//     args: address ? [address] : undefined,
//     chainId: BSC_CHAIN_ID,
//     query: {
//       enabled: Boolean(address) && isCorrectNetwork,
//       refetchInterval: 15_000,
//     },
//   });

//   const balance = useMemo(() => {
//     if (typeof balanceData !== "bigint") return 0;

//     return Number(formatUnits(balanceData, 18));
//   }, [balanceData]);

//   const eligible = balance >= MINIMUM_BALANCE;

//   const availableToBorrow = eligible ? balance * LOAN_MULTIPLIER : 0;

//   const remainingBalance = Math.max(MINIMUM_BALANCE - balance, 0);

//   const balanceDisplay = isLoading
//     ? "Loading..."
//     : isError
//       ? "Unavailable"
//       : `${formatToken(balanceData, 18)} USDT`;

//   const networkReady = isConnected && isCorrectNetwork;

//   const showBelowMinimum =
//     networkReady && !isLoading && !isError && balance < MINIMUM_BALANCE;

//   return (
//     <main className="min-h-[calc(100vh-76px)] bg-[#070809] px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-10">
//       <div className="mx-auto max-w-[1440px] space-y-5">
//         {/* Page introduction */}
//         <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
//           <div>
//             <div className="mb-2 flex items-center gap-2 text-[11px] font-medium text-cyan-400">
//               <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
//               VAULTIQ LENDING
//             </div>

//             <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
//               Borrow funds
//             </h2>

//             <p className="mt-1 text-xs text-slate-400 sm:text-sm">
//               Review your wallet balance and borrowing eligibility.
//             </p>
//           </div>

//           <div className="flex items-center gap-2 self-start rounded-full border border-cyan-400/15 bg-cyan-400/[0.06] px-3 py-2 sm:self-auto">
//             <ShieldCheck size={14} className="text-cyan-400" />
//             <span className="text-[10px] font-medium text-cyan-300">
//               Secure wallet connection
//             </span>
//           </div>
//         </div>

//         {/* Network warning */}
//         {isConnected && !isCorrectNetwork && (
//           <div className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.05] p-4">
//             <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-400" />

//             <div>
//               <p className="text-sm font-semibold text-amber-300">
//                 Unsupported network
//               </p>
//               <p className="mt-1 text-xs leading-5 text-slate-400">
//                 Switch your wallet to BNB Smart Chain (Chain ID 56) to view your
//                 USDT balance and eligibility.
//               </p>
//             </div>
//           </div>
//         )}

//         {/* Connection warning */}
//         {!isConnected && (
//           <div className="flex items-start gap-3 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04] p-4">
//             <Wallet size={18} className="mt-0.5 shrink-0 text-cyan-400" />

//             <div>
//               <p className="text-sm font-semibold">Connect your wallet</p>
//               <p className="mt-1 text-xs leading-5 text-slate-400">
//                 Connect your wallet to retrieve your BEP-20 USDT balance and
//                 calculate your borrowing eligibility.
//               </p>
//             </div>
//           </div>
//         )}

//         {showBelowMinimum ? (
//           <BelowMinimumEligibility
//             balance={balance}
//             remainingBalance={remainingBalance}
//           />
//         ) : (
//           <>
//             section to change when eligible
//           </>
//         )}
//       </div>
//     </main>
//   );
// }
