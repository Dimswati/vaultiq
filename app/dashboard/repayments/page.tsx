
"use client";

import Link from "next/link";
import {
  ArrowRight,
  RefreshCw,
  Wallet,
  ShieldCheck,
} from "lucide-react";

export default function RepaymentsPage() {
  return (
    <main className="min-h-[calc(100vh-76px)] px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[1500px]">
        {/* Page heading */}
        <div className="mb-8 flex flex-wrap items-start justify-between gap-5">
          <div>
            <div className="flex items-center gap-2">
              <Wallet size={18} className="text-cyan-400" />
              <h2 className="text-xl font-semibold tracking-tight">
                Repayments
              </h2>
            </div>

            <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500">
              Track your active loan, outstanding balance and USDT repayment
              instructions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#101216] px-4 py-3 text-xs font-semibold text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300"
          >
            <RefreshCw size={14} />
            Refresh payment status
          </button>
        </div>

        {/* Empty state */}
        <section className="flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-[#101216] px-6 py-12 text-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.06]">
            <Wallet size={27} className="text-cyan-400" />
          </div>

          <h3 className="text-lg font-semibold tracking-tight text-white">
            No active loan yet
          </h3>

          <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">
            When you have an active loan, this page will show your outstanding
            amount, repayment deadline, interest, payment instructions and
            repayment history.
          </p>

          <Link
            href="/dashboard/borrow"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3.5 text-sm font-semibold text-[#061018] shadow-lg shadow-cyan-400/10 transition hover:bg-cyan-300"
          >
            Borrow funds
            <ArrowRight size={16} />
          </Link>

          <div className="mt-10 flex items-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck size={14} className="text-cyan-400" />
            Repayments are made in USDT on BNB Smart Chain.
          </div>
        </section>
      </div>
    </main>
  );
}
