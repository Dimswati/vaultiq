// "use client";

// import { useEffect } from "react";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import {
//   useAccount,
//   useBalance,
//   useReadContract,
// } from "wagmi";
// import { formatUnits } from "viem";
// import {
//   Wallet,
//   History,
//   ShieldCheck,
//   ArrowUpRight,
//   TrendingUp,
//   ExternalLink,
//   Coins,
// } from "lucide-react";

// const USDT_ADDRESS = "0xdAC17F958D2ee523a2206206994597C13D831ec7" as const;

// const USDT_ABI = [
//   {
//     name: "balanceOf",
//     type: "function",
//     stateMutability: "view",
//     inputs: [{ name: "account", type: "address" }],
//     outputs: [{ name: "", type: "uint256" }],
//   },
// ] as const;

// export default function DashboardPage() {
//   const router = useRouter();

//   const { address, isConnected, chainId } = useAccount();

//   // Redirect users who have not connected their wallet.
//   useEffect(() => {
//     if (!isConnected) {
//       router.replace("/connect");
//     }
//   }, [isConnected, router]);

//   // Ethereum ETH balance.
//   const {
//     data: ethBalance,
//     isLoading: ethLoading,
//   } = useBalance({
//     address,
//     chainId: 1,
//     query: {
//       enabled: Boolean(address),
//     },
//   });

//   // Ethereum USDT balance.
//   const {
//     data: usdtBalance,
//     isLoading: usdtLoading,
//   } = useReadContract({
//     address: USDT_ADDRESS,
//     abi: USDT_ABI,
//     functionName: "balanceOf",
//     args: address ? [address] : undefined,
//     chainId: 1,
//     query: {
//       enabled: Boolean(address) && chainId === 1,
//     },
//   });

//   if (!isConnected) {
//     return (
//       <main className="min-h-screen bg-[#070809] flex items-center justify-center">
//         <div className="text-center">
//           <div className="w-10 h-10 border-2 border-cyan-400/20 border-t-cyan-400 rounded-full animate-spin mx-auto mb-4" />
//           <p className="text-sm text-slate-400">
//             Redirecting to wallet connection...
//           </p>
//         </div>
//       </main>
//     );
//   }

//   const isCorrectNetwork = chainId === 1;

//   const ethAmount = ethBalance
//     ? Number(formatUnits(ethBalance.value, ethBalance.decimals))
//     : 0;

//   const usdtAmount =
//     usdtBalance !== undefined
//       ? Number(formatUnits(usdtBalance, 6))
//       : 0;

//   const formatAmount = (value: number, decimals = 4) =>
//     value.toLocaleString("en-US", {
//       minimumFractionDigits: 2,
//       maximumFractionDigits: decimals,
//     });

//   return (
//     <main className="min-h-screen bg-[#070809] text-white">
//       <div className="mx-auto max-w-[1450px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">

//         {/* Welcome section */}
//         <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
//           <div>
//             <p className="mb-2 text-sm font-medium text-cyan-400">
//               Vaultiq Dashboard
//             </p>

//             <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
//               Welcome back
//             </h1>

//             <p className="mt-2 text-sm text-slate-400">
//               Monitor your wallet and manage your lending enquiries.
//             </p>
//           </div>

//           <div className="flex items-center gap-2 text-xs text-slate-400">
//             <span
//               className={`h-2 w-2 rounded-full ${
//                 isCorrectNetwork ? "bg-emerald-400" : "bg-amber-400"
//               }`}
//             />
//             {isCorrectNetwork ? "Ethereum Mainnet" : "Wrong network"}
//           </div>
//         </div>

//         {/* Wrong network warning */}
//         {!isCorrectNetwork && (
//           <div className="mb-8 flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-4">
//             <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />

//             <div>
//               <h3 className="text-sm font-semibold text-amber-300">
//                 Unsupported network
//               </h3>

