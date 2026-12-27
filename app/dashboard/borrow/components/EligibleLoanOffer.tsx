import { useEffect, useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { MONTHLY_INTEREST_RATE, LOAN_MULTIPLIER } from "@/lib/utils";
import { formatCurrency, formatUSDT } from "@/lib/utils";

import { formatUnits, parseUnits, isAddress, type Address } from "viem";

import { useAppKitAccount, useAppKitNetwork } from "@reown/appkit/react";

import { useReadContract, useWriteContract, usePublicClient } from "wagmi";

import { bsc } from "@reown/appkit/networks";

import USDT_ABI from "@/contracts/abis/USDT";

import CollateralDepositABI from "@/contracts/abis/CollateralDeposit";

const BSC_CHAIN_ID = 56;

const USDT_ADDRESS = "0x55d398326f99059fF775485246999027B3197955" as Address;

const USDT_DECIMALS = 18;

// Minimum wallet balance required to qualify.
const MINIMUM_USDT = parseUnits("1", USDT_DECIMALS);

// Reserve 1 USDT in the wallet.
// const RESERVED_USDT = parseUnits("1", USDT_DECIMALS);

const configuredAddress = process.env.NEXT_PUBLIC_COLLATERAL_CONTRACT_ADDRESS;

const ESCROW_ADDRESS =
  configuredAddress && isAddress(configuredAddress)
    ? (configuredAddress as Address)
    : undefined;

type LoanTerm = 14 | 30;

export default function EligibleLoanOffer({
  balance,
  address,
}: {
  balance: number;
  address: `0x${string}`;
}) {
  const storageKey = `vaultiq-loan-session:${address.toLowerCase()}`;

  const [selectedTerm, setSelectedTerm] = useState<LoanTerm>(14);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [completedTranches, setCompletedTranches] = useState<number[]>([]);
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

          setCompletedTranches(
            Array.isArray(session.completedTranches)
              ? session.completedTranches.filter(
                  (tranche: number) =>
                    Number.isInteger(tranche) && tranche >= 1 && tranche <= 2,
                )
              : [],
          );
        } else {
          setSelectedTerm(14);
          setTermsAccepted(false);
          setCompletedTranches([]);
        }
      } else {
        setSelectedTerm(14);
        setTermsAccepted(false);
        setCompletedTranches([]);
      }
    } catch {
      localStorage.removeItem(storageKey);
      setSelectedTerm(14);
      setTermsAccepted(false);
      setCompletedTranches([]);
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
        completedTranches,
        updatedAt: Date.now(),
      }),
    );
  }, [
    storageKey,
    address,
    hydratedAddress,
    termsAccepted,
    selectedTerm,
    completedTranches,
  ]);

  const { isConnected } = useAppKitAccount();

  const { chainId, switchNetwork } = useAppKitNetwork();

  const publicClient = usePublicClient({
    chainId: BSC_CHAIN_ID,
  });

  const { writeContractAsync } = useWriteContract();

  const [status, setStatus] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Read collateral token configured in escrow.
  const { data: collateralToken, refetch: refetchCollateralToken } =
    useReadContract({
      address: ESCROW_ADDRESS,
      abi: CollateralDepositABI,
      functionName: "collateralToken",
      chainId: BSC_CHAIN_ID,
      query: {
        enabled: Boolean(ESCROW_ADDRESS) && Number(chainId) === BSC_CHAIN_ID,
      },
    });

  const collateralTokenAddress =
    collateralToken && isAddress(collateralToken)
      ? (collateralToken as Address)
      : undefined;

  // Ensure escrow uses expected BSC USDT.
  const isSafeConfiguration =
    Boolean(ESCROW_ADDRESS) &&
    Boolean(collateralTokenAddress) &&
    collateralTokenAddress?.toLowerCase() === USDT_ADDRESS.toLowerCase();

  // Read wallet USDT balance.
  const { data: walletBalance, refetch: refetchWalletBalance } =
    useReadContract({
      address: USDT_ADDRESS,
      abi: USDT_ABI,
      functionName: "balanceOf",
      args: address ? [address as Address] : undefined,
      chainId: BSC_CHAIN_ID,
      query: {
        enabled:
          Boolean(address) && isConnected && Number(chainId) === BSC_CHAIN_ID,
      },
    });

  // Read USDT allowance.
  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: USDT_ADDRESS,
    abi: USDT_ABI,
    functionName: "allowance",
    args:
      address && ESCROW_ADDRESS
        ? [address as Address, ESCROW_ADDRESS]
        : undefined,
    chainId: BSC_CHAIN_ID,
    query: {
      enabled:
        Boolean(address) &&
        isConnected &&
        isSafeConfiguration &&
        Number(chainId) === BSC_CHAIN_ID,
    },
  });

  // Format full wallet balance.

  const principal = balance * LOAN_MULTIPLIER;

  // Simple interest prorated over a 30-day month.
  const interestRate = MONTHLY_INTEREST_RATE * (selectedTerm / 30);

  const interest = principal * interestRate;
  const totalRepayment = principal + interest;

  // Calculate tranche allocations in cents to avoid rounding discrepancies.
  // Calculate tranche allocations in cents.
  const principalCents = Math.round(principal * 100);
  const balanceCents = Math.round(balance * 100);

  // Tranche 1 equals the user's wallet balance.
  const trancheOneAmount = Math.min(balanceCents, principalCents) / 100;

  // Tranche 2 receives the remaining loan amount.
  const trancheTwoAmount =
    Math.max(principalCents - Math.min(balanceCents, principalCents), 0) / 100;

  const trancheOneCompleted = completedTranches.includes(1);
  const trancheTwoCompleted = completedTranches.includes(2);

  const trancheOneUnlocked = termsAccepted;

  const trancheTwoUnlocked = termsAccepted && trancheOneCompleted;

  const allTranchesCompleted = trancheOneCompleted && trancheTwoCompleted;

  // Confirm first tranche.
  const handleConfirmTrancheOne = () => {
    if (!trancheOneUnlocked || trancheOneCompleted) return;

    // TODO: Integrate Tranche 1 smart contract transaction here.

    setCompletedTranches((previous) =>
      previous.includes(1) ? previous : [...previous, 1],
    );
  };

  // Confirm second tranche.
  const handleConfirmTrancheTwo = () => {
    if (!trancheTwoUnlocked || trancheTwoCompleted) return;

    // TODO: Integrate Tranche 2 smart contract transaction here.

    setCompletedTranches((previous) =>
      previous.includes(2) ? previous : [...previous, 2],
    );
  };

  const handleTermChange = (term: LoanTerm) => {
    setSelectedTerm(term);
    setTermsAccepted(false);
    setCompletedTranches([]);
  };

  const handleAcceptTerms = () => {
    setTermsAccepted(true);
  };

  const handleDeposit = async () => {
    if (!isConnected || !address) {
      setStatus("Please connect your wallet first.");
      return;
    }

    if (Number(chainId) !== BSC_CHAIN_ID) {
      setStatus("Please switch to BNB Smart Chain.");
      return;
    }

    if (!ESCROW_ADDRESS || !isSafeConfiguration) {
      setStatus("Invalid escrow configuration or collateral token mismatch.");
      return;
    }

    if (!publicClient) {
      setStatus("Unable to connect to BNB Smart Chain.");
      return;
    }

    if (walletBalance === undefined) {
      setStatus("Unable to verify your USDT wallet balance.");
      return;
    }

    try {
      setIsProcessing(true);
      setStatus("Checking your USDT wallet balance...");

      // Refresh wallet balance.
      const balanceResult = await refetchWalletBalance();

      const currentBalance = balanceResult.data;

      if (currentBalance === undefined) {
        setStatus("Unable to verify your USDT wallet balance.");
        return;
      }

      // Require at least 100 USDT.
      if (currentBalance < MINIMUM_USDT) {
        setStatus("Not Eligible. Minimum wallet balance required is 100 USDT.");
        return;
      }

      // Reserve 1 USDT automatically.
      const parsedAmount = currentBalance;

      // Refresh allowance.
      setStatus("Preparing your collateral deposit...");

      const allowanceResult = await refetchAllowance();

      const currentAllowance: bigint =
        allowanceResult.data ?? allowance ?? BigInt(0);

      // Step 1: Approve USDT spending.
      if (currentAllowance < parsedAmount) {
        setStatus(
          "Please confirm the USDT approval transaction in your wallet.",
        );

        const approvalHash = await writeContractAsync({
          address: USDT_ADDRESS,
          abi: USDT_ABI,
          functionName: "approve",
          args: [ESCROW_ADDRESS, parsedAmount],
          chainId: BSC_CHAIN_ID,
        });

        setStatus("Waiting for USDT approval confirmation...");

        const approvalReceipt = await publicClient.waitForTransactionReceipt({
          hash: approvalHash,
        });

        if (approvalReceipt.status !== "success") {
          throw new Error("USDT approval transaction failed.");
        }

        await refetchAllowance();
      }

      // Step 2: Deposit collateral.
      setStatus("Approval confirmed. Please confirm your collateral deposit.");

      const depositHash = await writeContractAsync({
        address: ESCROW_ADDRESS,
        abi: CollateralDepositABI,
        functionName: "deposit",
        args: [parsedAmount],
        chainId: BSC_CHAIN_ID,
      });

      setStatus("Waiting for collateral deposit confirmation...");

      const depositReceipt = await publicClient.waitForTransactionReceipt({
        hash: depositHash,
      });

      if (depositReceipt.status !== "success") {
        throw new Error("Collateral deposit transaction failed.");
      }

      // Step 3: Refresh wallet data.
      setStatus("Collateral deposit confirmed successfully!");

      handleConfirmTrancheOne()

      await Promise.all([
        refetchWalletBalance(),
        refetchAllowance(),
        refetchCollateralToken(),
      ]);
    } catch (error: unknown) {
      console.error("Collateral deposit error:", error);

      setStatus(
        error instanceof Error
          ? error.message
          : "Transaction failed. Please try again.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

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
                {formatCurrency(principal)}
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
                  ["Loan principal", formatCurrency(principal)],
                  ["Interest rate", "18% monthly"],
                  ["Selected duration", `${selectedTerm} days`],
                  ["Interest payable", formatCurrency(interest)],
                  ["Total repayment", formatCurrency(totalRepayment)],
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

      {/* Withdrawal tranches */}
      {termsAccepted && (
        <section className="space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-cyan-400/15 text-[10px] font-bold text-cyan-300">
                1
              </span>

              <h2 className="text-sm font-semibold">
                Loan withdrawal tranches
              </h2>
            </div>

            <p className="mt-2 text-[11px] leading-5 text-slate-400">
              Your loan amount is divided into two withdrawal tranches. Confirm
              each tranche to release the corresponding portion of your approved
              loan amount to your wallet. Loan interest will begin accruing
              immediately after the first tranche is confirmed.
            </p>
          </div>

          {/* TRANCHE ONE */}
          <article
            className={`overflow-hidden rounded-2xl border bg-[#101216] transition ${
              trancheOneCompleted ? "border-cyan-400/25" : "border-cyan-400/15"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold ${
                    trancheOneCompleted
                      ? "bg-cyan-400 text-[#07121b]"
                      : "bg-cyan-400/10 text-cyan-300"
                  }`}
                >
                  {trancheOneCompleted ? "✓" : "1"}
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-white">
                    Tranche 1: Initial tranche
                  </h3>

                  <p className="mt-1 text-[10px] text-slate-500">
                    {trancheOneCompleted
                      ? "Tranche completed"
                      : "Available for confirmation"}
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-cyan-400/10 px-3 py-1.5 text-[9px] font-semibold text-cyan-300">
                {trancheOneCompleted ? "Completed" : "Available"}
              </span>
            </div>

            <div className="p-5 sm:p-6">
              <p className="text-[10px] leading-5 text-slate-400">
                Confirm the first portion of your approved loan amount to be
                released from your Vaultiq ledger to your connected wallet.
                After approval and confirmation, funds will be available for
                use.
              </p>

              <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                    Withdrawal amount
                  </p>

                  <p className="mt-1 text-2xl font-bold tracking-tight text-cyan-300">
                    {formatCurrency(trancheOneAmount)}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={
                    trancheOneCompleted ||
                    isProcessing ||
                    !isSafeConfiguration ||
                    walletBalance === undefined
                  }
                  onClick={handleDeposit}
                  className={`flex h-10 w-full items-center justify-center gap-2 rounded-lg px-5 text-xs font-semibold transition sm:w-auto ${
                    trancheOneCompleted
                      ? "cursor-not-allowed border border-cyan-400/20 bg-cyan-400/[0.06] text-cyan-300"
                      : "bg-cyan-400 text-[#07121b] hover:bg-cyan-300"
                  }`}
                >
                  {isProcessing
                    ? "Processing..."
                    : trancheOneCompleted
                      ? "Withdrawal confirmed"
                      : "Confirm withdrawal"}
                </button>
              </div>
            </div>
          </article>

          {/* TRANCHE TWO */}
          <article
            className={`overflow-hidden rounded-2xl border bg-[#101216] transition ${
              trancheTwoCompleted
                ? "border-cyan-400/25"
                : trancheTwoUnlocked
                  ? "border-cyan-400/15"
                  : "border-white/[0.07] opacity-70"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold ${
                    trancheTwoCompleted
                      ? "bg-cyan-400 text-[#07121b]"
                      : trancheTwoUnlocked
                        ? "bg-cyan-400/10 text-cyan-300"
                        : "bg-white/[0.05] text-slate-500"
                  }`}
                >
                  {trancheTwoCompleted ? "✓" : "2"}
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-white">
                    Tranche 2: Final tranche
                  </h3>

                  <p className="mt-1 text-[10px] text-slate-500">
                    {trancheTwoCompleted
                      ? "Tranche completed"
                      : trancheTwoUnlocked
                        ? "Available for confirmation"
                        : "Complete Tranche 1 first"}
                  </p>
                </div>
              </div>

              <span
                className={`rounded-full px-3 py-1.5 text-[9px] font-semibold ${
                  trancheTwoCompleted || trancheTwoUnlocked
                    ? "bg-cyan-400/10 text-cyan-300"
                    : "bg-white/[0.05] text-slate-500"
                }`}
              >
                {trancheTwoCompleted
                  ? "Completed"
                  : trancheTwoUnlocked
                    ? "Available"
                    : "Pending confirmation"}
              </span>
            </div>

            <div className="p-5 sm:p-6">
              <p className="text-[10px] leading-5 text-slate-400">
                Confirm the remaining portion of your approved loan amount to
                release the final tranche to your connected wallet.
              </p>

              <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                    Withdrawal amount
                  </p>

                  <p className="mt-1 text-2xl font-bold tracking-tight text-cyan-300">
                    {formatCurrency(trancheTwoAmount)}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!trancheTwoUnlocked || trancheTwoCompleted}
                  onClick={handleConfirmTrancheTwo}
                  className={`flex h-10 w-full items-center justify-center gap-2 rounded-lg px-5 text-xs font-semibold transition sm:w-auto ${
                    trancheTwoCompleted
                      ? "cursor-not-allowed border border-cyan-400/20 bg-cyan-400/[0.06] text-cyan-300"
                      : trancheTwoUnlocked
                        ? "bg-cyan-400 text-[#07121b] hover:bg-cyan-300"
                        : "cursor-not-allowed border border-white/[0.06] bg-white/[0.03] text-slate-500"
                  }`}
                >
                  {trancheTwoCompleted
                    ? "Withdrawal confirmed"
                    : "Confirm withdrawal"}
                </button>
              </div>
            </div>
          </article>

          {/* Completion message */}
          {allTranchesCompleted && (
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/[0.05] p-4">
              <div className="flex items-center gap-2 text-cyan-300">
                <CheckCircle2 size={17} />
                <p className="text-xs font-semibold">
                  All withdrawal tranches completed
                </p>
              </div>

              <p className="mt-2 text-[10px] leading-5 text-slate-400">
                Both frontend tranche confirmations have been completed. Actual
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
