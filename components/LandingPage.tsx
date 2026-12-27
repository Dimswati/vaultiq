"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Headphones,
  Lock,
  Menu,
  MessageCircle,
  ShieldCheck,
  Wallet,
  X,
  EyeOff,
  Scale,
  DollarSign,
  HandCoins,
  CircleExclamationPoint,
} from "lucide-react";

type LoanType = "individual" | "business";

const formatUSD = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);

const faqs = [
  {
    question: "What is VaultIQ?",
    answer:
      "VaultIQ is swiss based crypto lending platform designed to offer USDT loans on BEP20 chain under FINMA. Swiss registration No : CHE-300.710.712",
  },
  {
    question: "How does borrowing work?",
    answer:
      "Connect your wallet, review the live eligibility result and lending terms returned by the service, use the full available borrowing capacity and confirm the request.",
  },
  {
    question: "Is there a minimum balance?",
    answer:
      "Yes. Individual borrowing requires a minimum balance of 100 USD held in a single eligible asset. Business borrowing requires a minimum balance of 5,000 USD held in a single eligible asset. The lending service may apply additional eligibility criteria.",
  },
  {
    question: "How is my borrowing limit calculated?",
    answer:
      "Once your selected asset meets the 100 USD minimum balance, the lending service calculates your limit from the current account data, supported assets, market prices and the active lending policy",
  },
  {
    question: "Do I need collateral?",
    answer:
      "No collateral is required under the current VaultIQ lending policy. VaultIQ uses advanced AI driven systems to check wallet eligility and ability to pay back. Minimum wallet balance is hold under users own wallet without transfer of funds to external entities."
  },
  {
    question: "Are there any fees?",
    answer:
      "Any applicable application, processing or repayment fees are returned by the lending service and shown before confirmation.",
  },
  {
    question: "Is my wallet safe?",
    answer:
      "The Vaultiq dashboard is designed for read-only USDT balance viewing on BNB Smart Chain. Connecting a wallet does not require you to disclose your recovery phrase or private keys.",
  },
  {
    question: "How is VaultIQ regulated?",
    answer:
      "The Vaultiq dashboard is designed for read-only USDT balance viewing on BNB Smart Chain. Connecting a wallet does not require you to disclose your recovery phrase or private keys.",
  },
];