//               <p className="mt-1 text-xs leading-5 text-slate-400">
//                 Please switch your wallet to Ethereum Mainnet to view your
//                 ETH and USDT balances correctly.
//               </p>
//             </div>
//           </div>
//         )}

//         {/* Wallet balance cards */}
//         <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2">

//           {/* ETH card */}
//           <div className="relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-[#17191c] via-[#121719] to-[#101113] p-6">
//             <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-cyan-400/[0.07] blur-3xl" />

//             <div className="relative">
//               <div className="mb-8 flex items-center justify-between">
//                 <div className="flex items-center gap-3">
//                   <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10">
//                     <Coins className="h-5 w-5 text-cyan-400" />
//                   </div>

//                   <div>
//                     <p className="text-sm font-medium text-white">
//                       Ethereum Balance
//                     </p>
//                     <p className="text-xs text-slate-500">ETH</p>
//                   </div>
//                 </div>

//                 <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300">
//                   ETH
//                 </span>
//               </div>

//               <p className="text-3xl font-semibold tracking-tight">
//                 {ethLoading
//                   ? "Loading..."
//                   : isCorrectNetwork
//                     ? formatAmount(ethAmount)
//                     : "—"}
//                 <span className="ml-2 text-base font-medium text-slate-400">
//                   ETH
//                 </span>
//               </p>

//               <p className="mt-2 text-xs text-slate-500">
//                 Your available Ethereum wallet balance
//               </p>
//             </div>
//           </div>

//           {/* USDT card */}
//           <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101113] p-6">
//             <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-emerald-400/[0.05] blur-3xl" />

//             <div className="relative">
//               <div className="mb-8 flex items-center justify-between">
//                 <div className="flex items-center gap-3">
//                   <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10">
//                     <Wallet className="h-5 w-5 text-emerald-400" />
//                   </div>

//                   <div>
//                     <p className="text-sm font-medium text-white">
//                       Tether Balance
//                     </p>
//                     <p className="text-xs text-slate-500">USDT</p>
//                   </div>
//                 </div>

//                 <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-400">
//                   USDT
//                 </span>
//               </div>

//               <p className="text-3xl font-semibold tracking-tight">
//                 {usdtLoading
//                   ? "Loading..."
//                   : isCorrectNetwork
//                     ? formatAmount(usdtAmount, 2)
//                     : "—"}
//                 <span className="ml-2 text-base font-medium text-slate-400">
//                   USDT
//                 </span>
//               </p>

//               <p className="mt-2 text-xs text-slate-500">
//                 Your available USDT wallet balance
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Account overview */}
//         <div className="mb-8 rounded-2xl border border-white/[0.07] bg-[#101113] p-6">
//           <div className="mb-6 flex items-center justify-between">
//             <div>
//               <h2 className="text-base font-semibold text-white">
//                 Account Overview
//               </h2>

//               <p className="mt-1 text-xs text-slate-500">
//                 Your connected wallet information
//               </p>
//             </div>

//             <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10">
//               <Wallet className="h-5 w-5 text-cyan-400" />
//             </div>
//           </div>

//           <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
//             <div>
//               <p className="text-xs text-slate-500">ETH Balance</p>
//               <p className="mt-2 text-lg font-semibold text-white">
//                 {isCorrectNetwork && !ethLoading
//                   ? `${formatAmount(ethAmount)} ETH`
//                   : "—"}
//               </p>
//             </div>

//             <div>
//               <p className="text-xs text-slate-500">USDT Balance</p>
//               <p className="mt-2 text-lg font-semibold text-white">
//                 {isCorrectNetwork && !usdtLoading
//                   ? `${formatAmount(usdtAmount, 2)} USDT`
//                   : "—"}
//               </p>
//             </div>

