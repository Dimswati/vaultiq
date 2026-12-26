
"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  RefreshCw,
  Search,
  SlidersHorizontal,
} from "lucide-react";

type ActivityRecord = {
  id: string;
  date: string;
  type: string;
  asset: string;
  amount: number;
  value: number;
  status: string;
  reference: string;
};

// Connect this array to your transaction-history source when available.
const activities: ActivityRecord[] = [];

const inputClass =
  "h-[50px] w-full rounded-xl border border-white/[0.08] bg-[#101216] px-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50";

export default function ActivityPage() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [asset, setAsset] = useState("all");
  const [status, setStatus] = useState("all");
  const [time, setTime] = useState("all");

  const filteredActivities = useMemo(() => {
    return activities.filter((item) => {
      const matchesSearch =
        !search ||
        item.type.toLowerCase().includes(search.toLowerCase()) ||
        item.asset.toLowerCase().includes(search.toLowerCase()) ||
        item.reference.toLowerCase().includes(search.toLowerCase());

      const matchesType =
        type === "all" || item.type.toLowerCase() === type;

      const matchesAsset =
        asset === "all" || item.asset.toLowerCase() === asset;

      const matchesStatus =
        status === "all" || item.status.toLowerCase() === status;

      const date = new Date(item.date);
      const now = new Date();

      const matchesTime =
        time === "all" ||
        (time === "7days" &&
          date >= new Date(now.getTime() - 7 * 86400000)) ||
        (time === "30days" &&
          date >= new Date(now.getTime() - 30 * 86400000)) ||
        (time === "90days" &&
          date >= new Date(now.getTime() - 90 * 86400000));

      return (
        matchesSearch &&
        matchesType &&
        matchesAsset &&
        matchesStatus &&
        matchesTime
      );
    });
  }, [search, type, asset, status, time]);

  const clearFilters = () => {
    setSearch("");
    setType("all");
    setAsset("all");
    setStatus("all");
    setTime("all");
  };

  const hasFilters =
    search !== "" ||
    type !== "all" ||
    asset !== "all" ||
    status !== "all" ||
    time !== "all";

  const formatAmount = (amount: number) =>
    `${amount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} ${activities[0]?.asset ?? "USDT"}`;

  return (
    <main className="min-h-[calc(100vh-76px)] px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[1500px]">
        {/* Page heading */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Activity size={18} className="text-cyan-400" />
              <h2 className="text-xl font-semibold tracking-tight">
                Activity
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              View your complete transaction history.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.location.reload()}
            aria-label="Refresh activity"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-[#101216] text-slate-400 transition hover:border-cyan-400/30 hover:text-cyan-300"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {/* Activity container */}
        <section className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#101216]">
          {/* Filters */}
          <div className="border-b border-white/[0.06] p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-500">
              <SlidersHorizontal size={14} />
              Filter transactions
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,2fr)_repeat(4,minmax(120px,0.8fr))]">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search type, asset or reference"
                  className={`${inputClass} pl-11`}
                />
              </div>

              <select
                value={type}
                onChange={(event) => setType(event.target.value)}
                className={inputClass}
                aria-label="Filter by transaction type"
              >
                <option value="all">All types</option>
                <option value="deposit">Deposits</option>
                <option value="withdrawal">Withdrawals</option>
                <option value="loan">Loans</option>
                <option value="repayment">Repayments</option>
              </select>

              <select
                value={asset}
                onChange={(event) => setAsset(event.target.value)}
                className={inputClass}
                aria-label="Filter by asset"
              >
                <option value="all">All assets</option>
                <option value="usdt">USDT</option>
              </select>

              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className={inputClass}
                aria-label="Filter by status"
              >
                <option value="all">All statuses</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>

              <select
                value={time}
                onChange={(event) => setTime(event.target.value)}
                className={inputClass}
                aria-label="Filter by date"
              >
                <option value="all">All time</option>
                <option value="7days">Last 7 days</option>
                <option value="30days">Last 30 days</option>
                <option value="90days">Last 90 days</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="border-b border-white/[0.06] bg-white/[0.015] text-[10px] font-semibold uppercase tracking-[1.4px] text-slate-500">
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Asset</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Value</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredActivities.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-white/[0.04] text-sm transition hover:bg-white/[0.02]"
                  >
                    <td className="px-6 py-5 text-slate-400">
                      {new Date(item.date).toLocaleString()}
                    </td>
                    <td className="px-6 py-5 font-medium text-white">
                      {item.type}
                    </td>
                    <td className="px-6 py-5 text-slate-300">
                      {item.asset}
                    </td>
                    <td className="px-6 py-5 tabular-nums text-white">
                      {formatAmount(item.amount)}
                    </td>
                    <td className="px-6 py-5 tabular-nums text-slate-300">
                      ${item.value.toLocaleString("en-US")}
                    </td>
                    <td className="px-6 py-5">
                      <span className="rounded-full border border-cyan-400/15 bg-cyan-400/[0.07] px-3 py-1 text-xs text-cyan-300">
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredActivities.length === 0 && (
              <div className="flex min-h-[280px] flex-col items-center justify-center px-6 text-center">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.05]">
                  <Activity size={23} className="text-cyan-400" />
                </div>

                <h3 className="text-base font-semibold text-white">
                  {activities.length === 0
                    ? "No activity yet"
                    : "No matching activity"}
                </h3>

                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  {activities.length === 0
                    ? "Your deposits, withdrawals, loans and repayments will appear here once you start using Vaultiq."
                    : "Try a different search term or clear your filters to see all activity."}
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] px-5 py-4 sm:px-6">
            <p className="text-xs text-slate-500">
              Showing{" "}
              <span className="font-medium text-slate-300">
                {filteredActivities.length}
              </span>{" "}
              of {activities.length} transactions
            </p>

            <button
              type="button"
              onClick={clearFilters}
              disabled={!hasFilters}
              className="rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear filters
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
