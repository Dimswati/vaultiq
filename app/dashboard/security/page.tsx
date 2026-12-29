
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAccount, useDisconnect } from "wagmi";
import {
  ShieldCheck,
  LockKeyhole,
  RefreshCw,
  LogOut,
  Check,
  X,
  Copy,
  CheckCheck,
} from "lucide-react";

function shortenAddress(address?: string) {
  if (!address) return "Unavailable";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function SecurityPage() {
  const router = useRouter();

  const { address, chainId, connector } = useAccount();
  const { disconnect } = useDisconnect();

  const [isCopied, setIsCopied] = useState(false);
  const [isTerminating, setIsTerminating] = useState(false);

  const handleCopyAddress = async () => {
    if (!address) return;

    try {
      await navigator.clipboard.writeText(address);
      setIsCopied(true);

      window.setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Unable to copy wallet address:", error);
    }
  };

  const handleTerminateSession = () => {
    if (isTerminating) return;

    setIsTerminating(true);

    if (address) {
      localStorage.removeItem(
        `vaultiq-loan-session:${address.toLowerCase()}`
      );
    }

    disconnect();
    router.replace("/connect");
  };

  const networkName =
    chainId === 56
      ? "BNB Smart Chain"
      : `Unsupported network (${chainId ?? "Unknown"})`;

  const walletProvider = connector?.name ?? "Unknown";

  return (
    <main className="min-h-full bg-[#070809] px-5 py-8 text-white sm:px-8 sm:py-10 lg:px-10">

      {/* Page introduction */}
      <div className="mb-7">
        <div className="flex items-center gap-2">
          <ShieldCheck size={19} className="text-cyan-400" />

          <h2 className="text-xl font-semibold tracking-tight">
            Security
          </h2>
        </div>

        <p className="mt-2 text-sm text-slate-400">
          What this session can and cannot do with your wallet.
        </p>
      </div>

      {/* Security warning */}
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-white/[0.09] bg-[#111214] px-4 py-4 sm:px-5">
        <LockKeyhole
          size={17}
          className="mt-0.5 shrink-0 text-cyan-400"
        />

        <p className="text-xs leading-6 text-slate-400 sm:text-sm">
          <span className="font-semibold text-slate-200">
            Never share your recovery phrase or private keys.
          </span>{" "}
          No one at Vaultiq will ask for them through any channel.
          Anyone who does is attempting to steal your funds.
        </p>
      </div>

      {/* Session and permissions */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        {/* Session card */}
        <section className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#111214]">

          <div className="border-b border-white/[0.07] px-5 py-5">
            <h3 className="text-sm font-semibold text-slate-100">
              Session
            </h3>
          </div>

          <div className="px-5 py-4 sm:px-6">

            {/* Connection status */}
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] py-4">
              <span className="text-xs text-slate-400 sm:text-sm">
                Status
              </span>

              <span className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]" />
                Connected
              </span>
            </div>

            {/* Connection method */}
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] py-4">
              <span className="text-xs text-slate-400 sm:text-sm">
                Connection method
              </span>

              <span className="text-right text-xs font-semibold text-slate-200 sm:text-sm">
                {walletProvider}
              </span>
            </div>

            {/* Network */}
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] py-4">
              <span className="text-xs text-slate-400 sm:text-sm">
                Network
              </span>

              <span className="text-right text-xs font-semibold text-slate-200 sm:text-sm">
                {networkName}
              </span>
            </div>

            {/* Chain ID */}
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] py-4">
              <span className="text-xs text-slate-400 sm:text-sm">
                Chain ID
              </span>

              <span className="text-xs font-semibold tabular-nums text-slate-200 sm:text-sm">
                {chainId ?? "Unavailable"}
              </span>
            </div>

            {/* Wallet address */}
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] py-4">
              <span className="text-xs text-slate-400 sm:text-sm">
                Address
              </span>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-200 sm:text-sm">
                  {shortenAddress(address)}
                </span>

                <button
                  type="button"
                  onClick={handleCopyAddress}
                  disabled={!address}
                  title="Copy wallet address"
                  aria-label="Copy wallet address"
                  className="text-slate-500 transition hover:text-cyan-400 disabled:opacity-40"
                >
                  {isCopied ? (
                    <CheckCheck
                      size={14}
                      className="text-cyan-400"
                    />
                  ) : (
                    <Copy size={14} />
                  )}
                </button>
              </div>
            </div>

            {/* Session expiration */}
            <div className="flex items-center justify-between gap-4 py-4">
              <span className="text-xs text-slate-400 sm:text-sm">
                Ends
              </span>

              <span className="text-right text-xs font-semibold text-slate-200 sm:text-sm">
                When you disconnect the wallet
              </span>
            </div>
          </div>

          {/* Terminate session */}
          <div className="border-t border-white/[0.07] px-5 py-4 sm:px-6">
            <button
              type="button"
              onClick={handleTerminateSession}
              disabled={isTerminating}
              className="flex h-10 items-center justify-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.035] px-4 text-xs font-semibold text-slate-200 transition hover:border-red-400/30 hover:bg-red-400/[0.06] hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut size={14} />

              {isTerminating
                ? "Terminating session..."
                : "Terminate session"}
            </button>
          </div>
        </section>

        {/* Permissions card */}
        <section className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#111214]">

          <div className="border-b border-white/[0.07] px-5 py-5">
            <h3 className="text-sm font-semibold text-slate-100">
              Permissions
            </h3>
          </div>

          <div className="px-5 py-4 sm:px-6">

            <PermissionRow
              label="Read wallet balances"
              allowed
            />

            <PermissionRow
              label="Read wallet address"
              allowed
            />

            <PermissionRow
              label="Read network information"
              allowed
            />

            <PermissionRow
              label="Read transaction history"
              allowed
            />

            <PermissionRow
              label="Move or transfer funds"
              allowed={false}
            />

            <PermissionRow
              label="Sign transactions"
              allowed={false}
            />

            <PermissionRow
              label="Access private keys or recovery phrase"
              allowed={false}
              last
            />
          </div>
        </section>
      </div>

      {/* Bottom security information */}
      <div className="mt-6 flex items-start gap-3 rounded-xl border border-white/[0.07] bg-[#111214] px-4 py-4">
        <ShieldCheck
          size={17}
          className="mt-0.5 shrink-0 text-cyan-400"
        />

        <div>
          <p className="text-xs font-semibold text-slate-200">
            Your wallet remains under your control
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Vaultiq does not have access to your private keys or
            recovery phrase. Connecting your wallet does not
            automatically authorize token transfers or transactions.
          </p>
        </div>
      </div>
    </main>
  );
}

/* Permission row */

function PermissionRow({
  label,
  allowed,
  last = false,
}: {
  label: string;
  allowed: boolean;
  last?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-3 py-4 ${
        !last ? "border-b border-white/[0.07]" : ""
      }`}
    >
      <span className="text-xs text-slate-400 sm:text-sm">
        {label}
      </span>

      <span
        className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-semibold ${
          allowed
            ? "border-cyan-400/20 bg-cyan-400/[0.07] text-cyan-300"
            : "border-white/[0.08] bg-white/[0.04] text-slate-400"
        }`}
      >
        {allowed ? (
          <Check size={11} />
        ) : (
          <X size={11} />
        )}

        {allowed ? "Allowed" : "Not permitted"}
      </span>
    </div>
  );
}
