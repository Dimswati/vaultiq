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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  loanRequestSchema,
  type LoanRequestFormValues,
} from "@/lib/loan-request-schema";
import { toast } from "sonner";
import Link from "next/link";
import CollateralDeposit from "./CollateralDeposit";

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
const MINIMUM_USDT = 100;

const formatTokenAmount = (amount: number): string =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(amount);

const TELEGRAM_SUPPORT_URL =
  process.env.NEXT_PUBLIC_TELEGRAM_SUPPORT_URL ??
  "https://t.me/YourOfficialTelegram";

export default function VaultiqApp() {
  const [collateral, setCollateral] = useState<number>(1000);
  const [months, setMonths] = useState<number>(1);
  const [walletOpen, setWalletOpen] = useState<boolean>(false);
  const [walletStatus, setWalletStatus] = useState<string>(
    "Choose one of the supported wallets to connect securely.",
  );

  const [supportOpen, setSupportOpen] = useState<boolean>(false);
  const [supportMessage, setSupportMessage] = useState<string>("");
  const [supportSuccess, setSupportSuccess] = useState<boolean>(false);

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
  const isEligible = usdtBalance >= MINIMUM_USDT;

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

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LoanRequestFormValues>({
    resolver: zodResolver(loanRequestSchema),
    defaultValues: {
      username: "",
      amount: "",
      email: "",
      phone: "",
    },
  });

  const handleLoanRequest = async (
    values: LoanRequestFormValues,
  ): Promise<void> => {
    setSupportMessage("");
    setSupportSuccess(false);

    try {
      const response = await fetch("/api/loan-request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const result: { message?: string } = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ?? "Unable to submit your enquiry. Please try again.",
        );
      }

      setSupportSuccess(true);
      // setSupportMessage(
      //   "Your enquiry has been received. Our loan team will contact you using the details provided.",
      // );
      toast.success("Loan enquiry submitted successfully!", {
        description: "Our loan team will contact you shortly.",
        duration: 6000,
      });
      setSupportOpen(false);

      reset();
    } catch (error: unknown) {
      setSupportSuccess(false);
      setSupportMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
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

        {/* <button className="navbtn" onClick={handleWalletAction}>
          {isConnected
            ? isWrongNetwork
              ? "Switch to BSC"
              : shortAddress
            : "Connect wallet"}
        </button> */}
        <button className="btn navbtn" onClick={() => setSupportOpen(true)}>
          Contact Support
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
                  Access up to 100,000 USDT in crypto-backed loans. No staking
                  required. Connect your wallet, explore your borrowing power,
                  and experience smarter lending with security and control at
                  the forefront.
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
                    <h3>Checking your wallet balance...</h3>
                    <p>
                      Please wait while we retrieve your USDT balance from BNB
                      Smart Chain.
                    </p>
                  </div>
                ) : isBalanceError ? (
                  <div className="card topgap">
                    <h3>Unable to retrieve balance</h3>
                    <p>
                      We couldn't verify your USDT balance. Please try again
                      shortly.
                    </p>
                  </div>
                ) : isEligible ? (
                  <>
                    <h1>
                      Good News.
                      <br />
                      <em>
                        You are eligible for {formatTokenAmount(availableLoan)}{" "}
                        USDT
                      </em>
                    </h1>

                    <p className="lead">
                      Your wallet holds {formatTokenAmount(usdtBalance)} USDT
                      and meets our minimum collateral requirement of 100 USDT.
                      Your estimated borrowing capacity is{" "}
                      {formatTokenAmount(availableLoan)} USDT, subject to
                      collateral deposit, verification and final approval.
                    </p>

                    <div className="collateral-deposit-mobile">
                      <CollateralDeposit
                        onOpenSupport={() => setSupportOpen(true)}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <h1>
                      We're Sorry.
                      <br />
                      <em>Wallet Isn't Eligible Yet.</em>
                    </h1>

                    <p className="lead">
                      Your current wallet balance is{" "}
                      {formatTokenAmount(usdtBalance)} USDT. You need at least
                      100 USDT in your BNB Smart Chain wallet to qualify for a
                      VaultIQ loan. Please add USDT to meet the minimum
                      collateral requirement or contact our support team.
                    </p>

                    <div className="collateral-deposit-mobile">
                      <CollateralDeposit
                        onOpenSupport={() => setSupportOpen(true)}
                      />
                    </div>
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

              // <>
              //   <div className="eyebrow">Vaultiq · Your lending dashboard</div>

              //   {!isWrongNetwork &&
              //   !isBalanceLoading &&
              //   !isBalanceError &&
              //   usdtBalance > 0 ? (
              //     <>
              //       <h1>
              //         Good News.
              //         <br />
              //         <em>
              //           You are eligible for {formatTokenAmount(availableLoan)}{" "}
              //           USDT
              //         </em>
              //       </h1>

              //       <p className="lead">
              //         Your wallet has been preapproved for a 3 months loan of{" "}
              //         {formatTokenAmount(availableLoan)} USDT at 5% monthly
              //         interest. Your detailed loan receipt is shown below. You
              //         can now proceed to accept your loan.
              //       </p>
              //       <div className="collateral-deposit-mobile">
              //         <CollateralDeposit
              //           onOpenSupport={() => setSupportOpen(true)}
              //         />
              //       </div>
              //     </>
              //   ) : !isWrongNetwork &&
              //     !isBalanceLoading &&
              //     !isBalanceError &&
              //     usdtBalance === 0 ? (
              //     <>
              //       <h1>
              //         We're Sorry.
              //         <br />
              //         <em>Your Account Isn't Eligible Yet.</em>
              //       </h1>

              //       <p className="lead">
              //         After a careful review of your account, VaultIQ has
              //         determined that your account is not eligible for a loan at
              //         this time. Kindly contact our official support team to
              //         review your application.
              //       </p>
              //       <div className="collateral-deposit-mobile">
              //         <CollateralDeposit
              //           onOpenSupport={() => setSupportOpen(true)}
              //         />
              //       </div>
              //     </>
              //   ) : (
              //     <>
              //       <h1>
              //         We're Sorry.
              //         <br />
              //         <em>Your Account Isn't Eligible Yet.</em>
              //       </h1>

              //       <p className="lead">
              //         After a careful review of your account, VaultIQ has
              //         determined that your account is not eligible for a loan at
              //         this time. Kindly contact our official support team to
              //         review your application.
              //       </p>
              //     </>
              //   )}

              //   {isWrongNetwork ? (
              //     <div className="card topgap">
              //       <div className="eyebrow">Network required</div>
              //       <h3>Switch to BNB Smart Chain</h3>
              //       <p>
              //         Your wallet is connected, but you need to switch networks
              //         to retrieve your USDT balance.
              //       </p>

              //       <button
              //         className="btn"
              //         onClick={() => void switchNetwork(bsc)}
              //       >
              //         Switch network
              //       </button>
              //     </div>
              //   ) : isBalanceLoading ? (
              //     <div className="card topgap">
              //       <h3>Loading your wallet balance...</h3>
              //       <p>Retrieving your USDT balance from BNB Smart Chain.</p>
              //     </div>
              //   ) : isBalanceError ? (
              //     <div className="card topgap">
              //       <h3>Unable to retrieve balance</h3>
              //       <p>
              //         We couldn't read your USDT balance. Please try again
              //         shortly.
              //       </p>
              //     </div>
              //   ) : (
              //     <>
              //       <div className="grid3 topgap">
              //         <article className="card">
              //           <div className="eyebrow">Wallet balance</div>
              //           <h2>{formatTokenAmount(usdtBalance)} USDT</h2>
              //           <p>Your current USDT wallet balance.</p>
              //         </article>

              //         <article className="card">
              //           <div className="eyebrow">Collateral value</div>
              //           <h2>${formatTokenAmount(usdtBalance)}</h2>
              //           <p>Indicative value assuming 1 USDT = $1.</p>
              //         </article>

              //         <article className="card">
              //           <div className="eyebrow">Potential loan</div>
              //           <h2>{formatTokenAmount(availableLoan)} USDT</h2>
              //           <p>Illustrative amount at 3× collateral.</p>
              //         </article>
              //       </div>

              //       {usdtBalance === 0 ? (
              //         <div className="risk topgap">
              //           <strong>No USDT detected.</strong>
              //           Your connected wallet currently has no USDT on BNB Smart
              //           Chain. Add USDT to your wallet to see your estimated
              //           borrowing capacity.
              //         </div>
              //       ) : (
              //         <div className="risk topgap">
              //           <strong>Your borrowing estimate is ready.</strong>
              //           Based on your wallet balance, your illustrative
              //           borrowing capacity is {formatTokenAmount(
              //             availableLoan,
              //           )}{" "}
              //           USDT. Actual borrowing requires collateral deposit,
              //           eligibility checks and approval.
              //         </div>
              //       )}
              //     </>
              //   )}

              //   <div className="tiny topgap">
              //     Connected wallet: {shortAddress}
              //   </div>

              //   <div className="actions">
              //     <a className="btn secondary" href="#loans">
              //       View loan terms →
              //     </a>

              //     <a className="btn secondary" href="#calculator">
              //       Loan calculator →
              //     </a>
              //   </div>
              // </>
            )}
          </div>

          {isConnected && !isWrongNetwork && (
            <div className="collateral-deposit-desktop">
              <CollateralDeposit onOpenSupport={() => setSupportOpen(true)} />
            </div>
          )}
          {!isConnected && (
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
          )}
        </section>

        {/* RISK DISCLOSURE */}
        <section className="wrap section compact">
          <div className="risk danger">
            <strong>Important lending disclosure:</strong> Our minimum loan
            amount is <strong>300 USDT</strong>, with a fixed repayment term of
            3 months and an interest rate of 5% per month.
          </div>
        </section>

        {/* LOAN PRODUCT */}
        <section className="section" id="loans">
          <div className="wrap">
            <div className="sectionhead">
              <div className="eyebrow">Vaultiq loan product</div>
              <h2>One asset. Clear loan terms.</h2>
              <p>
                Vaultiq is designed around USDT collateral and USDT disbursement
                on a BSC network, subject to token verification, eligibility and
                regulatory approval.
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
                  The maximum loan is three times the accepted collateral value.
                  Loans are disburesd in USDT after collateral is deposited and
                  verified in an approved escrow arrangement.
                </p>
              </article>

              <article className="card">
                <div className="ico">5%</div>
                <h3>5% monthly interest</h3>
                <p>Illustrative simple interest of 5% per month.</p>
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
              <h2>Get Loan in 3 Easy Steps.</h2>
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
                  Vaultiq reads and evaluates the approved token balance and
                  calculates loan offer for you. Wallet balance alone is not
                  loan approval.
                </p>
              </div>

              <div className="step">
                <b>03 · Accept Loan</b>
                <p>
                  No identity verification is reqquired as we are strongly
                  committed to privacy Review the loan agreement and all
                  repayment obligations then accept your Loan.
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

            <span>© 2026 Vaultiq concept · All rights reserved</span>
          </div>
        </div>
      </footer>

      {/* CONTACT LOAN AGENT MODAL */}

      {supportOpen && (
        <div
          className="wallet-modal"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSupportOpen(false);
            }
          }}
        >
          <div
            className="wallet-dialog support-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="supportTitle"
          >
            {/* Close button */}
            <button
              className="close"
              type="button"
              aria-label="Close support dialog"
              onClick={() => setSupportOpen(false)}
            >
              ×
            </button>

            {/* Header */}
            <div className="eyebrow">VAULTIQ CUSTOMER SUPPORT</div>

            <h2 id="supportTitle">Contact Loan Agent</h2>

            <p className="modal-lead">
              We answer every message from a real person. Submit your loan
              enquiry and our support team will get back to you.
            </p>

            {/* Official telegram */}
            <Link
              href="https://t.me/VaultIq_support"
              target="_blank"
              rel="noopener noreferrer"
              className="support-telegram"
            >
              <div className="support-telegram-icon">
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21.5 3.5 2.8 10.7c-.9.35-.85 1.65.08 1.95l4.8 1.55 1.8 5.1c.3.85 1.4 1.05 2 .35l2.7-3.1 4.75 3.45c.75.55 1.8.15 2-.75L23 4.7c.2-.95-.6-1.55-1.5-1.2Z" />
                  <path d="m7.7 14.2 10-8.1-6.8 10.3" />
                </svg>
              </div>

              <div>
                <span>OFFICIAL TELEGRAM </span>
                {/* <a href="https://t.me/vaultiq" target="_blank" rel="noopener noreferrer"> */}
                Chat with VaultIQ
                {/* </a> */}
              </div>
            </Link>

            {/* Official WhatsApp */}
            <Link
              href="https://wa.me/+18738973281?text=Hello%20Vaultiq%20Support%2C%20I%20am%20visiting%20your%20website%20and%20would%20like%20to%20make%20an%20inquiry."
              target="_blank"
              rel="noopener noreferrer"
              className="support-telegram"
            >
              <div className="support-telegram-icon">
                <svg
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.7A8.5 8.5 0 1 1 20.5 11.5Z" />
                  <path d="M9 8.5c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.8 1.8c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4 0 .6.5.9 1.2 1.6 2.1 2.1.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.7.8c.3.1.4.3.4.5 0 .3-.1.8-.4 1.1-.4.4-1 .6-1.6.5-1-.2-2.2-.8-3.4-1.8-1-.9-1.8-2-2.2-3.1-.3-.9-.1-1.8.6-2.7Z" />
                </svg>
              </div>

              <div>
                <span>OFFICIAL WHATSAPP</span>
                Chat with VaultIQ
              </div>
            </Link>

            {/* Form heading */}
            <div className="support-section-heading">
              <h3>Loan enquiry details</h3>
              <p>Provide your information below to get started.</p>
            </div>

            {/* Loan enquiry form */}
            <form
              onSubmit={handleSubmit(handleLoanRequest)}
              noValidate
              className="support-form"
            >
              {/* Username */}
              <div className="support-field">
                <label htmlFor="loan-username">
                  Username <span>*</span>
                </label>

                <input
                  id="loan-username"
                  type="text"
                  placeholder="Enter your username"
                  autoComplete="username"
                  aria-invalid={Boolean(errors.username)}
                  {...register("username")}
                  className={errors.username ? "input-error" : ""}
                />

                {errors.username && (
                  <p className="support-error">{errors.username.message}</p>
                )}
              </div>

              {/* Amount */}
              <div className="support-field">
                <label htmlFor="loan-amount">
                  Requested loan amount <span>*</span>
                </label>

                <div className="support-amount-wrapper">
                  <input
                    id="loan-amount"
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    placeholder="Enter amount"
                    aria-invalid={Boolean(errors.amount)}
                    {...register("amount")}
                    className={errors.amount ? "input-error" : ""}
                  />

                  <span>USDT</span>
                </div>

                {errors.amount && (
                  <p className="support-error">{errors.amount.message}</p>
                )}
              </div>

              {/* Email */}
              <div className="support-field">
                <label htmlFor="loan-email">
                  Email address <span>*</span>
                </label>

                <input
                  id="loan-email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  {...register("email")}
                  className={errors.email ? "input-error" : ""}
                />

                {errors.email && (
                  <p className="support-error">{errors.email.message}</p>
                )}
              </div>

              {/* Phone */}
              <div className="support-field">
                <label htmlFor="loan-phone">
                  Phone number <span>*</span>
                </label>

                <input
                  id="loan-phone"
                  type="tel"
                  placeholder="Include your country code"
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.phone)}
                  {...register("phone")}
                  className={errors.phone ? "input-error" : ""}
                />

                {errors.phone && (
                  <p className="support-error">{errors.phone.message}</p>
                )}
              </div>

              {/* Submission feedback */}
              {supportMessage && (
                <div
                  className={`support-message ${
                    supportSuccess ? "success" : "error"
                  }`}
                  role="status"
                  aria-live="polite"
                >
                  {supportMessage}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                className="btn full support-submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Submitting enquiry..." : "Submit loan enquiry"}
              </button>
            </form>

            {/* Disclaimer */}
            <div className="disclaimer">
              <strong>Privacy:</strong> Your contact details will be used to
              respond to your enquiry. Never share your wallet recovery phrase
              or private keys.
            </div>
          </div>
        </div>
      )}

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
