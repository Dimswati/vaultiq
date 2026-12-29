
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAccount, useDisconnect } from "wagmi";
import {
  SlidersHorizontal,
  LogOut,
  Check,
} from "lucide-react";

export default function SettingsPage() {
  const router = useRouter();

  const { address } = useAccount();
  const { disconnect } = useDisconnect();

  const [hideSmallBalances, setHideSmallBalances] = useState(false);
  const [compactActivity, setCompactActivity] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [isTerminating, setIsTerminating] = useState(false);

  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : "Unavailable";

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

  return (
    <main className="min-h-full bg-[#070809] px-5 py-8 text-white sm:px-8 sm:py-10 lg:px-10">

      {/* Page heading */}
      <div className="mb-7">
        <div className="flex items-center gap-2">
          <SlidersHorizontal
            size={19}
            className="text-cyan-400"
          />

          <h2 className="text-xl font-semibold tracking-tight">
            Settings
          </h2>
        </div>

        <p className="mt-2 text-sm text-slate-400">
          Preferences for this session. Nothing is stored between visits.
        </p>
      </div>

      {/* Preferences card */}
      <section className="max-w-[840px] overflow-hidden rounded-xl border border-white/[0.07] bg-[#111214]">

        {/* Card heading */}
        <div className="border-b border-white/[0.07] px-5 py-5 sm:px-6">
          <h3 className="text-sm font-semibold text-slate-100">
            Preferences
          </h3>
        </div>

        {/* Preference options */}
        <div className="px-5 py-4 sm:px-6">

          {/* Hide small balances */}
          <PreferenceRow
            title="Hide balances under $50"
            description="Applies to the assets table"
            checked={hideSmallBalances}
            onChange={setHideSmallBalances}
          />

          {/* Compact activity */}
          <PreferenceRow
            title="Compact activity rows"
            description="Fits more history on screen"
            checked={compactActivity}
            onChange={setCompactActivity}
          />

          {/* Reduce motion */}
          <PreferenceRow
            title="Reduce motion"
            description="Turns off number and progress animation"
            checked={reduceMotion}
            onChange={setReduceMotion}
          />

          {/* Stored data */}
          <div className="flex items-center justify-between gap-4 py-4">
            <span className="text-xs text-slate-400 sm:text-sm">
              Stored data
            </span>

            <span className="text-right text-xs font-medium text-slate-200 sm:text-sm">
              None, this session only
            </span>
          </div>
        </div>

        {/* Session footer */}
        <div className="flex flex-col gap-4 border-t border-white/[0.07] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">

          <p className="text-xs text-slate-500">
            Connected as{" "}
            <span className="font-medium text-slate-400">
              {shortAddress}
            </span>
          </p>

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

      {/* Preferences information */}
      <div className="mt-5 flex max-w-[840px] items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-4">
        <SlidersHorizontal
          size={16}
          className="mt-0.5 shrink-0 text-cyan-400"
        />

        <div>
          <p className="text-xs font-semibold text-slate-200">
            Your preferences
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            These settings are temporary and are reset when you leave
            this page or start a new session. They do not change your
            wallet connection or authorize transactions.
          </p>
        </div>
      </div>
    </main>
  );
}

/* Preference row */

function PreferenceRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-5 border-b border-white/[0.07] py-5">

      {/* Text */}
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-200">
          {title}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {description}
        </p>
      </div>

      {/* Toggle */}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={`relative flex h-[26px] w-[48px] shrink-0 items-center rounded-full border transition-colors duration-200 ${
          checked
            ? "border-cyan-400/40 bg-cyan-400/80"
            : "border-white/[0.08] bg-[#3b3d40]"
        }`}
      >
        <span
          className={`flex h-[20px] w-[20px] items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? "translate-x-[24px]" : "translate-x-[3px]"
          }`}
        >
          {checked && (
            <Check size={11} className="text-[#071014]" />
          )}
        </span>
      </button>
    </div>
  );
}
