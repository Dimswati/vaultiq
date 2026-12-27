import { formatCurrency, formatUSDT } from "@/lib/utils";
import { MINIMUM_BALANCE, LOAN_MULTIPLIER } from "@/lib/utils";

export default function BelowMinimumEligibility({
  balance,
  remainingBalance,
}: {
  balance: number;
  remainingBalance: number;
}) {
  const requirements = [
    {
      name: "Loan eligibility asset",
      detail: `USDT selected · ${formatUSDT(balance)} USDT ≈ ${formatCurrency(balance)}`,
      status: "Not met",
      passed: false,
    },
    {
      name: "Minimum balance",
      detail: `${formatCurrency(balance)} held · ${formatCurrency(remainingBalance)} short of the ${formatCurrency(MINIMUM_BALANCE)} minimum`,
      status: "Not met",
      passed: false,
    },
    {
      name: "Supported asset balance",
      detail: `USDT: ${formatUSDT(balance)} USDT ≈ ${formatCurrency(balance)}`,
      status: "Passed",
      passed: true,
    },
  ];

  const calculations = [
    ["Selected eligibility asset", "USDT · BEP-20"],
    ["Selected balance", `${formatUSDT(balance)} USDT`],
    ["Minimum balance required", formatCurrency(MINIMUM_BALANCE)],
    ["Shortfall", formatCurrency(remainingBalance)],
    ["USDT market value", "$1.00 / USDT (indicative peg)"],
    ["Risk haircut (illustrative)", "$0.00"],
    ["Adjusted balance", formatCurrency(balance)],
    ["Qualifying balance", formatCurrency(balance)],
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
            Your selected balance is {formatCurrency(remainingBalance)} below the{" "}
            {formatCurrency(MINIMUM_BALANCE)} minimum required to borrow. Your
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
              {formatCurrency(balance)}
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