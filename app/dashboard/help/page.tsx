
"use client";

import { useState } from "react";
import {
  ChevronDown,
  CircleHelp,
  MessageCircle,
  Send,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";

const faqs = [
  {
    question: "How does borrowing work?",
    answer:
      "Connect your wallet, review the live eligibility result and lending terms returned by the service, use the full available borrowing capacity and confirm the request.",
  },
  {
    question: "Is there a minimum balance?",
    answer:
      "Yes. Individual borrowing requires a minimum balance of 500 USD held in a single eligible asset. Business borrowing requires a minimum balance of 10,000 USD held in a single eligible asset. The lending service may apply additional eligibility criteria.",
  },
  {
    question: "How is my borrowing limit calculated?",
    answer:
      "Once your selected asset meets the 500 USD minimum balance, the lending service calculates your limit from the current account data, supported assets, market prices and the active lending policy.",
  },
  {
    question: "Do I need collateral?",
    answer:
      "No collateral is required under the current VaultIQ lending policy.",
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
];

const TELEGRAM_URL = "https://t.me/vaultiqofficial";

export default function HelpPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <main className="min-h-[calc(100vh-76px)] px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[1100px]">

        {/* Page heading */}
        <div className="mb-10">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/[0.06]">
            <CircleHelp size={21} className="text-cyan-400" />
          </div>

          <h2 className="text-xl font-semibold tracking-tight text-white">
            Help & Support
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Find answers to common questions about Vaultiq, borrowing,
            repayments and wallet security.
          </p>
        </div>

        {/* FAQ section */}
        <section className="rounded-2xl border border-white/[0.06] bg-[#101216] p-5 sm:p-7 lg:p-8">
          <div className="mb-2 flex items-center gap-2">
            <CircleHelp size={17} className="text-cyan-400" />
            <h3 className="text-base font-semibold text-white">
              Frequently asked questions
            </h3>
          </div>

          <p className="text-xs text-slate-500">
            Everything you need to know about using Vaultiq.
          </p>

          <div className="mt-6 max-w-3xl">
            {faqs.map((faq, index) => (
              <div
                key={faq.question}
                className="border-b border-white/[0.08]"
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenFaq(openFaq === index ? null : index)
                  }
                  aria-expanded={openFaq === index}
                  className="flex w-full items-center justify-between gap-5 py-5 text-left"
                >
                  <span className="text-xs font-semibold text-slate-200 sm:text-sm">
                    {faq.question}
                  </span>

                  <ChevronDown
                    size={16}
                    className={`shrink-0 text-slate-500 transition-transform duration-200 ${
                      openFaq === index
                        ? "rotate-180 text-cyan-300"
                        : ""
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
        </section>

        {/* Support section */}
        <section className="mt-6 overflow-hidden rounded-2xl border border-cyan-400/10 bg-gradient-to-br from-cyan-400/[0.07] to-[#101216] p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/[0.08]">
                <MessageCircle
                  size={22}
                  className="text-cyan-400"
                />
              </div>

              <div>
                <h3 className="text-base font-semibold text-white">
                  Still need help?
                </h3>

                <p className="mt-2 max-w-md text-xs leading-6 text-slate-400">
                  Can't find what you're looking for? Get in touch with
                  the Vaultiq support community for assistance.
                </p>
              </div>
            </div>

            <a
              href={TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3.5 text-sm font-semibold text-[#061018] shadow-lg shadow-cyan-400/10 transition hover:bg-cyan-300"
            >
              <Send size={16} />
              Contact Support
              <ExternalLink size={14} />
            </a>
          </div>
        </section>

        {/* Security note */}
        <div className="mt-6 flex items-start gap-3 px-1">
          <ShieldCheck
            size={16}
            className="mt-0.5 shrink-0 text-cyan-400"
          />

          <p className="text-[11px] leading-5 text-slate-500">
            Never share your wallet recovery phrase or private keys
            with anyone, including people claiming to be Vaultiq
            support representatives.
          </p>
        </div>
      </div>
    </main>
  );
}