//             <div>
//               <p className="text-xs text-slate-500">Connected Network</p>
//               <p className="mt-2 text-lg font-semibold text-white">
//                 {isCorrectNetwork ? "Ethereum Mainnet" : "Unsupported"}
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Borrowing overview */}
//         <div className="mb-8 rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-[#151a1c] to-[#101113] p-6 sm:p-8">
//           <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
//             <div className="max-w-xl">
//               <div className="mb-3 flex items-center gap-2">
//                 <TrendingUp className="h-5 w-5 text-cyan-400" />
//                 <span className="text-sm font-medium text-cyan-300">
//                   Lending
//                 </span>
//               </div>

//               <h2 className="text-xl font-semibold text-white sm:text-2xl">
//                 Unlock liquidity with Vaultiq
//               </h2>

//               <p className="mt-2 text-sm leading-6 text-slate-400">
//                 Explore borrowing options using your crypto assets.
//                 Review the available terms and submit a lending enquiry.
//               </p>
//             </div>

//             <Link
//               href="/dashboard/borrow"
//               className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-[#07100d] transition hover:bg-cyan-300"
//             >
//               Explore borrowing
//               <ArrowUpRight className="h-4 w-4" />
//             </Link>
//           </div>
//         </div>

//         {/* Security and activity */}
//         <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

//           {/* Security */}
//           <div className="rounded-2xl border border-white/[0.07] bg-[#101113] p-6">
//             <div className="mb-5 flex items-center justify-between">
//               <div className="flex items-center gap-3">
//                 <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10">
//                   <ShieldCheck className="h-5 w-5 text-cyan-400" />
//                 </div>

//                 <div>
//                   <h3 className="text-sm font-semibold text-white">
//                     Account Security
//                   </h3>

//                   <p className="mt-1 text-xs text-slate-500">
//                     Manage your account security
//                   </p>
//                 </div>
//               </div>

//               <Link
//                 href="/dashboard/security"
//                 className="text-slate-500 transition hover:text-cyan-400"
//                 aria-label="Manage security"
//               >
//                 <ExternalLink className="h-4 w-4" />
//               </Link>
//             </div>

//             <p className="text-sm leading-6 text-slate-400">
//               Keep your wallet secure and review your account security
//               settings.
//             </p>

//             <Link
//               href="/dashboard/security"
//               className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-cyan-400 transition hover:text-cyan-300"
//             >
//               Manage security
//               <ArrowUpRight className="h-4 w-4" />
//             </Link>
//           </div>

//           {/* Recent activity */}
//           <div className="rounded-2xl border border-white/[0.07] bg-[#101113] p-6">
//             <div className="mb-5 flex items-center justify-between">
//               <div className="flex items-center gap-3">
//                 <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10">
//                   <History className="h-5 w-5 text-cyan-400" />
//                 </div>

//                 <div>
//                   <h3 className="text-sm font-semibold text-white">
//                     Recent Activity
//                   </h3>

//                   <p className="mt-1 text-xs text-slate-500">
//                     Your latest account activity
//                   </p>
//                 </div>
//               </div>

//               <Link
//                 href="/dashboard/activity"
//                 className="text-slate-500 transition hover:text-cyan-400"
//                 aria-label="View all activity"
//               >
//                 <ExternalLink className="h-4 w-4" />
//               </Link>
//             </div>

//             <p className="text-sm leading-6 text-slate-400">
//               Your account activity will appear here as you use Vaultiq.
//             </p>

//             <Link
//               href="/dashboard/activity"
//               className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-cyan-400 transition hover:text-cyan-300"
//             >
//               View all activity
//               <ArrowUpRight className="h-4 w-4" />
//             </Link>
//           </div>
//         </div>

//         {/* Footer */}
//         <div className="mt-10 border-t border-white/[0.06] pt-6">
//           <p className="text-center text-xs text-slate-600">
//             © {new Date().getFullYear()} Vaultiq. All rights reserved.
//           </p>
//         </div>

//       </div>
//     </main>
//   );
// }


"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccount, useBalance, useReadContract } from "wagmi";
import { formatUnits } from "viem";
import {
  ShieldCheck,
  ArrowUpRight,
  TrendingUp,
  ExternalLink,
  Coins,
  Wallet,
  History,
} from "lucide-react";