export default function LandingPage() {
  const [loanType, setLoanType] = useState<LoanType>("individual");
  const [collateral, setCollateral] = useState(2100);
  const [duration, setDuration] = useState(30);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const isIndividual = loanType === "individual";

  const minimumCollateral = isIndividual ? 100 : 5000;
  const multiplier = isIndividual ? 1.5 : 3;
  const minimumDuration = isIndividual ? 14 : 30;
  const maximumDuration = isIndividual ? 30 : 90;

  const estimatedLoan = useMemo(() => {
    if (collateral < minimumCollateral) return 0;
    return collateral * multiplier;
  }, [collateral, minimumCollateral, multiplier]);

  // Illustrative weekly compounding for the proposed individual rate.
  const estimatedInterest = isIndividual
    ? estimatedLoan * (Math.pow(1 + 0.18 / 4, duration / 7.5) - 1)
    : null;

  const estimatedRepayment =
    estimatedInterest !== null ? estimatedLoan + estimatedInterest : null;

  const changeLoanType = (type: LoanType) => {
    setLoanType(type);
    setCollateral(type === "individual" ? 1200 : 10000);
    setDuration(type === "individual" ? 30 : 60);
  };

  const navigation = [
    { label: "Loan options", href: "#loan-options" },
    { label: "Rates", href: "#rates" },
    { label: "How it works", href: "#how-it-works" },
    { label: "Security", href: "#security" },
    { label: "FAQ", href: "#faq" },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#070809] font-inter text-white selection:bg-cyan-400/30">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="absolute -top-64 left-1/2 h-[550px] w-[900px] -translate-x-1/2 rounded-full bg-blue-500/[0.045] blur-[150px]" />
        <div className="absolute right-[-250px] top-[1100px] h-[500px] w-[500px] rounded-full bg-cyan-500/[0.035] blur-[150px]" />
      </div>

      {/* Navigation */}
      <header className="relative z-40 px-4 pt-4 sm:px-6">
        <div className="mx-auto flex h-[62px] max-w-7xl items-center justify-between rounded-2xl border border-white/[0.08] bg-[#101113]/90 px-4 shadow-2xl backdrop-blur-xl sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-cyan-400/50 bg-cyan-400/[0.08] text-lg font-bold text-cyan-300">
              V
            </div>
            <span className="text-[17px] font-extrabold tracking-[-0.8px]">
              Vault<span className="text-cyan-400">iq</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 rounded-full border border-white/[0.06] bg-black/20 px-7 py-3 lg:flex">
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[11px] font-medium text-slate-400 transition hover:text-cyan-300"
              >
                {item.label}
              </a>
            ))}
            <a
              href="https://t.me/VaultIq_support"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-medium text-slate-400 transition hover:text-cyan-300"
            >
              Contact
            </a>
          </nav>

          <Link
            href="/connect"
            className="hidden items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2.5 text-[11px] font-bold text-[#07100d] transition hover:bg-cyan-300 sm:flex"
          >
            Connect wallet
            <ArrowUpRight size={14} />
          </Link>

          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg border border-white/10 p-2 text-slate-300 lg:hidden"
          >
            {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="absolute left-4 right-4 top-[84px] z-50 rounded-2xl border border-white/10 bg-[#111315] p-4 shadow-2xl sm:left-6 sm:right-6 lg:hidden">
            <nav className="flex flex-col">
              {navigation.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="border-b border-white/[0.06] px-3 py-3 text-sm text-slate-300 hover:text-cyan-300"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="https://t.me/VaultIq_support"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-3 text-sm text-slate-300 hover:text-cyan-300"
              >
                Contact support
              </a>
              <Link
                href="/connect"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-cyan-400 px-4 py-3 text-sm font-bold text-[#07100d]"
              >
                Connect wallet <ArrowUpRight size={16} />
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-20 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-24 lg:pt-24">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.055] px-3 py-1.5 text-[10px] font-semibold text-cyan-300">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            Supporting USDT on BNB Smart Chain (BEP-20) Only
          </div>

          <h1 className="max-w-[600px] text-[clamp(42px,5.4vw,68px)] font-bold leading-[1.04] tracking-[-3px]">
            Turn your crypto into access to{" "}
            <span className="text-cyan-400">credit.</span>
          </h1>

          <p className="mt-5 max-w-[520px] text-sm leading-7 text-slate-400 sm:text-[15px]">
            Explore individual and business financing possibilities backed by
            USDT on BNB Smart Chain. Connect your wallet to view your USDT
            balance and review indicative borrowing information.
          </p>

          <div className="mt-6 space-y-3">
            <div className="flex items-start gap-2.5 text-[11px] leading-5 text-slate-300">
              <Wallet size={13} className="mt-0.5 shrink-0 text-cyan-400" />
              <p>
                Connect a wallet —{" "}
                <strong className="text-slate-50">read-only</strong>, nothing is
                ever signed or moved
              </p>
            </div>
            <div className="flex items-start gap-2.5 text-[11px] leading-5 text-slate-300">
              <Scale size={13} className="mt-0.5 shrink-0 text-cyan-400" />
              <p>
                <strong className="text-slate-50">Two lending paths</strong> —
                Individual up to 1.5× balance, Business up to 3×
              </p>
            </div>
            <div className="flex items-start gap-2.5 text-[11px] leading-5 text-slate-300">
              <DollarSign size={13} className="mt-0.5 shrink-0 text-cyan-400" />
              <p>
                <strong className="text-slate-50">Your borrowing limit</strong>{" "}
                is returned by the lending service
              </p>
            </div>
            <div className="flex items-start gap-2.5 text-[11px] leading-5 text-slate-300">
              <Check size={13} className="mt-0.5 shrink-0 text-cyan-400" />
              <p>
                <strong className="text-slate-50">No upfront fees</strong> —
                rates, repayment structure and applicable terms are shown before
                confirmation
              </p>
            </div>
            <div className="flex items-start gap-2.5 text-[11px] leading-5 text-slate-300">
              <HandCoins size={13} className="mt-0.5 shrink-0 text-cyan-400" />
              <p>
                <strong className="text-slate-50">Three tranche release</strong>{" "}
                — each approved tranche is released to the same connected wallet
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/connect"
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-3 text-xs font-bold text-[#07100d] transition hover:bg-cyan-300"
            >
              Connect wallet <ArrowUpRight size={15} />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.035] px-5 py-3 text-xs font-semibold text-white transition hover:border-cyan-400/40"
            >
              How it works <ArrowRight size={15} />
            </a>
          </div>

          <div className="mt-6 space-y-2 text-[10px] leading-5 text-slate-500">
            <p className="flex items-start gap-2">
              <Lock size={11} className="mt-0.5 shrink-0" />
              Never enter a recovery phrase or private key.
            </p>
            <p className="flex items-start gap-2">
              <ShieldCheck size={11} className="mt-0.5 shrink-0" />
              Only USDT on BNB Smart Chain (BEP-20) is supported by the proposed
              wallet dashboard.
            </p>
          </div>
        </div>

        {/* Hero borrowing card */}
        {/* <div className="relative mx-auto w-full max-w-[480px] lg:ml-auto">
          <div className="absolute inset-12 rounded-full bg-cyan-500/[0.07] blur-[100px]" />

          <div className="relative rounded-xl border border-white/[0.09] bg-gradient-to-br from-[#17191c] to-[#101113] p-6 shadow-[0_25px_90px_rgba(0,0,0,0.45)] sm:p-8">
            <div className="flex items-center justify-between">
              <p className="text-[9px] font-semibold uppercase tracking-[1.5px] text-slate-500">
                Example borrowing capacity
              </p>
              <span className="text-[9px] text-slate-500">Illustrative</span>
            </div>

            <div className="mt-8 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Eligible wallet balance
              </span>
              <strong className="text-sm">$5,240</strong>
            </div>

            <p className="mt-2 border-l border-white/10 pl-3 text-[9px] text-slate-600">
              Minimum $500 in a single eligible asset
            </p>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-xs text-slate-400">Qualifying balance</span>
              <strong className="text-sm">$5,200</strong>
            </div>

            <p className="mt-2 border-l border-white/10 pl-3 text-[9px] text-slate-600">
              Example lending policy
            </p>

            <div className="mt-5 rounded-xl border border-cyan-400/20 bg-[#0b1115] p-5 shadow-[inset_3px_0_0_#22d3ee]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500">
                  Available to borrow
                </span>
                <span className="rounded-full border border-cyan-400/20 bg-cyan-400/[0.08] px-2 py-1 text-[9px] font-bold text-cyan-300">
                  5× illustrative
                </span>
              </div>
              <p className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
                $26,000
              </p>
            </div>

            <p className="mt-4 text-[9px] leading-5 text-slate-500">
              Example only. Your actual wallet balances and any lending
              eligibility must be assessed separately.
            </p>
          </div>
        </div> */}
        <div className="relative mx-auto w-full max-w-[480px] lg:ml-auto">
          <div className="absolute inset-12 rounded-full bg-cyan-500/[0.07] blur-[100px]" />

          <div className="relative rounded-xl border border-white/[0.09] bg-gradient-to-br from-[#17191c] to-[#101113] p-5 shadow-[0_25px_90px_rgba(0,0,0,0.45)] sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[9px] font-semibold uppercase tracking-[1.5px] text-slate-400 sm:text-xs">
                Example borrowing capacity
              </p>
              <span className="shrink-0 text-[10px] text-slate-400 sm:text-sm">
                Illustrative
              </span>
            </div>

            <div className="mt-8 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-300 sm:text-sm">
                Eligible wallet balance
              </span>
              <strong className="text-base sm:text-lg">$1,240</strong>
            </div>

            <p className="mt-2 border-l border-white/10 pl-3 text-[10px] leading-relaxed text-slate-400 sm:text-xs">
              Minimum $100 in eligible BEP-20 USDT
            </p>

            <div className="mt-5 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-300 sm:text-sm">
                Qualifying balance
              </span>
              <strong className="text-base sm:text-lg">$1,200</strong>
            </div>

            <p className="mt-2 border-l border-white/10 pl-3 text-[10px] leading-relaxed text-slate-400 sm:text-xs">
              1.5× lending policy
            </p>

            <div className="mt-5 rounded-xl border border-cyan-400/20 bg-[#0b1115] p-4 shadow-[inset_3px_0_0_#22d3ee] sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-slate-400 sm:text-sm">
                  Available to borrow
                </span>
                <span className="shrink-0 rounded-full border border-cyan-400/20 bg-cyan-400/[0.08] px-2.5 py-1 text-[10px] font-bold text-cyan-300 sm:text-xs">
                  1.5× · No collateral
                </span>
              </div>

              <p className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
                $1,800
              </p>
            </div>

            {/* <p className="mt-4 text-xs leading-relaxed text-slate-400 sm:text-sm">
              Example only. Your actual USDT wallet balance and any lending
              eligibility must be assessed separately.
            </p> */}
          </div>
        </div>
      </section>

      {/* Loan options */}
      <section
        id="loan-options"
        className="relative z-10 scroll-mt-24 border-t border-white/[0.06] px-5 py-20 sm:px-8 max-w-6xl mx-auto"
      >
        <div>
          <p className="text-[10px] font-bold text-cyan-300">
            — Choose your facility
          </p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            Two lending paths. One transparent flow.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
            Start with the option that matches your financing needs. Any
            facility remains subject to eligibility and lender review.
          </p>

          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {/* Individual */}
            <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#17191b] to-[#101113] p-5 sm:p-7">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-cyan-400/[0.09] px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-cyan-300">
                  Individual
                </span>
                <span className="text-3xl font-extrabold text-cyan-300">
                  1.5×
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <h3 className="text-lg font-bold">Personal liquidity</h3>
                <span className="text-[9px] text-slate-500">Balance ratio</span>
              </div>
              <p className="mt-2 text-xs leading-6 text-slate-400">
                Proposed personal borrowing structure for individuals exploring
                short-term liquidity.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2">
                {[
                  ["Minimum balance", "$100"],
                  ["Minimum loan", "$150"],
                  ["Interest rate", "10% / month"],
                  ["Duration", "14–30 days"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-lg border border-white/[0.045] bg-black/20 p-3"
                  >
                    <p className="text-[8px] uppercase tracking-wider text-slate-500">
                      {label}
                    </p>
                    <p className="mt-1 text-sm font-bold">{value}</p>
                  </div>
                ))}
                <div className="col-span-2 rounded-lg border border-white/[0.045] bg-black/20 p-3">
                  <p className="text-[8px] uppercase tracking-wider text-slate-500">
                    Proposed repayment
                  </p>
                  <p className="mt-1 text-xs font-semibold">
                    30% within 7 days; remaining balance plus accrued interest
                    by term.
                  </p>
                </div>
              </div>

              <p className="mt-4 text-[12px] leading-5 text-slate-500">
                Minimum balance is measured in eligible BEP-20 USDT. Final terms
                require confirmation.
              </p>
            </div>

            {/* Business */}
            <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#17191b] to-[#101113] p-5 sm:p-7">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-blue-400/[0.09] px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-blue-300">
                  Business
                </span>
                <span className="text-3xl font-extrabold text-blue-300">
                  3×
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <h3 className="text-lg font-bold">Operating capital</h3>
                <span className="text-[9px] text-slate-500">Balance ratio</span>
              </div>
              <p className="mt-2 text-xs leading-6 text-slate-400">
                Proposed larger financing facilities designed around business
                cash-flow requirements.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2">
                {[
                  ["Minimum balance", "$5,000"],
                  ["Minimum loan", "$15,000"],
                  ["Interest rate", "9% · 7% · 5% / mo."],
                  ["Duration", "30–90 days"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-lg border border-white/[0.045] bg-black/20 p-3"
                  >
                    <p className="text-[8px] uppercase tracking-wider text-slate-500">
                      {label}
                    </p>
                    <p className="mt-1 text-sm font-bold">{value}</p>
                  </div>
                ))}
                <div className="col-span-2 rounded-lg border border-white/[0.045] bg-black/20 p-3">
                  <p className="text-[8px] uppercase tracking-wider text-slate-500">
                    Proposed repayment
                  </p>
                  <p className="mt-1 text-xs font-semibold">
                    Weekly interest-only payments; principal due at maturity.
                  </p>
                </div>
              </div>

              <p className="mt-4 text-[12px] leading-5 text-slate-500">
                No upfront application or processing fee · Business default
                provisions are shown before confirmation.
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-cyan-400/10 bg-cyan-400/[0.035] px-4 py-3">
            <p className="text-[10px] leading-5 text-slate-400">
              <Lock size={11} className="mr-2 inline text-cyan-300" />
              No upfront payment is required to connect a wallet or view
              indicative information. Final terms must be provided before any
              financing commitment.
            </p>
          </div>
        </div>
      </section>

      {/* Rates */}
      <section
        id="rates"
        className="relative z-10 scroll-mt-24 border-t border-white/[0.06] px-5 py-20 sm:px-8 mx-auto max-w-6xl"
      >
        <div>
          <p className="text-[10px] font-bold text-cyan-300">
            — Interest & repayment
          </p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            What the rates actually mean.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
            Understand the proposed interest structure, compounding and
            repayment schedules before considering a facility.
          </p>

          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.08] bg-[#111315] p-5 sm:p-7">
              <span className="rounded-full bg-cyan-400/[0.09] px-3 py-1 text-[9px] font-bold text-cyan-300">
                INDIVIDUAL
              </span>
              <h3 className="mt-4 text-xl font-bold">10% per month</h3>
              <p className="mt-1 text-xs text-slate-500">
                Proposed rate for the individual facility.
              </p>

              <div className="mt-6 space-y-5">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    What 10% per month means
                  </p>
                  <p className="mt-2 text-xs leading-6 text-slate-300">
                    For every $100 borrowed, the base monthly interest charge
                    would be $10 before any applicable compounding.
                  </p>
                </div>
                <div className="border-t border-white/[0.06] pt-4">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    How compounding works
                  </p>
                  <p className="mt-2 text-xs leading-6 text-slate-300">
                    If interest compounds during the term, the amount due may be
                    higher than a simple-interest calculation. The exact
                    compounding method must be stated in the final agreement.
                  </p>
                </div>
                <div className="border-t border-white/[0.06] pt-4">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    Available terms
                  </p>
                  <p className="mt-2 text-xs leading-6 text-slate-300">
                    Proposed terms of 14 or 30 days.
                  </p>
                </div>
                <div className="border-t border-white/[0.06] pt-4">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    How you repay
                  </p>
                  <p className="mt-2 text-xs leading-6 text-slate-300">
                    The proposed structure calls for 30% of the total amount due
                    within the first 7 days, with the remaining balance due by
                    the end of the selected term.
                  </p>
                </div>
                <div className="border-t border-white/[0.06] pt-4">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    Minimums
                  </p>
                  <p className="mt-2 text-xs leading-6 text-slate-300">
                    $100 qualifying balance in BEP-20 USDT. Proposed minimum
                    individual loan: $150.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#111315] p-5 sm:p-7">
              <span className="rounded-full bg-blue-400/[0.09] px-3 py-1 text-[9px] font-bold text-blue-300">
                BUSINESS
              </span>
              <h3 className="mt-4 text-xl font-bold">5% – 9% per month</h3>
              <p className="mt-1 text-xs text-slate-500">
                Business pricing is subject to individual assessment.
              </p>

              <div className="mt-6 space-y-5">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    What the tiers mean
                  </p>
                  <p className="mt-2 text-xs leading-6 text-slate-300">
                    9% / month if the facility is under $100,000 <br />
                    7% / month from $100,000 to $249,999 <br /> 5% / month from
                    $250,000 and above
                    <br />
                    Larger facilities receive a lower monthly rate.
                  </p>
                </div>
                <div className="border-t border-white/[0.06] pt-4">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    Compounding and interest
                  </p>
                  <p className="mt-2 text-xs leading-6 text-slate-300">
                    Interest compounds bi-weekly (twice per month). The rate
                    above is the monthly rate; compounding means the total cost
                    over the full term is slightly higher than the headline
                    percentage.
                  </p>
                </div>
                <div className="border-t border-white/[0.06] pt-4">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    Available terms
                  </p>
                  <p className="mt-2 text-xs leading-6 text-slate-300">
                    30, 60 or 90 days.
                  </p>
                </div>
                <div className="border-t border-white/[0.06] pt-4">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    How you repay
                  </p>
                  <p className="mt-2 text-xs leading-6 text-slate-300">
                    You make weekly interest-only payments during the term. The
                    full principal is due at the end of the term you selected.
                    This keeps regular payments smaller while the principal is
                    settled at maturity.
                  </p>
                </div>
                <div className="border-t border-white/[0.06] pt-4">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    Minimums
                  </p>
                  <p className="mt-2 text-xs leading-6 text-slate-300">
                    $5,000 qualifying BEP-20 USDT balance and a proposed
                    minimum business facility of $15,000.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Worked example */}
          <div className="mt-5 rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#17191b] to-[#101113] p-5 sm:p-7">
            <span className="rounded-full bg-cyan-400/[0.09] px-3 py-1 text-[9px] font-bold text-cyan-300">
              EXAMPLE
            </span>
            <h3 className="mt-4 text-lg font-bold">
              Individual loan — $10,000 for 30 days
            </h3>
            <p className="mt-2 text-xs leading-6 text-slate-400">
              Illustrative figures using the actual 10% monthly rate with weekly
              compounding. Your live numbers appear on the review screen after
              you connect a wallet.s
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                ["Amount borrowed", "$10,000"],
                ["Illustrative interest", "≈ $1,000"],
                ["Total to repay", "≈ $11,000"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border border-white/[0.05] bg-black/20 p-4"
                >
                  <p className="text-[9px] uppercase tracking-wider text-slate-500">
                    {label}
                  </p>
                  <p className="mt-2 text-lg font-bold">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/[0.05] bg-black/20 p-4">
                <p className="text-[12px] font-bold uppercase tracking-wider text-cyan-300">
                  Day 7
                </p>
                <p className="mt-2 text-xs leading-6 text-slate-300">
                  Pay 30% of the total due — about $3,300.
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.05] bg-black/20 p-4">
                <p className="text-[12px] font-bold uppercase tracking-wider text-cyan-300">
                  Day 30
                </p>
                <p className="mt-2 text-xs leading-6 text-slate-300">
                  Pay the remaining balance — about $7,700 (the rest of the principal plus remaining interest).
                </p>
              </div>
            </div>

            <p className="mt-3 text-[12px] leading-6 text-slate-400">
              On a 14-day term the same $10,000 would cost roughly $500 in interest (total ≈ $10,500), because less time means less compounding. Business facilities use the same style of calculation with their own tiered rate and bi-weekly compounding; the exact interest and weekly interest-only amounts are shown before you confirm.
            </p>
          </div>

          <div className="mt-5 rounded-xl border border-cyan-400/10 bg-cyan-400/[0.035] px-4 py-3">
            <p className="text-[10px] leading-5 text-slate-400">
              <CircleExclamationPoint size={12} className="mr-2 inline text-cyan-300" />
              <span className="text-cyan-300">Final numbers before confirmation</span>. The review screen calculates your exact interest, total due, and payment dates from the live rate and the term you select. Nothing is charged until you approve the request. No upfront fees.
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="relative z-10 scroll-mt-24 border-t border-white/[0.06] px-5 py-20 sm:px-8 mx-auto max-w-6xl"
      >
        <div>
          <p className="text-[10px] font-bold text-cyan-300">— How it works</p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            One clear path from wallet to credit.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
            Wallet data is read from the connected account. Your selected facility determines the minimum balance, borrowing multiple and repayment model; nothing is signed during connection.
          </p>

          <div className="mt-8 border-t border-white/[0.07]">
            {[
              {
                number: "1",
                title: "Connect your wallet",
                description:
                  "Connect read-only through WalletConnect. We use your public wallet data to calculate eligibility; no recovery phrase or private key is ever requested",
              },
              {
                number: "2",
                title: "Choose your loan type",
                description:
                  "Pick the facility that fits your needs: Individual for personal borrowing or Business for larger operating cash-flow needs.",
              },
              {
                number: "3",
                title: "See your indicative capacity",
                description:
                  "Your supported BEP-20 USDT balance on the BNB Smart Chain network is valued in USD and tested against the selected facility's minimum — $100 for individual borrowing, $5,000 for business.",
              },
              {
                number: "4",
                title: "Review the economics",
                description:
                  "See the rate, compounding cadence, term, repayment schedule, late/default provisions and the full amount due before you confirm.",
              },
              {
                number: "5",
                title: "Submit an enquiry for review",
                description:
                  "After the engine calculates the three exact release amounts, approve tranche 1 and tranche 2. Each approved release goes to the same connected wallet.",
              },
            ].map((step) => (
              <div
                key={step.number}
                className="grid gap-3 border-b border-white/[0.07] py-6 sm:grid-cols-[34px_1fr] sm:gap-5"
              >
                <span className="text-sm font-bold text-cyan-300">
                  {step.number}
                </span>
                <div>
                  <h3 className="text-sm font-bold">{step.title}</h3>
                  <p className="mt-2 max-w-2xl text-xs leading-6 text-slate-400">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Borrowing capacity */}
      <section
        id="calculator"
        className="relative z-10 scroll-mt-24 border-t border-white/[0.06] px-5 py-20 sm:px-8 mx-auto max-w-6xl"
      >
        <div>
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              See how your borrowing capacity is calculated.
            </h2>
            <p className="mt-3 text-xs leading-6 text-slate-400">
              Adjust the illustrative figures to explore how a proposed
              borrowing ratio affects the estimated amount.
            </p>
          </div>

          <div className="mt-8 grid gap-8 rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#101b1b] via-[#141719] to-[#17191b] p-5 sm:p-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => changeLoanType("individual")}
                  className={`rounded-lg border p-3 text-left transition ${
                    isIndividual
                      ? "border-cyan-400/40 bg-cyan-400/[0.08]"
                      : "border-white/[0.07] bg-black/20"
                  }`}
                >
                  <span className="text-[9px] text-slate-500">FACILITY</span>
                  <span className="mt-1 block text-sm font-bold">
                    Individual
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => changeLoanType("business")}
                  className={`rounded-lg border p-3 text-left transition ${
                    !isIndividual
                      ? "border-cyan-400/40 bg-cyan-400/[0.08]"
                      : "border-white/[0.07] bg-black/20"
                  }`}
                >
                  <span className="text-[9px] text-slate-500">FACILITY</span>
                  <span className="mt-1 block text-sm font-bold">Business</span>
                </button>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/[0.06] bg-black/20 p-4">
                  <p className="text-[9px] uppercase tracking-wider text-slate-500">
                    Qualifying balance
                  </p>
                  <p className="mt-2 text-xl font-bold text-cyan-300">
                    {formatUSD(collateral)}
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-black/20 p-4">
                  <p className="text-[9px] uppercase tracking-wider text-slate-500">
                    Available to borrow
                  </p>
                  <p className="mt-2 text-xl font-bold text-cyan-300">
                    {formatUSD(estimatedLoan)}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="capacity"
                    className="text-xs font-semibold text-slate-300"
                  >
                    Illustrative USDT balance
                  </label>
                  <strong className="text-sm">{formatUSD(collateral)}</strong>
                </div>
                <input
                  id="capacity"
                  type="range"
                  min={minimumCollateral}
                  max={isIndividual ? 50000 : 250000}
                  step={isIndividual ? 100 : 1000}
                  value={collateral}
                  onChange={(event) =>
                    setCollateral(Number(event.target.value))
                  }
                  className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-700 accent-cyan-400"
                />
                <div className="mt-2 flex justify-between text-[9px] text-slate-500">
                  <span>{formatUSD(minimumCollateral)}</span>
                  <span>{formatUSD(isIndividual ? 50000 : 250000)}</span>
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-cyan-400/40 bg-cyan-400/[0.08] p-4">
                <p className="text-[12px] leading-6 text-slate-400">
                  <span className="text-cyan-300">Approved funds are released immediately.</span> The figures above are illustrative; your live limit appears after wallet connection.
                </p>
              </div>
              <div className="mt-6 rounded-xl border border-white/[0.06] bg-black/20 p-4">
                <p className="text-[12px] leading-6 text-slate-400">
                  <Lock size={11} className="mr-2 inline text-cyan-300" />
                  Example: {formatUSD(collateral)} qualifying USDT balance ×{" "}
                  {multiplier} = {formatUSD(estimatedLoan)} illustrative
                  capacity. Actual eligibility is determined by the lender.
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl border border-white/[0.06] bg-black/20 p-7 text-center">
              <div
                className="flex h-48 w-48 items-center justify-center rounded-full"
                style={{
                  background: `conic-gradient(#22d3ee ${
                    multiplier === 1.5 ? 72 : 84
                  }%, #34383b 0)`,
                }}
              >
                <div className="flex h-40 w-40 flex-col items-center justify-center rounded-full bg-[#111516]">
                  <span className="text-4xl font-bold text-cyan-300">
                    {multiplier}×
                  </span>
                  <span className="mt-1 text-[9px] text-slate-400">
                    illustrative multiplier
                  </span>
                </div>
              </div>
              <p className="mt-5 text-[9px] leading-5 text-slate-500">
                Illustrative borrowing ratio. Not a loan approval or commitment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Security */}
      <section
        id="security"
        className="relative z-10 scroll-mt-24 border-t border-white/[0.06] px-5 py-20 sm:px-8 mx-auto max-w-6xl"
      >
        <div>
          <p className="text-[10px] font-bold text-cyan-300">— Security</p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            We never ask for your keys.
          </h2>
          <p className="mt-3 max-w-xl text-xs leading-6 text-slate-400">
            Wallet connection is intended for read-only USDT balance information
            on BNB Smart Chain. Here is what that means.
          </p>

          <div className="mt-8 grid gap-7 border-t border-white/[0.07] pt-7 md:grid-cols-3">
            {[
              {
                icon: EyeOff,
                title: "No seed phrase",
                description:
                  "Never provide your recovery phrase to Vaultiq, support staff or any website claiming to represent the platform.",
              },
              {
                icon: Lock,
                title: "No private keys",
                description:
                  "Your private keys remain under your control. A read-only balance check does not require you to share them.",
              },
              {
                icon: ShieldCheck,
                title: "Read-only dashboard",
                description:
                  "The dashboard is designed to display your public BEP-20 USDT wallet balance, not to sign or execute transactions.",
              },
            ].map((item) => (
              <div key={item.title}>
                <item.icon size={19} className="text-cyan-300" />
                <h3 className="mt-4 text-sm font-bold">{item.title}</h3>
                <p className="mt-2 text-xs leading-6 text-slate-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        className="relative z-10 scroll-mt-24 border-t border-white/[0.06] px-5 py-20 sm:px-8 mx-auto max-w-6xl"
      >
        <div>
          <p className="text-[10px] font-bold text-cyan-300">— FAQ</p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            Questions, answered plainly.
          </h2>

          <div className="mt-8 max-w-3xl">
            {faqs.map((faq, index) => (
              <div key={faq.question} className="border-b border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  aria-expanded={openFaq === index}
                  className="flex w-full items-center justify-between gap-5 py-5 text-left"
                >
                  <span className="text-xs font-semibold text-slate-200 sm:text-sm">
                    {faq.question}
                  </span>
                  <ChevronDown
                    size={15}
                    className={`shrink-0 text-slate-500 transition-transform ${
                      openFaq === index ? "rotate-180 text-cyan-300" : ""
                    }`}
                  />
                </button>
                {openFaq === index && (
                  <p className="max-w-2xl pb-5 pr-8 text-xs leading-6 text-slate-400">
                    {faq.answer}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-10 px-5 py-16 sm:px-8 mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#14191b] via-[#17191b] to-[#111315] px-6 py-16 text-center sm:px-12">
          <div className="absolute left-1/2 top-0 h-64 w-96 -translate-x-1/2 rounded-full bg-cyan-400/[0.07] blur-[100px]" />
          <div className="relative mx-auto max-w-xl">
            <p className="text-[10px] font-bold uppercase tracking-[2px] text-cyan-300">
              Explore Vaultiq
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              See what your wallet could qualify for.
            </h2>
            <p className="mt-4 text-xs leading-6 text-slate-400">
              Connect your wallet to view your supported BEP-20 USDT balance and
              indicative lending information. Connecting does not commit you to
              a loan.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/connect"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-400 px-6 py-3 text-xs font-bold text-[#07100d] transition hover:bg-cyan-300"
              >
                Connect wallet <ArrowUpRight size={15} />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-6 py-3 text-xs font-semibold transition hover:bg-white/[0.08]"
              >
                How it works <ArrowRight size={15} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Support */}
      <section className="relative z-10 px-5 pb-10 sm:px-8 mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-white/[0.08] bg-[#111315] p-5 sm:flex-row sm:items-center sm:px-7">
          <div>
            <h3 className="text-sm font-bold">Still have a question?</h3>
            <p className="mt-1 text-xs text-slate-400">
              Contact our support team if you need help understanding the
              platform or proposed lending information.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="https://t.me/VaultIq_support"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-[10px] font-bold text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-300"
            >
              <MessageCircle size={13} /> Contact support
            </a>
            <a
              href="https://t.me/VaultIq_support"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-400/10 px-4 py-2.5 text-[10px] font-bold text-cyan-300 transition hover:bg-cyan-400/20"
            >
              <Headphones size={13} /> Official Telegram
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.07] bg-[#050607] px-5 py-12 sm:px-8 mx-auto max-w-7xl">
        <div>
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
            <div className="max-w-sm">
              <Link href="/" className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-cyan-400/50 bg-cyan-400/[0.08] text-lg font-bold text-cyan-300">
                  V
                </div>
                <span className="text-lg font-extrabold">
                  Vault<span className="text-cyan-400">iq</span>
                </span>
              </Link>
              <p className="mt-4 text-xs leading-6 text-slate-500">
                Unlock liquidity. Unlock potential. Explore USDT-backed lending
                possibilities on BNB Smart Chain with Vaultiq.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-12">
              <div>
                <h4 className="text-xs font-bold">Explore</h4>
                <div className="mt-4 flex flex-col gap-3 text-[10px] text-slate-500">
                  <a href="#loan-options" className="hover:text-cyan-300">
                    Loan options
                  </a>
                  <a href="#rates" className="hover:text-cyan-300">
                    Rates
                  </a>
                  <a href="#how-it-works" className="hover:text-cyan-300">
                    How it works
                  </a>
                  <Link href="/dashboard" className="hover:text-cyan-300">
                    Dashboard
                  </Link>
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold">Support</h4>
                <div className="mt-4 flex flex-col gap-3 text-[10px] text-slate-500">
                  <a
                    href="https://t.me/VaultIq_support"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-cyan-300"
                  >
                    Telegram
                  </a>
                  <a href="#security" className="hover:text-cyan-300">
                    Security
                  </a>
                  <a href="#faq" className="hover:text-cyan-300">
                    FAQ
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-3 border-t border-white/[0.07] pt-6 text-[9px] text-slate-600 sm:flex-row">
            <p>© {new Date().getFullYear()} Vaultiq. All rights reserved.</p>
            <p>Digital asset-backed lending concept.</p>
          </div>
        </div>
      </footer>

      {/* Floating support shortcut */}
      <a
        href="https://t.me/VaultIq_support"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact Vaultiq support"
        className="fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-full border border-white/10 bg-[#17191b] px-4 py-3 text-xs font-semibold shadow-2xl transition hover:border-cyan-400/40 hover:text-cyan-300"
      >
        <Headphones size={16} className="text-cyan-300" />
        Support
        <span className="h-2 w-2 rounded-full bg-cyan-400" />
      </a>
    </main>
  );
}

// "use client";

// import { useEffect, useState } from "react";
// import {
//   useAppKit,
//   useAppKitAccount,
//   useAppKitNetwork,
// } from "@reown/appkit/react";
// import { formatUnits, type Address } from "viem";
// import { useDisconnect, useReadContract } from "wagmi";
// import { bsc } from "@reown/appkit/networks";
// import { projectId } from "@/config";
// import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import {
//   loanRequestSchema,
//   type LoanRequestFormValues,
// } from "@/lib/loan-request-schema";
// import { toast } from "sonner";
// import Link from "next/link";
// import CollateralDeposit from "./CollateralDeposit";

// const money = (n: number): string =>
//   `${Math.round(n).toLocaleString("en-US")} USDT`;

// const BSC_CHAIN_ID = 56;

// const USDT_ADDRESS = "0x55d398326f99059fF775485246999027B3197955" as const;

// const USDT_ABI = [
//   {
//     type: "function",
//     name: "balanceOf",
//     stateMutability: "view",
//     inputs: [
//       {
//         name: "account",
//         type: "address",
//       },
//     ],
//     outputs: [
//       {
//         name: "",
//         type: "uint256",
//       },
//     ],
//   },
// ] as const;

// const LOAN_MULTIPLIER = 3;
// const MINIMUM_USDT = 100;

// const formatTokenAmount = (amount: number): string =>
//   new Intl.NumberFormat("en-US", {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 4,
//   }).format(amount);

// const TELEGRAM_SUPPORT_URL =
//   process.env.NEXT_PUBLIC_TELEGRAM_SUPPORT_URL ??
//   "https://t.me/YourOfficialTelegram";

// export default function LandingPage() {
//   const [collateral, setCollateral] = useState<number>(1000);
//   const [months, setMonths] = useState<number>(1);
//   const [walletOpen, setWalletOpen] = useState<boolean>(false);
//   const [walletStatus, setWalletStatus] = useState<string>(
//     "Choose one of the supported wallets to connect securely.",
//   );

//   const [supportOpen, setSupportOpen] = useState<boolean>(false);
//   const [supportMessage, setSupportMessage] = useState<string>("");
//   const [supportSuccess, setSupportSuccess] = useState<boolean>(false);

//   const { open } = useAppKit();
//   const { address, isConnected } = useAppKitAccount();
//   const { caipNetwork, chainId, switchNetwork } = useAppKitNetwork();
//   const { disconnect } = useDisconnect();

//   const {
//     data: usdtBalanceRaw,
//     isLoading: isBalanceLoading,
//     isError: isBalanceError,
//   } = useReadContract({
//     address: USDT_ADDRESS,
//     abi: USDT_ABI,
//     functionName: "balanceOf",
//     args: address ? [address as Address] : undefined,
//     chainId: BSC_CHAIN_ID,
//     query: {
//       enabled:
//         isConnected && Boolean(address) && Number(chainId) === BSC_CHAIN_ID,
//       refetchInterval: 15_000,
//     },
//   });

//   const usdtBalance = usdtBalanceRaw
//     ? Number(formatUnits(usdtBalanceRaw, 18))
//     : 0;

//   const availableLoan = usdtBalance * LOAN_MULTIPLIER;
//   const isEligible = usdtBalance >= MINIMUM_USDT;

//   const shortAddress = address
//     ? `${address.slice(0, 6)}…${address.slice(-4)}`
//     : "";

//   const loan = collateral * 3;
//   const monthlyInterest = loan * 0.05;
//   const totalInterest = monthlyInterest * months;

//   const isWrongNetwork = isConnected && Number(chainId) !== BSC_CHAIN_ID;

//   useEffect(() => {
//     if (!walletOpen) return;

//     const onKey = (event: KeyboardEvent): void => {
//       if (event.key === "Escape") setWalletOpen(false);
//     };

//     document.addEventListener("keydown", onKey);

//     return () => {
//       document.removeEventListener("keydown", onKey);
//     };
//   }, [walletOpen]);

//   useEffect(() => {
//     if (isConnected && address) {
//       setWalletStatus(
//         `Connected: ${shortAddress}${
//           caipNetwork?.name ? ` · ${caipNetwork.name}` : ""
//         }${
//           Number(chainId) !== BSC_CHAIN_ID
//             ? " · Switch to BNB Smart Chain to continue"
//             : ""
//         }`,
//       );

//       setWalletOpen(false);
//     }
//   }, [isConnected, address, caipNetwork?.name, chainId, shortAddress]);

//   const connect = async (): Promise<void> => {
//     if (!projectId) {
//       setWalletStatus(
//         "Setup required: add your Reown Project ID to .env.local and restart the development server.",
//       );
//       return;
//     }

//     setWalletStatus("Opening the complete WalletConnect wallet directory…");

//     try {
//       await open({ view: "Connect" });
//     } catch (error: unknown) {
//       setWalletStatus(
//         error instanceof Error
//           ? error.message
//           : "Unable to open the wallet connection window.",
//       );
//     }
//   };

//   const handleWalletAction = (): void => {
//     if (!isConnected) {
//       setWalletOpen(true);
//     } else if (isWrongNetwork) {
//       void switchNetwork(bsc);
//     } else {
//       disconnect();
//     }
//   };

//   const {
//     register,
//     handleSubmit,
//     reset,
//     formState: { errors, isSubmitting },
//   } = useForm<LoanRequestFormValues>({
//     resolver: zodResolver(loanRequestSchema),
//     defaultValues: {
//       username: "",
//       amount: "",
//       email: "",
//       phone: "",
//     },
//   });

//   const handleLoanRequest = async (
//     values: LoanRequestFormValues,
//   ): Promise<void> => {
//     setSupportMessage("");
//     setSupportSuccess(false);

//     try {
//       const response = await fetch("/api/loan-request", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify(values),
//       });

//       const result: { message?: string } = await response.json();

//       if (!response.ok) {
//         throw new Error(
//           result.message ?? "Unable to submit your enquiry. Please try again.",
//         );
//       }

//       setSupportSuccess(true);
//       // setSupportMessage(
//       //   "Your enquiry has been received. Our loan team will contact you using the details provided.",
//       // );
//       toast.success("Loan enquiry submitted successfully!", {
//         description: "Our loan team will contact you shortly.",
//         duration: 6000,
//       });
//       setSupportOpen(false);

//       reset();
//     } catch (error: unknown) {
//       setSupportSuccess(false);
//       setSupportMessage(
//         error instanceof Error
//           ? error.message
//           : "Something went wrong. Please try again.",
//       );
//     }
//   };

//   return (
//     <>
//       {/* NAVIGATION */}
//       <header className="wrap nav" id="home">
//         <a className="brand" href="#home">
//           <span className="mark">V</span>Vault<span>iq</span>
//         </a>

//         <nav className="links">
//           <a href="#how">How it works</a>
//           <a href="#loans">Loan terms</a>
//           <a href="#calculator">Calculator</a>
//           <a href="#security">Security</a>
//           <a href="#support">Support</a>
//         </nav>

//         {/* <button className="navbtn" onClick={handleWalletAction}>
//           {isConnected
//             ? isWrongNetwork
//               ? "Switch to BSC"
//               : shortAddress
//             : "Connect wallet"}
//         </button> */}
//         <button className="btn navbtn" onClick={() => setSupportOpen(true)}>
//           Contact Support
//         </button>
//       </header>

//       <main>
//         {/* HERO */}
//         {/* <section className="wrap hero">
//           <div>
//             <div className="eyebrow">USDT-backed lending · BNB Smart Chain</div>

//             <h1>
//               Unlock liquidity.
//               <br />
//               <em>Backed by USDT.</em>
//             </h1>

//             <p className="lead">
//               Vaultiq is a proposed USDT lending platform. Connect a compatible
//               wallet to view your public address and active BNB Smart Chain
//               session. Token-balance checks and loan eligibility are not enabled
//               in this prototype. Collateral must be separately deposited into an
//               approved escrow arrangement before any loan can be released.
//             </p>

//             <div className="actions">
//               <button className="btn" onClick={() => setWalletOpen(true)}>
//                 Connect wallet
//               </button>

//               <a className="btn secondary" href="#calculator">
//                 Calculate a loan&nbsp; →
//               </a>
//             </div>

//             <div className="tiny">
//               USDT-focused · BNB Smart Chain target network · 5% monthly
//               interest
//             </div>

//             <div className="trust">
//               <span>Transparent pricing</span>
//               <span>Collateral tracking</span>
//               <span>Risk disclosures</span>
//             </div>
//           </div>

//           <div className="visual">
//             <div className="float f1">
//               COLLATERAL ASSET
//               <strong>USDT · BSC</strong>
//             </div>

//             <div className="orb">
//               <div className="coin">USDT</div>
//             </div>

//             <div className="float f2">
//               VAULTIQ
//               <strong>Digital asset lending</strong>
//             </div>
//           </div>
//         </section> */}

//         {/* HERO */}
//         <section className="wrap hero">
//           <div>
//             {!isConnected ? (
//               <>
//                 <div className="eyebrow">
//                   USDT-backed lending · BNB Smart Chain
//                 </div>

//                 <h1>
//                   Unlock liquidity.
//                   <br />
//                   <em>Backed by USDT.</em>
//                 </h1>

//                 <p className="lead">
//                   Access up to 100,000 USDT in crypto-backed loans. No staking
//                   required. Connect your wallet, explore your borrowing power,
//                   and experience smarter lending with security and control at
//                   the forefront.
//                 </p>

//                 <div className="actions">
//                   <button className="btn" onClick={() => setWalletOpen(true)}>
//                     Connect wallet
//                   </button>

//                   <a className="btn secondary" href="#calculator">
//                     Calculate a loan&nbsp; →
//                   </a>
//                 </div>

//                 <div className="tiny">
//                   USDT-focused · BNB Smart Chain · 5% monthly interest
//                 </div>

//                 <div className="trust">
//                   <span>Transparent pricing</span>
//                   <span>Collateral tracking</span>
//                   <span>Risk disclosures</span>
//                 </div>
//               </>
//             ) : (
//               <>
//                 <div className="eyebrow">Vaultiq · Your lending dashboard</div>

//                 {isWrongNetwork ? (
//                   <div className="card topgap">
//                     <div className="eyebrow">Network required</div>
//                     <h3>Switch to BNB Smart Chain</h3>
//                     <p>
//                       Your wallet is connected, but you need to switch networks
//                       to retrieve your USDT balance.
//                     </p>

//                     <button
//                       className="btn"
//                       onClick={() => void switchNetwork(bsc)}
//                     >
//                       Switch network
//                     </button>
//                   </div>
//                 ) : isBalanceLoading ? (
//                   <div className="card topgap">
//                     <h3>Checking your wallet balance...</h3>
//                     <p>
//                       Please wait while we retrieve your USDT balance from BNB
//                       Smart Chain.
//                     </p>
//                   </div>
//                 ) : isBalanceError ? (
//                   <div className="card topgap">
//                     <h3>Unable to retrieve balance</h3>
//                     <p>
//                       We couldn't verify your USDT balance. Please try again
//                       shortly.
//                     </p>
//                   </div>
//                 ) : isEligible ? (
//                   <>
//                     <h1>
//                       Good News.
//                       <br />
//                       <em>
//                         You are eligible for upto {formatTokenAmount(availableLoan)}{" "}
//                         USDT
//                       </em>
//                     </h1>

//                     <p className="lead">
//                       Your wallet has been preapproved for a 3 months loan of{" "}
//                       {formatTokenAmount(availableLoan)} USDT at 5% monthly
//                       interest. Your detailed loan offer is as shown below. You
//                       can now proceed to accept your full eligible loan or adjust loan amount.
//                     </p>

//                     <div className="collateral-deposit-mobile">
//                       <CollateralDeposit
//                         onOpenSupport={() => setSupportOpen(true)}
//                       />
//                     </div>
//                   </>
//                 ) : (
//                   <>
//                     <h1>
//                       We're Sorry.
//                       <br />
//                       <em>Wallet Isn't Eligible Yet.</em>
//                     </h1>

//                     <p className="lead">
//                       Your current wallet balance is{" "}
//                       {formatTokenAmount(usdtBalance)} USDT. You need at least
//                       100 USDT in your BNB Smart Chain wallet to qualify for a
//                       VaultIQ loan. Please add USDT to meet the minimum
//                       collateral requirement or contact our support team.
//                     </p>

//                     <div className="collateral-deposit-mobile">
//                       <CollateralDeposit
//                         onOpenSupport={() => setSupportOpen(true)}
//                       />
//                     </div>
//                   </>
//                 )}

//                 <div className="tiny topgap">
//                   Connected wallet: {shortAddress}
//                 </div>

//                 <div className="actions">
//                   <a className="btn secondary" href="#loans">
//                     View loan terms →
//                   </a>

//                   <a className="btn secondary" href="#calculator">
//                     Loan calculator →
//                   </a>
//                 </div>
//               </>

//               // <>
//               //   <div className="eyebrow">Vaultiq · Your lending dashboard</div>

//               //   {!isWrongNetwork &&
//               //   !isBalanceLoading &&
//               //   !isBalanceError &&
//               //   usdtBalance > 0 ? (
//               //     <>
//               //       <h1>
//               //         Good News.
//               //         <br />
//               //         <em>
//               //           You are eligible for {formatTokenAmount(availableLoan)}{" "}
//               //           USDT
//               //         </em>
//               //       </h1>

//               //       <p className="lead">
//               //         Your wallet has been preapproved for a 3 months loan of{" "}
//               //         {formatTokenAmount(availableLoan)} USDT at 5% monthly
//               //         interest. Your detailed loan receipt is shown below. You
//               //         can now proceed to accept your loan.
//               //       </p>
//               //       <div className="collateral-deposit-mobile">
//               //         <CollateralDeposit
//               //           onOpenSupport={() => setSupportOpen(true)}
//               //         />
//               //       </div>
//               //     </>
//               //   ) : !isWrongNetwork &&
//               //     !isBalanceLoading &&
//               //     !isBalanceError &&
//               //     usdtBalance === 0 ? (
//               //     <>
//               //       <h1>
//               //         We're Sorry.
//               //         <br />
//               //         <em>Your Account Isn't Eligible Yet.</em>
//               //       </h1>

//               //       <p className="lead">
//               //         After a careful review of your account, VaultIQ has
//               //         determined that your account is not eligible for a loan at
//               //         this time. Kindly contact our official support team to
//               //         review your application.
//               //       </p>
//               //       <div className="collateral-deposit-mobile">
//               //         <CollateralDeposit
//               //           onOpenSupport={() => setSupportOpen(true)}
//               //         />
//               //       </div>
//               //     </>
//               //   ) : (
//               //     <>
//               //       <h1>
//               //         We're Sorry.
//               //         <br />
//               //         <em>Your Account Isn't Eligible Yet.</em>
//               //       </h1>

//               //       <p className="lead">
//               //         After a careful review of your account, VaultIQ has
//               //         determined that your account is not eligible for a loan at
//               //         this time. Kindly contact our official support team to
//               //         review your application.
//               //       </p>
//               //     </>
//               //   )}

//               //   {isWrongNetwork ? (
//               //     <div className="card topgap">
//               //       <div className="eyebrow">Network required</div>
//               //       <h3>Switch to BNB Smart Chain</h3>
//               //       <p>
//               //         Your wallet is connected, but you need to switch networks
//               //         to retrieve your USDT balance.
//               //       </p>

//               //       <button
//               //         className="btn"
//               //         onClick={() => void switchNetwork(bsc)}
//               //       >
//               //         Switch network
//               //       </button>
//               //     </div>
//               //   ) : isBalanceLoading ? (
//               //     <div className="card topgap">
//               //       <h3>Loading your wallet balance...</h3>
//               //       <p>Retrieving your USDT balance from BNB Smart Chain.</p>
//               //     </div>
//               //   ) : isBalanceError ? (
//               //     <div className="card topgap">
//               //       <h3>Unable to retrieve balance</h3>
//               //       <p>
//               //         We couldn't read your USDT balance. Please try again
//               //         shortly.
//               //       </p>
//               //     </div>
//               //   ) : (
//               //     <>
//               //       <div className="grid3 topgap">
//               //         <article className="card">
//               //           <div className="eyebrow">Wallet balance</div>
//               //           <h2>{formatTokenAmount(usdtBalance)} USDT</h2>
//               //           <p>Your current USDT wallet balance.</p>
//               //         </article>

//               //         <article className="card">
//               //           <div className="eyebrow">Collateral value</div>
//               //           <h2>${formatTokenAmount(usdtBalance)}</h2>
//               //           <p>Indicative value assuming 1 USDT = $1.</p>
//               //         </article>

//               //         <article className="card">
//               //           <div className="eyebrow">Potential loan</div>
//               //           <h2>{formatTokenAmount(availableLoan)} USDT</h2>
//               //           <p>Illustrative amount at 3× collateral.</p>
//               //         </article>
//               //       </div>

//               //       {usdtBalance === 0 ? (
//               //         <div className="risk topgap">
//               //           <strong>No USDT detected.</strong>
//               //           Your connected wallet currently has no USDT on BNB Smart
//               //           Chain. Add USDT to your wallet to see your estimated
//               //           borrowing capacity.
//               //         </div>
//               //       ) : (
//               //         <div className="risk topgap">
//               //           <strong>Your borrowing estimate is ready.</strong>
//               //           Based on your wallet balance, your illustrative
//               //           borrowing capacity is {formatTokenAmount(
//               //             availableLoan,
//               //           )}{" "}
//               //           USDT. Actual borrowing requires collateral deposit,
//               //           eligibility checks and approval.
//               //         </div>
//               //       )}
//               //     </>
//               //   )}

//               //   <div className="tiny topgap">
//               //     Connected wallet: {shortAddress}
//               //   </div>

//               //   <div className="actions">
//               //     <a className="btn secondary" href="#loans">
//               //       View loan terms →
//               //     </a>

//               //     <a className="btn secondary" href="#calculator">
//               //       Loan calculator →
//               //     </a>
//               //   </div>
//               // </>
//             )}
//           </div>

//           {isConnected && !isWrongNetwork && (
//             <div className="collateral-deposit-desktop">
//               <CollateralDeposit onOpenSupport={() => setSupportOpen(true)} />
//             </div>
//           )}
//           {!isConnected && (
//             <div className="visual">
//               <div className="float f1">
//                 COLLATERAL ASSET
//                 <strong>USDT · BSC</strong>
//               </div>

//               <div className="orb">
//                 <div className="coin">USDT</div>
//               </div>

//               <div className="float f2">
//                 VAULTIQ
//                 <strong>Digital asset lending</strong>
//               </div>
//             </div>
//           )}
//         </section>

//         {/* RISK DISCLOSURE */}
//         <section className="wrap section compact">
//           <div className="risk danger">
//             <strong>Important lending disclosure:</strong> Our minimum loan
//             amount is <strong>300 USDT</strong>, with a fixed repayment term of
//             3 months and an interest rate of 5% per month.
//           </div>
//         </section>

//         {/* LOAN PRODUCT */}
//         <section className="section" id="loans">
//           <div className="wrap">
//             <div className="sectionhead">
//               <div className="eyebrow">Vaultiq loan product</div>
//               <h2>One asset. Clear loan terms.</h2>
//               <p>
//                 Vaultiq is designed around USDT collateral and USDT disbursement
//                 on a BSC network, subject to token verification, eligibility and
//                 regulatory approval.
//               </p>
//             </div>

//             <div className="grid3">
//               <article className="card">
//                 <div className="ico">₮</div>
//                 <h3>USDT only</h3>
//                 <p>
//                   Borrowing and collateral are denominated in USDT. The initial
//                   network target is BNB Smart Chain, subject to approval of the
//                   exact token contract.
//                 </p>
//               </article>

//               <article className="card">
//                 <div className="ico">3×</div>
//                 <h3>Up to 3× loan ratio</h3>
//                 <p>
//                   The maximum loan is three times the accepted collateral value.
//                   Loans are disburesd in USDT after collateral is deposited and
//                   verified in an approved escrow arrangement.
//                 </p>
//               </article>

//               <article className="card">
//                 <div className="ico">5%</div>
//                 <h3>5% monthly interest</h3>
//                 <p>Illustrative simple interest of 5% per month.</p>
//               </article>
//             </div>
//           </div>
//         </section>

//         {/* CALCULATOR */}
//         <section className="section" id="calculator">
//           <div className="wrap">
//             <div className="sectionhead">
//               <div className="eyebrow">Plan before you borrow</div>
//               <h2>USDT loan calculator.</h2>
//               <p>
//                 Estimate the proposed loan amount and simple monthly interest.
//                 This is an illustration, not a loan offer or approval.
//               </p>
//             </div>

//             <div className="calcwrap">
//               <div className="calc">
//                 <div className="field">
//                   <label htmlFor="collateral">
//                     USDT collateral amount
//                     <strong>{money(collateral)}</strong>
//                   </label>

//                   <input
//                     id="collateral"
//                     type="range"
//                     min="50"
//                     max="100000"
//                     step="50"
//                     value={collateral}
//                     onChange={(event) =>
//                       setCollateral(Number(event.currentTarget.value))
//                     }
//                   />
//                 </div>

//                 <div className="field">
//                   <label htmlFor="months">
//                     Loan duration
//                     <strong>
//                       {months} {months === 1 ? "month" : "months"}
//                     </strong>
//                   </label>

//                   <input
//                     id="months"
//                     type="range"
//                     min="1"
//                     max="12"
//                     step="1"
//                     value={months}
//                     onChange={(event) =>
//                       setMonths(Number(event.currentTarget.value))
//                     }
//                   />
//                 </div>

//                 <p className="tiny">
//                   The calculator assumes a 3× loan-to-collateral ratio and 5%
//                   simple interest per month. Actual limits may be lower
//                   following credit and compliance checks.
//                 </p>
//               </div>

//               <div className="result">
//                 <div className="eyebrow">Illustrative loan amount</div>

//                 <div className="amount">{money(loan)}</div>

//                 <p className="sub">Calculated at 3× the collateral amount.</p>

//                 <div className="resultrow">
//                   <span>Collateral deposited</span>
//                   <strong>{money(collateral)}</strong>
//                 </div>

//                 <div className="resultrow">
//                   <span>Monthly interest</span>
//                   <strong>{money(monthlyInterest)}</strong>
//                 </div>

//                 <div className="resultrow">
//                   <span>Total interest</span>
//                   <strong>{money(totalInterest)}</strong>
//                 </div>

//                 <div className="resultrow">
//                   <span>Total repayment</span>
//                   <strong>{money(loan + totalInterest)}</strong>
//                 </div>

//                 <div className="resultrow">
//                   <span>Uncovered principal if collateral fully recovered</span>
//                   <strong>{money(Math.max(0, loan - collateral))}</strong>
//                 </div>

//                 <button
//                   className="btn full"
//                   onClick={() => setWalletOpen(true)}
//                 >
//                   Connect wallet to preview
//                 </button>
//               </div>
//             </div>
//           </div>
//         </section>

//         {/* HOW IT WORKS */}
//         <section className="section" id="how">
//           <div className="wrap">
//             <div className="sectionhead">
//               <div className="eyebrow">A transparent journey</div>
//               <h2>Get Loan in 3 Easy Steps.</h2>
//               <p>
//                 Connecting a wallet does not lock, transfer or pledge funds.
//                 Collateral security requires a separate, explicit and verified
//                 transaction.
//               </p>
//             </div>

//             <div className="steps">
//               <div className="step">
//                 <b>01 · Connect wallet</b>
//                 <p>
//                   Connect a compatible wallet on BNB Smart Chain and review the
//                   connected public address and active network.
//                 </p>
//               </div>

//               <div className="step">
//                 <b>02 · Check eligibility</b>
//                 <p>
//                   Vaultiq reads and evaluates the approved token balance and
//                   calculates loan offer for you. Wallet balance alone is not
//                   loan approval.
//                 </p>
//               </div>

//               <div className="step">
//                 <b>03 · Accept Loan</b>
//                 <p>
//                   No identity verification is required as we are strongly
//                   committed to privacy. Review the loan agreement and all
//                   repayment obligations then accept your Loan. Collateral remains in your wallet and VaultIQ does not hold or control collateral. We work with approved wallets to securely manage collateral in users own wallets.
//                 </p>
//               </div>

//               <div className="step">
//                 <b>04 · Secure and disburse</b>
//                 <p>
//                   Funds are immediately disbursed to your wallet after collateral is confirmed and verified in your own trusted wallet.
//                 </p>
//               </div>
//             </div>
//           </div>
//         </section>

//         {/* COLLATERAL MANAGEMENT */}
//         <section className="section">
//           <div className="wrap">
//             <div className="sectionhead">
//               <div className="eyebrow">Collateral management</div>
//               <h2>How collateral is protected.</h2>
//               <p>
//                 VaultIQ does not hold or control collateral. We work with approved wallets to securely manage collateral in users own wallets.
//               </p>
//             </div>

//             <div className="grid3">
//               <article className="card">
//                 <div className="ico">◎</div>
//                 <h3>Balance verification</h3>
//                 <p>
//                   The flow will read the public wallet address and
//                   approved token balance. A signed message may be used later to
//                   verify wallet control, but does not transfer assets.
//                 </p>
//               </article>

//               <article className="card">
//                 <div className="ico">▣</div>
//                 <h3>Wallets Escrow</h3>
//                 <p>
//                   Collateral is hold on users on wallets, no funds are transfered to external sources.
//                 </p>
//               </article>

//               <article className="card">
//                 <div className="ico">↗</div>
//                 <h3>Repayment or recovery</h3>
//                 <p>
//                   After full repayment, users can withdraw their collateral from wallet balances.
//                 </p>
//               </article>
//             </div>
//           </div>
//         </section>

//         {/* SECURITY */}
//         <section className="section" id="security">
//           <div className="wrap">
//             <div className="sectionhead">
//               <div className="eyebrow">Security and transparency</div>
//               <h2>Designed around responsible controls.</h2>
//               <p>
//                 These are platform controls, not claims that live
//                 custody, smart contracts or regulatory approvals are already in
//                 place.
//               </p>
//             </div>

//             <div className="grid3">
//               <article className="card">
//                 <div className="ico">◇</div>
//                 <h3>Approved token only</h3>
//                 <p>
//                   VaultIQ only accepts deposits only from an explicitly allowlisted BSC token
//                   contract after issuer, backing, redemption and risk review.
//                 </p>
//               </article>

//               <article className="card">
//                 <div className="ico">⌁</div>
//                 <h3>Audited escrow</h3>
//                 <p>
//                   VaultIQ uses independently audited smart contracts, restricted
//                   administrative permissions, multisignature controls and
//                   emergency pause procedures.
//                 </p>
//               </article>

//               <article className="card">
//                 <div className="ico">▤</div>
//                 <h3>Auditable records</h3>
//                 <p>
//                   VaultIQ Records each loan, investor allocation, repayment, collateral
//                   movement, fee and recovery in a reconciled accounting ledger.
//                 </p>
//               </article>
//             </div>

//             <div className="risk topgap">
//               <strong>Token/network note:</strong> BNB Smart Chain is the
//               network in use. The exact USDT-like token contract is
//               verified and approved before deposits are enabled. We do not assume
//               every token labelled “USDT” on BSC is directly issued by Tether or
//               carries the same redemption rights.
//             </div>

//             {/* <div className="risk danger topgap">
//               <strong>Default recovery note:</strong> A smart contract cannot
//               seize tokens from a borrower's ordinary wallet. Recovery is
//               possible only from assets already secured under the escrow/custody
//               arrangement, and must follow the agreed default and dispute
//               process.
//             </div> */}
//           </div>
//         </section>

//         {/* INVESTOR SECTION */}
//         <section className="section">
//           <div className="wrap">
//             <div className="sectionhead">
//               <div className="eyebrow">For funding partners</div>
//               <h2>Investor visibility and controls.</h2>
//               <p>
//                 The investor area shows how capital is committed,
//                 deployed and repaid.
//               </p>
//             </div>

//             <div className="grid3">
//               <article className="card">
//                 <h3>Capital overview</h3>
//                 <p>
//                   Committed capital, available capital, deployed amount and
//                   outstanding loan exposure.
//                 </p>
//               </article>

//               <article className="card">
//                 <h3>Loan allocation</h3>
//                 <p>
//                   See which loans receive allocations, their terms, repayment
//                   status and collateral position.
//                 </p>
//               </article>

//               <article className="card">
//                 <h3>Performance and losses</h3>
//                 <p>
//                   Track interest collected, fees, defaults, recoveries and
//                   realised losses. Returns are not guaranteed.
//                 </p>
//               </article>
//             </div>
//           </div>
//         </section>

//         {/* CONTACT / CONNECT WALLET */}
//         <section className="wrap section" id="contact">
//           <div className="banner">
//             <div>
//               <div className="eyebrow">Vaultiq · USDT lending</div>
//               <h2>Your assets. New possibilities.</h2>
//               <p>
//                 Connect a compatible wallet to view your public address. No
//                 funds are moved by connecting.
//               </p>
//             </div>

//             <button className="btn" onClick={() => setWalletOpen(true)}>
//               Connect wallet
//             </button>
//           </div>

//           {/* <div className="disclaimer">
//             <strong>Prototype only:</strong> Vaultiq can establish a live wallet
//             connection when a Reown Project ID is configured. This prototype
//             does not read token balances, accept collateral, issue loans or
//             manage investments. No custody or escrow is active. Product launch
//             is subject to Kenyan legal and regulatory review, approved custody
//             and token arrangements, security audits and final contractual terms.
//             Never share your seed phrase or private keys.
//           </div> */}
//         </section>

//         {/* TELEGRAM SUPPORT */}
//         <section className="wrap section" id="support">
//           <div className="banner" id="support">
//             <div>
//               <div className="eyebrow">Vaultiq · Customer support</div>
//               <h2>Need help? We’re here for you.</h2>
//               <p>
//                 Have questions or need assistance? Contact our official Vaultiq
//                 support team on Telegram.
//               </p>
//             </div>

//             <a
//               className="btn"
//               href={TELEGRAM_SUPPORT_URL}
//               target="_blank"
//               rel="noopener noreferrer"
//             >
//               Contact on Telegram
//             </a>
//           </div>
//         </section>
//       </main>

//       {/* FOOTER */}
//       <footer>
//         <div className="wrap foot">
//           <div>
//             <a className="brand" href="#home">
//               <span className="mark">V</span>Vault<span>iq</span>
//             </a>

//             <div className="footline">Unlock Liquidity. Unlock Potential.</div>
//           </div>

//           <div className="flex flex-wrap items-center gap-5">
//             <a
//               href="#support"
//               className="text-slate-400 transition hover:text-cyan-400"
//             >
//               Support
//             </a>

//             <span>© 2026 Vaultiq concept · All rights reserved</span>
//           </div>
//         </div>
//       </footer>

//       {/* CONTACT LOAN AGENT MODAL */}

//       {supportOpen && (
//         <div
//           className="wallet-modal"
//           role="presentation"
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget) {
//               setSupportOpen(false);
//             }
//           }}
//         >
//           <div
//             className="wallet-dialog support-dialog"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="supportTitle"
//           >
//             {/* Close button */}
//             <button
//               className="close"
//               type="button"
//               aria-label="Close support dialog"
//               onClick={() => setSupportOpen(false)}
//             >
//               ×
//             </button>

//             {/* Header */}
//             <div className="eyebrow">VAULTIQ CUSTOMER SUPPORT</div>

//             <h2 id="supportTitle">Contact Loan Agent</h2>

//             <p className="modal-lead">
//               We answer every message from a real person. Submit your loan
//               enquiry and our support team will get back to you.
//             </p>

//             {/* Official telegram */}
//             <Link
//               href="https://t.me/VaultIq_support"
//               target="_blank"
//               rel="noopener noreferrer"
//               className="support-telegram"
//             >
//               <div className="support-telegram-icon">
//                 <svg
//                   viewBox="0 0 24 24"
//                   width="20"
//                   height="20"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="1.7"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                 >
//                   <path d="M21.5 3.5 2.8 10.7c-.9.35-.85 1.65.08 1.95l4.8 1.55 1.8 5.1c.3.85 1.4 1.05 2 .35l2.7-3.1 4.75 3.45c.75.55 1.8.15 2-.75L23 4.7c.2-.95-.6-1.55-1.5-1.2Z" />
//                   <path d="m7.7 14.2 10-8.1-6.8 10.3" />
//                 </svg>
//               </div>

//               <div>
//                 <span>OFFICIAL TELEGRAM </span>
//                 {/* <a href="https://t.me/vaultiq" target="_blank" rel="noopener noreferrer"> */}
//                 Chat with VaultIQ
//                 {/* </a> */}
//               </div>
//             </Link>

//             {/* Official WhatsApp */}
//             <Link
//               href="https://wa.me/+18738973281?text=Hello%20Vaultiq%20Support%2C%20I%20am%20visiting%20your%20website%20and%20would%20like%20to%20make%20an%20inquiry."
//               target="_blank"
//               rel="noopener noreferrer"
//               className="support-telegram"
//             >
//               <div className="support-telegram-icon">
//                 <svg
//                   viewBox="0 0 24 24"
//                   width="24"
//                   height="24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="1.7"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                 >
//                   <path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.7A8.5 8.5 0 1 1 20.5 11.5Z" />
//                   <path d="M9 8.5c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.8 1.8c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4 0 .6.5.9 1.2 1.6 2.1 2.1.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.7.8c.3.1.4.3.4.5 0 .3-.1.8-.4 1.1-.4.4-1 .6-1.6.5-1-.2-2.2-.8-3.4-1.8-1-.9-1.8-2-2.2-3.1-.3-.9-.1-1.8.6-2.7Z" />
//                 </svg>
//               </div>

//               <div>
//                 <span>OFFICIAL WHATSAPP</span>
//                 Chat with VaultIQ
//               </div>
//             </Link>

//             {/* Form heading */}
//             <div className="support-section-heading">
//               <h3>Loan enquiry details</h3>
//               <p>Provide your information below to get started.</p>
//             </div>

//             {/* Loan enquiry form */}
//             <form
//               onSubmit={handleSubmit(handleLoanRequest)}
//               noValidate
//               className="support-form"
//             >
//               {/* Username */}
//               <div className="support-field">
//                 <label htmlFor="loan-username">
//                   Username <span>*</span>
//                 </label>

//                 <input
//                   id="loan-username"
//                   type="text"
//                   placeholder="Enter your username"
//                   autoComplete="username"
//                   aria-invalid={Boolean(errors.username)}
//                   {...register("username")}
//                   className={errors.username ? "input-error" : ""}
//                 />

//                 {errors.username && (
//                   <p className="support-error">{errors.username.message}</p>
//                 )}
//               </div>

//               {/* Amount */}
//               <div className="support-field">
//                 <label htmlFor="loan-amount">
//                   Requested loan amount <span>*</span>
//                 </label>

//                 <div className="support-amount-wrapper">
//                   <input
//                     id="loan-amount"
//                     type="number"
//                     min="0"
//                     step="any"
//                     inputMode="decimal"
//                     placeholder="Enter amount"
//                     aria-invalid={Boolean(errors.amount)}
//                     {...register("amount")}
//                     className={errors.amount ? "input-error" : ""}
//                   />

//                   <span>USDT</span>
//                 </div>

//                 {errors.amount && (
//                   <p className="support-error">{errors.amount.message}</p>
//                 )}
//               </div>

//               {/* Email */}
//               <div className="support-field">
//                 <label htmlFor="loan-email">
//                   Email address <span>*</span>
//                 </label>

//                 <input
//                   id="loan-email"
//                   type="email"
//                   placeholder="you@example.com"
//                   autoComplete="email"
//                   aria-invalid={Boolean(errors.email)}
//                   {...register("email")}
//                   className={errors.email ? "input-error" : ""}
//                 />

//                 {errors.email && (
//                   <p className="support-error">{errors.email.message}</p>
//                 )}
//               </div>

//               {/* Phone */}
//               <div className="support-field">
//                 <label htmlFor="loan-phone">
//                   Phone number <span>*</span>
//                 </label>

//                 <input
//                   id="loan-phone"
//                   type="tel"
//                   placeholder="Include your country code"
//                   autoComplete="tel"
//                   aria-invalid={Boolean(errors.phone)}
//                   {...register("phone")}
//                   className={errors.phone ? "input-error" : ""}
//                 />

//                 {errors.phone && (
//                   <p className="support-error">{errors.phone.message}</p>
//                 )}
//               </div>

//               {/* Submission feedback */}
//               {supportMessage && (
//                 <div
//                   className={`support-message ${
//                     supportSuccess ? "success" : "error"
//                   }`}
//                   role="status"
//                   aria-live="polite"
//                 >
//                   {supportMessage}
//                 </div>
//               )}

//               {/* Submit */}
//               <button
//                 type="submit"
//                 className="btn full support-submit"
//                 disabled={isSubmitting}
//               >
//                 {isSubmitting ? "Submitting enquiry..." : "Submit loan enquiry"}
//               </button>
//             </form>

//             {/* Disclaimer */}
//             <div className="disclaimer">
//               <strong>Privacy:</strong> Your contact details will be used to
//               respond to your enquiry. Never share your wallet recovery phrase
//               or private keys.
//             </div>
//           </div>
//         </div>
//       )}

//       {/* WALLET MODAL */}
//       {walletOpen && (
//         <div
//           className="wallet-modal"
//           role="presentation"
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget) {
//               setWalletOpen(false);
//             }
//           }}
//         >
//           <div
//             className="wallet-dialog"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="walletTitle"
//           >
//             <button
//               className="close"
//               aria-label="Close wallet dialog"
//               onClick={() => setWalletOpen(false)}
//             >
//               ×
//             </button>

//             <div className="eyebrow">VAULTIQ WALLET</div>

//             <h2 id="walletTitle">Connect your BSC wallet</h2>

//             <p className="modal-lead">
//               Browse the full WalletConnect directory and select any compatible
//               wallet. Popular wallets are highlighted first, and the directory
//               includes additional wallets as they become available. Vaultiq will
//               never ask for your recovery phrase or private keys.
//             </p>

//             <div className="pill">TARGET NETWORK · BNB SMART CHAIN</div>

//             <button className="btn full" onClick={() => void connect()}>
//               Browse all available wallets ↗
//             </button>

//             <div className="wallet-status" aria-live="polite">
//               {walletStatus}
//             </div>

//             {isConnected && (
//               <div className="connected-panel">
//                 <strong>Wallet connected</strong>
//                 <span>{shortAddress}</span>

//                 <button
//                   className="disconnect-btn"
//                   onClick={() => {
//                     disconnect();
//                     setWalletStatus("Wallet disconnected.");
//                   }}
//                 >
//                   Disconnect wallet
//                 </button>
//               </div>
//             )}

//             <div className="disclaimer">
//               <strong>Safety:</strong> Never enter or share your seed phrase or
//               private keys. Connecting a wallet does not lock, transfer or
//               pledge crypto. Vaultiq currently supports the BNB Smart Chain
//               network only. Confirm the network and transaction details inside
//               your wallet before signing anything.
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }
