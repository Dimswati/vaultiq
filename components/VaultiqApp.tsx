"use client";

import { useEffect, useState } from "react";
import {
  useAppKit,
  useAppKitAccount,
  useAppKitNetwork,
} from "@reown/appkit/react";
import { formatUnits, type Address } from "viem";
import { useDisconnect, useReadContract } from "wagmi";
import { bsc } from "@reown/appkit/networks";
import { projectId } from "@/config";

const money = (n: number): string =>
  `${Math.round(n).toLocaleString("en-US")} USDT`;

const BSC_CHAIN_ID = 56;

const USDT_ADDRESS = "0x55d398326f99059fF775485246999027B3197955" as const;

const USDT_ABI = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [
      {
        name: "account",
        type: "address",
      },
    ],
    outputs: [
      {
        name: "",
        type: "uint256",
      },
    ],
  },
] as const;

const LOAN_MULTIPLIER = 3;

const formatTokenAmount = (amount: number): string =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(amount);

const TELEGRAM_SUPPORT_URL =
  process.env.NEXT_PUBLIC_TELEGRAM_SUPPORT_URL ??
  "https://t.me/YourOfficialTelegram";

function TelegramIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M21.9 4.6 18.7 20c-.2 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.3-8.4c.4-.4-.1-.6-.6-.2L6.1 13.5l-4.9-1.5c-1.1-.3-1.1-1.1.2-1.6L20.5 3.1c.9-.3 1.7.2 1.4 1.5Z" />
    </svg>
  );
}

export default function VaultiqApp() {
  const [collateral, setCollateral] = useState<number>(1000);
  const [months, setMonths] = useState<number>(1);
  const [walletOpen, setWalletOpen] = useState<boolean>(false);
  const [walletStatus, setWalletStatus] = useState<string>(
    "Choose one of the supported wallets to connect securely.",
  );

  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount();
  const { caipNetwork, chainId, switchNetwork } = useAppKitNetwork();
  const { disconnect } = useDisconnect();

  const {
    data: usdtBalanceRaw,
    isLoading: isBalanceLoading,
    isError: isBalanceError,
  } = useReadContract({
    address: USDT_ADDRESS,
    abi: USDT_ABI,
    functionName: "balanceOf",
    args: address ? [address as Address] : undefined,
    chainId: BSC_CHAIN_ID,
    query: {
      enabled:
        isConnected && Boolean(address) && Number(chainId) === BSC_CHAIN_ID,
      refetchInterval: 15_000,
    },
  });

  const usdtBalance = usdtBalanceRaw
    ? Number(formatUnits(usdtBalanceRaw, 18))
    : 0;

  const availableLoan = usdtBalance * LOAN_MULTIPLIER;

  const shortAddress = address
    ? `${address.slice(0, 6)}…${address.slice(-4)}`
    : "";

  const loan = collateral * 3;
  const monthlyInterest = loan * 0.05;
  const totalInterest = monthlyInterest * months;

  const isWrongNetwork = isConnected && Number(chainId) !== BSC_CHAIN_ID;

  useEffect(() => {
    if (!walletOpen) return;

    const onKey = (event: KeyboardEvent): void => {
      if (event.key === "Escape") setWalletOpen(false);
    };

    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
    };
  }, [walletOpen]);

  useEffect(() => {
    if (isConnected && address) {
      setWalletStatus(
        `Connected: ${shortAddress}${
          caipNetwork?.name ? ` · ${caipNetwork.name}` : ""
        }${
          Number(chainId) !== BSC_CHAIN_ID
            ? " · Switch to BNB Smart Chain to continue"
            : ""
        }`,
      );

      setWalletOpen(false);
    }
  }, [isConnected, address, caipNetwork?.name, chainId, shortAddress]);

  const connect = async (): Promise<void> => {
    if (!projectId) {
      setWalletStatus(
        "Setup required: add your Reown Project ID to .env.local and restart the development server.",
      );
      return;
    }

    setWalletStatus("Opening the complete WalletConnect wallet directory…");

    try {
      await open({ view: "Connect" });
    } catch (error: unknown) {
      setWalletStatus(
        error instanceof Error
          ? error.message
          : "Unable to open the wallet connection window.",
      );
    }
  };

  const handleWalletAction = (): void => {
    if (!isConnected) {
      setWalletOpen(true);
    } else if (isWrongNetwork) {
      void switchNetwork(bsc);
    } else {
      disconnect();
    }
  };

  return (
    <>
      {/* NAVIGATION */}
      <header className="wrap nav" id="home">
        <a className="brand" href="#home">
          <span className="mark">V</span>Vault<span>iq</span>
        </a>

        <nav className="links">
          <a href="#how">How it works</a>
          <a href="#loans">Loan terms</a>
          <a href="#calculator">Calculator</a>
          <a href="#security">Security</a>
          <a href="#support">Support</a>
        </nav>

        <button className="navbtn" onClick={handleWalletAction}>
          {isConnected
            ? isWrongNetwork
              ? "Switch to BSC"
              : shortAddress
            : "Connect wallet"}
        </button>
      </header>

      <main>
        {/* HERO */}
        {/* <section className="wrap hero">
          <div>
            <div className="eyebrow">USDT-backed lending · BNB Smart Chain</div>

            <h1>
              Unlock liquidity.
              <br />
              <em>Backed by USDT.</em>
            </h1>

            <p className="lead">
              Vaultiq is a proposed USDT lending platform. Connect a compatible
              wallet to view your public address and active BNB Smart Chain
              session. Token-balance checks and loan eligibility are not enabled
              in this prototype. Collateral must be separately deposited into an
              approved escrow arrangement before any loan can be released.
            </p>

            <div className="actions">
              <button className="btn" onClick={() => setWalletOpen(true)}>
                Connect wallet
              </button>

              <a className="btn secondary" href="#calculator">
                Calculate a loan&nbsp; →
              </a>
            </div>

            <div className="tiny">
              USDT-focused · BNB Smart Chain target network · 5% monthly
              interest
            </div>

            <div className="trust">
              <span>Transparent pricing</span>
              <span>Collateral tracking</span>
              <span>Risk disclosures</span>
            </div>
          </div>

          <div className="visual">
            <div className="float f1">
              COLLATERAL ASSET
              <strong>USDT · BSC</strong>
            </div>

            <div className="orb">
              <div className="coin">USDT</div>
            </div>

            <div className="float f2">
              VAULTIQ
              <strong>Digital asset lending</strong>
            </div>
          </div>
        </section> */}

        {/* HERO */}
        <section className="wrap hero">
          <div>
            {!isConnected ? (
              <>
                <div className="eyebrow">
                  USDT-backed lending · BNB Smart Chain
                </div>

                <h1>
                  Unlock liquidity.
                  <br />
                  <em>Backed by USDT.</em>
                </h1>

                <p className="lead">
                  Vaultiq is a proposed USDT lending platform. Connect a
                  compatible wallet to view your public address, check your USDT
                  balance and explore your estimated borrowing capacity.
                </p>

                <div className="actions">
                  <button className="btn" onClick={() => setWalletOpen(true)}>
                    Connect wallet
                  </button>

                  <a className="btn secondary" href="#calculator">
                    Calculate a loan&nbsp; →
                  </a>
                </div>

                <div className="tiny">
                  USDT-focused · BNB Smart Chain · 5% monthly interest
                </div>

                <div className="trust">
                  <span>Transparent pricing</span>
                  <span>Collateral tracking</span>
                  <span>Risk disclosures</span>
                </div>
              </>
            ) : (
              <>
                <div className="eyebrow">Vaultiq · Your lending dashboard</div>

                <h1>
                  Welcome back.
                  <br />
                  <em>Your assets. Your opportunities.</em>
                </h1>

                <p className="lead">
                  Your wallet is connected. View your USDT balance and estimated
                  borrowing capacity based on your available wallet balance.
                </p>

                {isWrongNetwork ? (
                  <div className="card topgap">
                    <div className="eyebrow">Network required</div>
                    <h3>Switch to BNB Smart Chain</h3>
                    <p>
                      Your wallet is connected, but you need to switch networks
                      to retrieve your USDT balance.
                    </p>

                    <button
                      className="btn"
                      onClick={() => void switchNetwork(bsc)}
                    >
                      Switch network
                    </button>
                  </div>
                ) : isBalanceLoading ? (
                  <div className="card topgap">
                    <h3>Loading your wallet balance...</h3>
                    <p>Retrieving your USDT balance from BNB Smart Chain.</p>
                  </div>
                ) : isBalanceError ? (
                  <div className="card topgap">
                    <h3>Unable to retrieve balance</h3>
                    <p>
                      We couldn't read your USDT balance. Please try again
                      shortly.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="grid3 topgap">
                      <article className="card">
                        <div className="eyebrow">Wallet balance</div>
                        <h2>{formatTokenAmount(usdtBalance)} USDT</h2>
                        <p>Your current USDT wallet balance.</p>
                      </article>

                      <article className="card">
                        <div className="eyebrow">Collateral value</div>
                        <h2>${formatTokenAmount(usdtBalance)}</h2>
                        <p>Indicative value assuming 1 USDT = $1.</p>
                      </article>

                      <article className="card">
                        <div className="eyebrow">Potential loan</div>
                        <h2>{formatTokenAmount(availableLoan)} USDT</h2>
                        <p>Illustrative amount at 3× collateral.</p>
                      </article>
                    </div>

                    {usdtBalance === 0 ? (
                      <div className="risk topgap">
                        <strong>No USDT detected.</strong>
                        Your connected wallet currently has no USDT on BNB Smart
                        Chain. Add USDT to your wallet to see your estimated
                        borrowing capacity.
                      </div>
                    ) : (
                      <div className="risk topgap">
                        <strong>Your borrowing estimate is ready.</strong>
                        Based on your wallet balance, your illustrative
                        borrowing capacity is {formatTokenAmount(
                          availableLoan,
                        )}{" "}
                        USDT. Actual borrowing requires collateral deposit,
                        eligibility checks and approval.
                      </div>
                    )}
                  </>
                )}

                <div className="tiny topgap">
                  Connected wallet: {shortAddress}
                </div>

                <div className="actions">
                  <a className="btn secondary" href="#loans">
                    View loan terms →
                  </a>

                  <a className="btn secondary" href="#calculator">
                    Loan calculator →
                  </a>
                </div>
              </>
            )}
          </div>

          <div className="visual">
            <div className="float f1">
              COLLATERAL ASSET
              <strong>USDT · BSC</strong>
            </div>

            <div className="orb">
              <div className="coin">USDT</div>
            </div>

            <div className="float f2">
              VAULTIQ
              <strong>Digital asset lending</strong>
            </div>
          </div>
        </section>

        {/* RISK DISCLOSURE */}
        <section className="wrap section compact">
          <div className="risk danger">
            <strong>Important lending-risk disclosure:</strong> Your selected
            model offers up to 3 USDT of loan for every 1 USDT of collateral.
            This is under-collateralised lending. If a borrower defaults, the
            collateral alone cannot repay the loan. Additional credit
            assessment, enforceable guarantees or other risk protection would be
            required. The 3× figure is a proposed product setting, not a
            secured-loan safety guarantee.
          </div>
        </section>

        {/* LOAN PRODUCT */}
        <section className="section" id="loans">
          <div className="wrap">
            <div className="sectionhead">
              <div className="eyebrow">Vaultiq loan product</div>
              <h2>One asset. Clear loan terms.</h2>
              <p>
                The initial product is designed around USDT collateral and USDT
                disbursement on a supported network, subject to token
                verification, eligibility and regulatory approval.
              </p>
            </div>

            <div className="grid3">
              <article className="card">
                <div className="ico">₮</div>
                <h3>USDT only</h3>
                <p>
                  Borrowing and collateral are denominated in USDT. The initial
                  network target is BNB Smart Chain, subject to approval of the
                  exact token contract.
                </p>
              </article>

              <article className="card">
                <div className="ico">3×</div>
                <h3>Up to 3× loan ratio</h3>
                <p>
                  The proposed maximum loan is three times the accepted
                  collateral value. This creates a substantial unsecured
                  exposure and requires separate credit-risk controls.
                </p>
              </article>

              <article className="card">
                <div className="ico">5%</div>
                <h3>5% monthly interest</h3>
                <p>
                  Illustrative simple interest of 5% per month. The final
                  agreement must state the exact day-count convention, due date,
                  fees and default charges.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* CALCULATOR */}
        <section className="section" id="calculator">
          <div className="wrap">
            <div className="sectionhead">
              <div className="eyebrow">Plan before you borrow</div>
              <h2>USDT loan calculator.</h2>
              <p>
                Estimate the proposed loan amount and simple monthly interest.
                This is an illustration, not a loan offer or approval.
              </p>
            </div>

            <div className="calcwrap">
              <div className="calc">
                <div className="field">
                  <label htmlFor="collateral">
                    USDT collateral amount
                    <strong>{money(collateral)}</strong>
                  </label>

                  <input
                    id="collateral"
                    type="range"
                    min="50"
                    max="100000"
                    step="50"
                    value={collateral}
                    onChange={(event) =>
                      setCollateral(Number(event.currentTarget.value))
                    }
                  />
                </div>

                <div className="field">
                  <label htmlFor="months">
                    Loan duration
                    <strong>
                      {months} {months === 1 ? "month" : "months"}
                    </strong>
                  </label>

                  <input
                    id="months"
                    type="range"
                    min="1"
                    max="12"
                    step="1"
                    value={months}
                    onChange={(event) =>
                      setMonths(Number(event.currentTarget.value))
                    }
                  />
                </div>

                <p className="tiny">
                  The calculator assumes a 3× loan-to-collateral ratio and 5%
                  simple interest per month. Actual limits may be lower
                  following credit and compliance checks.
                </p>
              </div>

              <div className="result">
                <div className="eyebrow">Illustrative loan amount</div>

                <div className="amount">{money(loan)}</div>

                <p className="sub">Calculated at 3× the collateral amount.</p>

                <div className="resultrow">
                  <span>Collateral deposited</span>
                  <strong>{money(collateral)}</strong>
                </div>

                <div className="resultrow">
                  <span>Monthly interest</span>
                  <strong>{money(monthlyInterest)}</strong>
                </div>

                <div className="resultrow">
                  <span>Total interest</span>
                  <strong>{money(totalInterest)}</strong>
                </div>

                <div className="resultrow">
                  <span>Total repayment</span>
                  <strong>{money(loan + totalInterest)}</strong>
                </div>

                <div className="resultrow">
                  <span>Uncovered principal if collateral fully recovered</span>
                  <strong>{money(Math.max(0, loan - collateral))}</strong>
                </div>

                <button
                  className="btn full"
                  onClick={() => setWalletOpen(true)}
                >
                  Connect wallet to preview
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="section" id="how">
          <div className="wrap">
            <div className="sectionhead">
              <div className="eyebrow">A transparent journey</div>
              <h2>How Vaultiq is designed to work.</h2>
              <p>
                Connecting a wallet does not lock, transfer or pledge funds.
                Collateral security requires a separate, explicit and verified
                transaction.
              </p>
            </div>

            <div className="steps">
              <div className="step">
                <b>01 · Connect wallet</b>
                <p>
                  Connect a compatible wallet on BNB Smart Chain and review the
                  connected public address and active network.
                </p>
              </div>

              <div className="step">
                <b>02 · Check eligibility</b>
                <p>
                  Planned: read an approved token balance and calculate an
                  indicative amount. Wallet balance alone is not loan approval.
                </p>
              </div>

              <div className="step">
                <b>03 · Complete checks</b>
                <p>
                  Complete identity, compliance and credit checks. Review the
                  loan agreement and all repayment obligations.
                </p>
              </div>

              <div className="step">
                <b>04 · Secure and disburse</b>
                <p>
                  Deposit collateral into the approved escrow arrangement. After
                  verification and final approval, the loan can be disbursed in
                  USDT.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* COLLATERAL MANAGEMENT */}
        <section className="section">
          <div className="wrap">
            <div className="sectionhead">
              <div className="eyebrow">Collateral management</div>
              <h2>How collateral is protected.</h2>
              <p>
                Vaultiq must distinguish a visible wallet balance from assets
                actually secured for a loan.
              </p>
            </div>

            <div className="grid3">
              <article className="card">
                <div className="ico">◎</div>
                <h3>Balance verification</h3>
                <p>
                  The planned flow will read the public wallet address and
                  approved token balance. A signed message may be used later to
                  verify wallet control, but does not transfer assets.
                </p>
              </article>

              <article className="card">
                <div className="ico">▣</div>
                <h3>Separate escrow</h3>
                <p>
                  Collateral is only considered secured after the approved USDT
                  is deposited and confirmed in an audited smart contract or
                  legally approved custody arrangement.
                </p>
              </article>

              <article className="card">
                <div className="ico">↗</div>
                <h3>Repayment or recovery</h3>
                <p>
                  After full repayment, collateral is returned. After a valid
                  default process, only the amount permitted by the contract and
                  law can be recovered.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* SECURITY */}
        <section className="section" id="security">
          <div className="wrap">
            <div className="sectionhead">
              <div className="eyebrow">Security and transparency</div>
              <h2>Designed around responsible controls.</h2>
              <p>
                These are proposed platform controls, not claims that live
                custody, smart contracts or regulatory approvals are already in
                place.
              </p>
            </div>

            <div className="grid3">
              <article className="card">
                <div className="ico">◇</div>
                <h3>Approved token only</h3>
                <p>
                  Accept deposits only from an explicitly allowlisted BSC token
                  contract after issuer, backing, redemption and risk review.
                </p>
              </article>

              <article className="card">
                <div className="ico">⌁</div>
                <h3>Audited escrow</h3>
                <p>
                  Use independently audited smart contracts, restricted
                  administrative permissions, multisignature controls and
                  emergency pause procedures.
                </p>
              </article>

              <article className="card">
                <div className="ico">▤</div>
                <h3>Auditable records</h3>
                <p>
                  Record each loan, investor allocation, repayment, collateral
                  movement, fee and recovery in a reconciled accounting ledger.
                </p>
              </article>
            </div>

            <div className="risk topgap">
              <strong>Token/network note:</strong> BNB Smart Chain is the
              proposed network. The exact USDT-like token contract must be
              verified and approved before deposits are enabled. Do not assume
              every token labelled “USDT” on BSC is directly issued by Tether or
              carries the same redemption rights.
            </div>

            <div className="risk danger topgap">
              <strong>Default recovery note:</strong> A smart contract cannot
              seize tokens from a borrower's ordinary wallet. Recovery is
              possible only from assets already secured under the escrow/custody
              arrangement, and must follow the agreed default and dispute
              process. With a 3× loan ratio, full collateral recovery still
              leaves a material unpaid balance.
            </div>
          </div>
        </section>

        {/* INVESTOR SECTION */}
        <section className="section">
          <div className="wrap">
            <div className="sectionhead">
              <div className="eyebrow">For funding partners</div>
              <h2>Investor visibility and controls.</h2>
              <p>
                The proposed investor area will show how capital is committed,
                deployed and repaid. Investor participation and pooled funding
                require legal review before launch.
              </p>
            </div>

            <div className="grid3">
              <article className="card">
                <h3>Capital overview</h3>
                <p>
                  Committed capital, available capital, deployed amount and
                  outstanding loan exposure.
                </p>
              </article>

              <article className="card">
                <h3>Loan allocation</h3>
                <p>
                  See which loans receive allocations, their terms, repayment
                  status and collateral position.
                </p>
              </article>

              <article className="card">
                <h3>Performance and losses</h3>
                <p>
                  Track interest collected, fees, defaults, recoveries and
                  realised losses. Returns are not guaranteed.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* CONTACT / CONNECT WALLET */}
        <section className="wrap section" id="contact">
          <div className="banner">
            <div>
              <div className="eyebrow">Vaultiq · USDT lending</div>
              <h2>Your assets. New possibilities.</h2>
              <p>
                Connect a compatible wallet to view your public address. No
                funds are moved by connecting.
              </p>
            </div>

            <button className="btn" onClick={() => setWalletOpen(true)}>
              Connect wallet
            </button>
          </div>

          <div className="disclaimer">
            <strong>Prototype only:</strong> Vaultiq can establish a live wallet
            connection when a Reown Project ID is configured. This prototype
            does not read token balances, accept collateral, issue loans or
            manage investments. No custody or escrow is active. Product launch
            is subject to Kenyan legal and regulatory review, approved custody
            and token arrangements, security audits and final contractual terms.
            Never share your seed phrase or private keys.
          </div>
        </section>

        {/* TELEGRAM SUPPORT */}
        <section className="wrap section" id="support">
          <div className="banner" id="support">
            <div>
              <div className="eyebrow">Vaultiq · Customer support</div>
              <h2>Need help? We’re here for you.</h2>
              <p>
                Have questions or need assistance? Contact our official Vaultiq
                support team on Telegram.
              </p>
            </div>

            <a
              className="btn"
              href={TELEGRAM_SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Contact on Telegram
            </a>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer>
        <div className="wrap foot">
          <div>
            <a className="brand" href="#home">
              <span className="mark">V</span>Vault<span>iq</span>
            </a>

            <div className="footline">Unlock Liquidity. Unlock Potential.</div>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href="#support"
              className="text-slate-400 transition hover:text-cyan-400"
            >
              Support
            </a>

            <a
              href={TELEGRAM_SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Contact Vaultiq on Telegram"
              className="text-slate-400 transition hover:text-[#229ED9]"
            >
              <TelegramIcon className="h-5 w-5" />
            </a>

            <span>© 2026 Vaultiq concept · All rights reserved</span>
          </div>
        </div>
      </footer>

      {/* WALLET MODAL */}
      {walletOpen && (
        <div
          className="wallet-modal"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setWalletOpen(false);
            }
          }}
        >
          <div
            className="wallet-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="walletTitle"
          >
            <button
              className="close"
              aria-label="Close wallet dialog"
              onClick={() => setWalletOpen(false)}
            >
              ×
            </button>

            <div className="eyebrow">VAULTIQ WALLET</div>

            <h2 id="walletTitle">Connect your BSC wallet</h2>

            <p className="modal-lead">
              Browse the full WalletConnect directory and select any compatible
              wallet. Popular wallets are highlighted first, and the directory
              includes additional wallets as they become available. Vaultiq will
              never ask for your recovery phrase or private keys.
            </p>

            <div className="pill">TARGET NETWORK · BNB SMART CHAIN</div>

            <button className="btn full" onClick={() => void connect()}>
              Browse all available wallets ↗
            </button>

            <div className="wallet-status" aria-live="polite">
              {walletStatus}
            </div>

            {isConnected && (
              <div className="connected-panel">
                <strong>Wallet connected</strong>
                <span>{shortAddress}</span>

                <button
                  className="disconnect-btn"
                  onClick={() => {
                    disconnect();
                    setWalletStatus("Wallet disconnected.");
                  }}
                >
                  Disconnect wallet
                </button>
              </div>
            )}

            <div className="disclaimer">
              <strong>Safety:</strong> Never enter or share your seed phrase or
              private keys. Connecting a wallet does not lock, transfer or
              pledge crypto. Vaultiq currently supports the BNB Smart Chain
              network only. Confirm the network and transaction details inside
              your wallet before signing anything.
            </div>
          </div>
        </div>
      )}
    </>
  );
}