const USDT_ADDRESS = "0xdAC17F958D2ee523a2206206994597C13D831ec7" as const;

const USDT_ABI = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

function formatToken(value: bigint | undefined, decimals: number) {
  if (value === undefined) return "—";

  return Number(formatUnits(value, decimals)).toLocaleString("en-US", {
    maximumFractionDigits: 4,
  });
}

function shortenAddress(address?: string) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function DashboardPage() {
  const router = useRouter();
  const [selectedBalance, setSelectedBalance] = useState<"ETH" | "USDT">("ETH");
  const { address, isConnected, chainId } = useAccount();

  // Read ETH balance from Ethereum Mainnet
  const {
    data: ethBalance,
    isLoading: ethLoading,
    isError: ethError,
  } = useBalance({
    address,
    chainId: 1,
    query: { enabled: Boolean(address) },
  });

  // Read ERC-20 USDT balance from Ethereum Mainnet
  const {
    data: usdtBalance,
    isLoading: usdtLoading,
    isError: usdtError,
  } = useReadContract({
    address: USDT_ADDRESS,
    abi: USDT_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: 1,
    query: { enabled: Boolean(address) && chainId === 1 },
  });

  useEffect(() => {
    if (!isConnected) {
      router.replace("/connect");
    }
  }, [isConnected, router]);

  const isCorrectNetwork = chainId === 1;
  const ethAmount = ethBalance?.value;
  const usdtAmount = usdtBalance as bigint | undefined;

  const hasEthBalance = ethAmount !== undefined && ethAmount > BigInt(0);
  const hasUsdtBalance = usdtAmount !== undefined && usdtAmount > BigInt(0);
  const hasEligibleBalance = hasEthBalance || hasUsdtBalance;

  // Automatically select an asset that has a balance.
  useEffect(() => {
    if (!hasEthBalance && hasUsdtBalance) {
      setSelectedBalance("USDT");
    } else if (hasEthBalance && selectedBalance === "USDT" && !hasUsdtBalance) {
      setSelectedBalance("ETH");
    }
  }, [hasEthBalance, hasUsdtBalance, selectedBalance]);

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
                Ethereum Mainnet required
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Switch your wallet to Ethereum Mainnet to display your ETH and
                USDT balances.
              </p>
            </div>
            <span className="text-xs text-amber-300">
              Connected chain: {chainId ?? "Unknown"}
            </span>
          </div>
        )}

        {/* Balance selection */}
        {isCorrectNetwork && (
          <div className="mb-8">
            {ethLoading || usdtLoading ? (
              <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-[#111315] p-6">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
                <p className="text-sm text-slate-400">
                  Checking your available wallet balances...
                </p>
              </div>
            ) : ethError || usdtError ? (
              <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-6">
                <p className="text-sm font-semibold text-amber-300">
                  Unable to check wallet balances
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-400">
                  We couldn&apos;t retrieve your ETH or USDT balance. Please
                  try again later.
                </p>
              </div>
            ) : !hasEligibleBalance ? (
              <div className="overflow-hidden rounded-[24px] border border-white/[0.07] bg-gradient-to-br from-[#17191c] via-[#121719] to-[#101113] p-6 sm:p-9">
                <div className="flex flex-col items-center py-5 text-center">
                  <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/20 bg-amber-400/[0.07]">
                    <Wallet size={27} className="text-amber-300" />
                  </div>

                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[1.7px] text-amber-300">
                    Loan eligibility
                  </p>

                  <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                    No eligible balance found
                  </h2>

                  <p className="mt-3 max-w-md text-sm leading-6 text-slate-400">
                    We couldn&apos;t find an ETH or USDT balance in your
                    connected Ethereum wallet to assess your loan eligibility.
                  </p>

                  <div className="mt-6 rounded-xl border border-white/[0.06] bg-white/[0.025] px-5 py-3">
                    <p className="text-xs text-slate-400">
                      Add ETH or USDT to your wallet to become eligible for a
                      loan assessment.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-5">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[1.7px] text-cyan-400">
                    1. First choose the balance you want to use for this loan
                  </p>

                  <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                    Choose the balance used for this loan
                  </h2>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                    ETH and USDT are valued separately. Select the balance you
                    want your borrowing limit to be based on.
                  </p>
                </div>

                <div
                  className={`grid gap-4 ${
                    hasEthBalance && hasUsdtBalance
                      ? "md:grid-cols-2"
                      : "md:grid-cols-1"
                  }`}
                >
                  {/* ETH selection */}
                  {hasEthBalance && (
                    <button
                      type="button"
                      onClick={() => setSelectedBalance("ETH")}
                      aria-pressed={selectedBalance === "ETH"}
                      className={`relative rounded-2xl border p-5 text-left transition ${
                        selectedBalance === "ETH"
                          ? "border-cyan-400/40 bg-cyan-400/[0.06]"
                          : "border-white/[0.07] bg-[#111315] hover:border-white/[0.15]"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            src="https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/info/logo.png"
                            alt="Ethereum"
                            className="h-10 w-10 rounded-full"
                          />

                          <div>
                            <p className="text-sm font-semibold text-white">
                              Ethereum
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              Ethereum Mainnet
                            </p>
                          </div>
                        </div>

                        <div
                          className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                            selectedBalance === "ETH"
                              ? "border-cyan-400 bg-cyan-400"
                              : "border-slate-600"
                          }`}
                        >
                          {selectedBalance === "ETH" && (
                            <span className="h-2 w-2 rounded-full bg-[#07100d]" />
                          )}
                        </div>
                      </div>

                      <div className="mt-7">
                        <div className="flex items-center gap-2">
                          {selectedBalance === "ETH" && (
                            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-cyan-300">
                              Using for loan eligibility
                            </span>
                          )}
                          <span className="text-xs font-medium text-slate-400">
                            ETH
                          </span>
                        </div>

                        <p className="mt-3 text-2xl font-semibold tracking-tight text-white">
                          {formatToken(ethAmount, 18)}{" "}
                          <span className="text-sm font-medium text-slate-400">
                            ETH
                          </span>
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          ETH market value requires a live price feed.
                        </p>
                      </div>

                      <div className="mt-5 border-t border-white/[0.07] pt-4">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                          Available to borrow
                        </p>
                        <p className="mt-2 text-lg font-semibold text-white">
                          $0.00
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Below $500 minimum
                        </p>
                      </div>
                    </button>
                  )}

                  {/* USDT selection */}
                  {hasUsdtBalance && (
                    <button
                      type="button"
                      onClick={() => setSelectedBalance("USDT")}
                      aria-pressed={selectedBalance === "USDT"}
                      className={`relative rounded-2xl border p-5 text-left transition ${
                        selectedBalance === "USDT"
                          ? "border-cyan-400/40 bg-cyan-400/[0.06]"
                          : "border-white/[0.07] bg-[#111315] hover:border-white/[0.15]"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#26a17b]/10 text-[#26a17b]">
                            <Coins size={22} />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-white">
                              Tether
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              Ethereum Mainnet
                            </p>
                          </div>
                        </div>

                        <div
                          className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                            selectedBalance === "USDT"
                              ? "border-cyan-400 bg-cyan-400"
                              : "border-slate-600"
                          }`}
                        >
                          {selectedBalance === "USDT" && (
                            <span className="h-2 w-2 rounded-full bg-[#07100d]" />
                          )}
                        </div>
                      </div>

                      <div className="mt-7">
                        <div className="flex items-center gap-2">
                          {selectedBalance === "USDT" && (
                            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-cyan-300">
                              Using for loan eligibility
                            </span>
                          )}
                          <span className="text-xs font-medium text-slate-400">
                            USDT
                          </span>
                        </div>

                        <p className="mt-3 text-2xl font-semibold tracking-tight text-white">
                          {formatToken(usdtAmount, 6)}{" "}
                          <span className="text-sm font-medium text-slate-400">
                            USDT
                          </span>
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          1 USDT ≈ $1.00
                        </p>
                      </div>

                      <div className="mt-5 border-t border-white/[0.07] pt-4">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                          Available to borrow
                        </p>
                        <p className="mt-2 text-lg font-semibold text-white">
                          $0.00
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Below $500 minimum
                        </p>
                      </div>
                    </button>
                  )}
                </div>

                <p className="mt-4 text-xs leading-5 text-slate-500">
                  This choice only determines eligibility for the next loan
                  request. Your actual wallet balances remain unchanged.
                </p>
              </>
            )}
          </div>
        )}

        {/* Wallet summary */}
        <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
          {/* Main wallet card */}
          <div className="relative overflow-hidden rounded-[22px] border border-cyan-400/20 bg-gradient-to-br from-[#17191c] via-[#121719] to-[#101113] p-6 sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-cyan-400/[0.07] blur-3xl" />

            <div className="relative">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400">Connected wallet</p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {shortenAddress(address)}
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/[0.08]">
                  <Wallet size={19} className="text-cyan-400" />
                </div>
              </div>

              <div className="mb-7 mt-10">
                <p className="text-xs text-slate-400">ETH wallet balance</p>
                <div className="mt-2 flex flex-wrap items-baseline gap-2">
                  <h3 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                    {ethLoading
                      ? "Loading..."
                      : ethError
                        ? "Unavailable"
                        : formatToken(ethAmount, 18)}
                  </h3>
                  <span className="text-sm font-semibold text-cyan-300">
                    ETH
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                  Ethereum Mainnet
                </div>

                <a
                  href={`https://etherscan.io/address/${address}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-[11px] font-medium text-cyan-300 hover:text-white"
                >
                  View on Etherscan
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </div>

          {/* USDT card */}
          <div className="rounded-[22px] border border-white/[0.06] bg-[#111315] p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">USDT balance</p>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight">
                  {usdtLoading
                    ? "Loading..."
                    : usdtError
                      ? "Unavailable"
                      : formatToken(usdtAmount, 6)}
                </h3>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#26a17b]/10 text-[#26a17b]">
                <Coins size={20} />
              </div>
            </div>

            <div className="mt-7 border-t border-white/[0.06] pt-5">
              <p className="text-[11px] text-slate-400">
                Ethereum USDT (ERC-20)
              </p>
              <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-400">
                <ShieldCheck size={14} className="text-cyan-400" />
                Read-only balance
              </div>
            </div>
          </div>
        </div>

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
                <p className="text-xs text-slate-400">ETH holdings</p>
                <TrendingUp size={17} className="text-cyan-400" />
              </div>
              <p className="mt-5 text-xl font-semibold">
                {ethLoading
                  ? "Loading..."
                  : ethError
                    ? "Unavailable"
                    : `${formatToken(ethAmount, 18)} ETH`}
              </p>
              <p className="mt-2 text-[11px] text-slate-500">
                Live Ethereum wallet balance
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.06] bg-[#111315] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-400">USDT holdings</p>
                <Coins size={17} className="text-[#26a17b]" />
              </div>
              <p className="mt-5 text-xl font-semibold">
                {usdtLoading
                  ? "Loading..."
                  : usdtError
                    ? "Unavailable"
                    : `${formatToken(usdtAmount, 6)} USDT`}
              </p>
              <p className="mt-2 text-[11px] text-slate-500">
                Live ERC-20 token balance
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
                  ? "Ethereum Mainnet · Chain ID 1"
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
                Your wallet balances are visible. A borrowing limit will only
                be displayed once Vaultiq&apos;s eligibility criteria and lending
                terms have been configured.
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
                <span className="text-xs text-slate-300">Ethereum Mainnet</span>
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
          <p>Ethereum Mainnet · USDT and ETH</p>
        </footer>
      </div>
    </main>
  );
}
