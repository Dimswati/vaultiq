
"use client";

import { useState } from "react";

import { formatUnits, parseUnits, isAddress, type Address } from "viem";

import { useAppKitAccount, useAppKitNetwork } from "@reown/appkit/react";

import { useReadContract, useWriteContract, usePublicClient } from "wagmi";

import { bsc } from "@reown/appkit/networks";

import USDT_ABI from "@/contracts/abis/USDT";

import CollateralDepositABI from "@/contracts/abis/CollateralDeposit";

interface CollateralDepositProps {
  onOpenSupport: () => void;
}

const BSC_CHAIN_ID = 56;

const USDT_ADDRESS = "0x55d398326f99059fF775485246999027B3197955" as Address;

const USDT_DECIMALS = 18;

// Minimum wallet balance required to qualify.
const MINIMUM_USDT = parseUnits("100", USDT_DECIMALS);

// Reserve 1 USDT in the wallet.
const RESERVED_USDT = parseUnits("1", USDT_DECIMALS);

// Loan calculation settings
const LOAN_MULTIPLIER = 3;
const MONTHLY_INTEREST_RATE = 0.05;
const LOAN_DURATION_MONTHS = 3;

const configuredAddress = process.env.NEXT_PUBLIC_COLLATERAL_CONTRACT_ADDRESS;

const ESCROW_ADDRESS =
  configuredAddress && isAddress(configuredAddress)
    ? (configuredAddress as Address)
    : undefined;

export default function CollateralDeposit({
  onOpenSupport,
}: CollateralDepositProps) {
  const { address, isConnected } = useAppKitAccount();

  const { chainId, switchNetwork } = useAppKitNetwork();

  const publicClient = usePublicClient({
    chainId: BSC_CHAIN_ID,
  });

  const { writeContractAsync } = useWriteContract();

  const [status, setStatus] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Read collateral token configured in escrow.
  const { data: collateralToken, refetch: refetchCollateralToken } =
    useReadContract({
      address: ESCROW_ADDRESS,
      abi: CollateralDepositABI,
      functionName: "collateralToken",
      chainId: BSC_CHAIN_ID,
      query: {
        enabled: Boolean(ESCROW_ADDRESS) && Number(chainId) === BSC_CHAIN_ID,
      },
    });

  const collateralTokenAddress =
    collateralToken && isAddress(collateralToken)
      ? (collateralToken as Address)
      : undefined;

  // Ensure escrow uses expected BSC USDT.
  const isSafeConfiguration =
    Boolean(ESCROW_ADDRESS) &&
    Boolean(collateralTokenAddress) &&
    collateralTokenAddress?.toLowerCase() === USDT_ADDRESS.toLowerCase();

  // Read wallet USDT balance.
  const { data: walletBalance, refetch: refetchWalletBalance } =
    useReadContract({
      address: USDT_ADDRESS,
      abi: USDT_ABI,
      functionName: "balanceOf",
      args: address ? [address as Address] : undefined,
      chainId: BSC_CHAIN_ID,
      query: {
        enabled:
          Boolean(address) && isConnected && Number(chainId) === BSC_CHAIN_ID,
      },
    });

  // Read USDT allowance.
  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: USDT_ADDRESS,
    abi: USDT_ABI,
    functionName: "allowance",
    args:
      address && ESCROW_ADDRESS
        ? [address as Address, ESCROW_ADDRESS]
        : undefined,
    chainId: BSC_CHAIN_ID,
    query: {
      enabled:
        Boolean(address) &&
        isConnected &&
        isSafeConfiguration &&
        Number(chainId) === BSC_CHAIN_ID,
    },
  });

  // Format full wallet balance.
  const walletBalanceFormatted =
    walletBalance !== undefined
      ? Number(formatUnits(walletBalance, USDT_DECIMALS))
      : 0;

  // Calculate loan figures using FULL wallet balance.
  const availableLoanBalance = walletBalanceFormatted * LOAN_MULTIPLIER;

  const monthlyInterest = availableLoanBalance * MONTHLY_INTEREST_RATE;

  const totalRepaymentAmount =
    availableLoanBalance + monthlyInterest * LOAN_DURATION_MONTHS;

  // Automatically calculate deposit amount:
  // Wallet balance minus 1 USDT.
  const depositAmount: bigint =
    walletBalance !== undefined && walletBalance > RESERVED_USDT
      ? walletBalance - RESERVED_USDT
      : BigInt(0);

  // Eligibility requires at least 100 USDT.
  const isEligible =
    walletBalance !== undefined && walletBalance >= MINIMUM_USDT;

  // Deposit transaction handler.
  const handleDeposit = async () => {
    if (!isConnected || !address) {
      setStatus("Please connect your wallet first.");
      return;
    }

    if (Number(chainId) !== BSC_CHAIN_ID) {
      setStatus("Please switch to BNB Smart Chain.");
      return;
    }

    if (!ESCROW_ADDRESS || !isSafeConfiguration) {
      setStatus("Invalid escrow configuration or collateral token mismatch.");
      return;
    }

    if (!publicClient) {
      setStatus("Unable to connect to BNB Smart Chain.");
      return;
    }

    if (walletBalance === undefined) {
      setStatus("Unable to verify your USDT wallet balance.");
      return;
    }

    try {
      setIsProcessing(true);
      setStatus("Checking your USDT wallet balance...");

      // Refresh wallet balance.
      const balanceResult = await refetchWalletBalance();

      const currentBalance = balanceResult.data;

      if (currentBalance === undefined) {
        setStatus("Unable to verify your USDT wallet balance.");
        return;
      }

      // Require at least 100 USDT.
      if (currentBalance < MINIMUM_USDT) {
        setStatus(
          "Not Eligible. Minimum wallet balance required is 100 USDT."
        );
        return;
      }

      // Reserve 1 USDT automatically.
      const parsedAmount = currentBalance - RESERVED_USDT;

      // Refresh allowance.
      setStatus("Preparing your collateral deposit...");

      const allowanceResult = await refetchAllowance();

      const currentAllowance: bigint =
        allowanceResult.data ?? allowance ?? BigInt(0);

      // Step 1: Approve USDT spending.
      if (currentAllowance < parsedAmount) {
        setStatus(
          "Please confirm the USDT approval transaction in your wallet."
        );

        const approvalHash = await writeContractAsync({
          address: USDT_ADDRESS,
          abi: USDT_ABI,
          functionName: "approve",
          args: [ESCROW_ADDRESS, parsedAmount],
          chainId: BSC_CHAIN_ID,
        });

        setStatus("Waiting for USDT approval confirmation...");

        const approvalReceipt = await publicClient.waitForTransactionReceipt({
          hash: approvalHash,
        });

        if (approvalReceipt.status !== "success") {
          throw new Error("USDT approval transaction failed.");
        }

        await refetchAllowance();
      }

      // Step 2: Deposit collateral.
      setStatus("Approval confirmed. Please confirm your collateral deposit.");

      const depositHash = await writeContractAsync({
        address: ESCROW_ADDRESS,
        abi: CollateralDepositABI,
        functionName: "deposit",
        args: [parsedAmount],
        chainId: BSC_CHAIN_ID,
      });

      setStatus("Waiting for collateral deposit confirmation...");

      const depositReceipt = await publicClient.waitForTransactionReceipt({
        hash: depositHash,
      });

      if (depositReceipt.status !== "success") {
        throw new Error("Collateral deposit transaction failed.");
      }

      // Step 3: Refresh wallet data.
      setStatus("Collateral deposit confirmed successfully!");

      await Promise.all([
        refetchWalletBalance(),
        refetchAllowance(),
        refetchCollateralToken(),
      ]);
    } catch (error: unknown) {
      console.error("Collateral deposit error:", error);

      setStatus(
        error instanceof Error
          ? error.message
          : "Transaction failed. Please try again."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // Wallet not connected.
  if (!isConnected) {
    return (
      <section className="card">
        <h3>Collateral management</h3>
        <p>Connect your wallet to manage your USDT collateral.</p>
      </section>
    );
  }

  // Wrong network.
  if (Number(chainId) !== BSC_CHAIN_ID) {
    return (
      <section className="card">
        <h3>Wrong network</h3>

        <p>Switch to BNB Smart Chain to continue.</p>

        <button className="btn" onClick={() => void switchNetwork(bsc)}>
          Switch network
        </button>
      </section>
    );
  }

  // Wait until wallet balance is fetched.
  if (walletBalance === undefined) {
    return (
      <section className="card collateral-panel">
        <div className="eyebrow">VAULTIQ · COLLATERAL</div>

        <h2>Checking wallet balance...</h2>

        <p className="tiny">
          Please wait while we verify your USDT balance.
        </p>
      </section>
    );
  }

  // Wallet has insufficient USDT.
  if (!isEligible) {
    return (
      <section className="card collateral-panel">
        <div className="eyebrow">VAULTIQ · COLLATERAL</div>

        <h2>Minimum 100 USDT Required</h2>

        <div className="risk danger topgap">
          Your wallet must hold at least 100 USDT to qualify for a loan.
          Please deposit USDT or contact Support for assistance.
        </div>

        <button
          type="button"
          className="btn full support-submit topgap"
          onClick={onOpenSupport}
        >
          Contact Loan Agent
        </button>
      </section>
    );
  }

  // Eligible wallet: Show loan figures and deposit.
  return (
    <section className="card collateral-panel">
      <div className="eyebrow">VAULTIQ · COLLATERAL</div>

      <h2>Confirm your Loan</h2>

      <div className="resultrow">
        <span>Available loan balance</span>

        <strong>
          {availableLoanBalance.toLocaleString("en-US", {
            maximumFractionDigits: 4,
          })}{" "}
          USDT
        </strong>
      </div>

      <div className="resultrow">
        <span>Monthly interest (5%)</span>

        <strong>
          {monthlyInterest.toLocaleString("en-US", {
            maximumFractionDigits: 4,
          })}{" "}
          USDT
        </strong>
      </div>

      <div className="resultrow">
        <span>Collateral token</span>

        <strong>
          {collateralTokenAddress
            ? `${collateralTokenAddress.slice(0, 6)}...${collateralTokenAddress.slice(-4)}`
            : "Loading..."}
        </strong>
      </div>

      <div className="resultrow">
        <span>Total repayment amount (3 months)</span>

        <strong>
          {totalRepaymentAmount.toLocaleString("en-US", {
            maximumFractionDigits: 4,
          })}{" "}
          USDT
        </strong>
      </div>

      <div className="resultrow">
        <span>USDT allowance</span>

        <strong>
          {allowance !== undefined
            ? Number(formatUnits(allowance, USDT_DECIMALS)).toLocaleString(
                "en-US",
                {
                  maximumFractionDigits: 4,
                }
              )
            : "Loading..."}{" "}
          USDT
        </strong>
      </div>

      {!isSafeConfiguration && (
        <div className="risk danger topgap">
          Escrow contract is not configured for the expected USDT token.
          Deposits are disabled.
        </div>
      )}

      {status && (
        <div
          className="support-message topgap"
          role="status"
          aria-live="polite"
        >
          {status}
        </div>
      )}

      <button
        type="button"
        className="btn full support-submit"
        onClick={handleDeposit}
        disabled={
          isProcessing || !isSafeConfiguration || walletBalance === undefined
        }
      >
        {isProcessing ? "Processing..." : "Accept Loan"}
      </button>

      <p className="tiny topgap">
        Your loan will be automatically processed and disbursed upon your
        confirmation and final approval.
      </p>
    </section>
  );
}


// "use client";

// import { useState } from "react";

// import {
//   formatUnits,
//   parseUnits,
//   isAddress,
//   type Address,
// } from "viem";

// import {
//   useAppKitAccount,
//   useAppKitNetwork,
// } from "@reown/appkit/react";

// import {
//   useReadContract,
//   useWriteContract,
//   usePublicClient,
// } from "wagmi";

// import { bsc } from "@reown/appkit/networks";

// import USDT_ABI from "@/contracts/abis/USDT";

// import CollateralDepositABI from "@/contracts/abis/CollateralDeposit";

// interface CollateralDepositProps {
//   onOpenSupport: () => void;
// }

// const BSC_CHAIN_ID = 56;

// const USDT_ADDRESS =
//   "0x55d398326f99059fF775485246999027B3197955" as Address;

// const USDT_DECIMALS = 18;

// const RESERVED_USDT = parseUnits("1", USDT_DECIMALS);

// const configuredAddress =
//   process.env.NEXT_PUBLIC_COLLATERAL_CONTRACT_ADDRESS;

// const ESCROW_ADDRESS =
//   configuredAddress && isAddress(configuredAddress)
//     ? (configuredAddress as Address)
//     : undefined;

// export default function CollateralDeposit({
//   onOpenSupport,
// }: CollateralDepositProps) {
//   const { address, isConnected } = useAppKitAccount();

//   const { chainId, switchNetwork } = useAppKitNetwork();

//   const publicClient = usePublicClient({
//     chainId: BSC_CHAIN_ID,
//   });

//   const { writeContractAsync } = useWriteContract();

//   const [status, setStatus] = useState("");
//   const [isProcessing, setIsProcessing] = useState(false);

//   // Read collateral token configured in escrow.
//   const {
//     data: collateralToken,
//     refetch: refetchCollateralToken,
//   } = useReadContract({
//     address: ESCROW_ADDRESS,
//     abi: CollateralDepositABI,
//     functionName: "collateralToken",
//     chainId: BSC_CHAIN_ID,
//     query: {
//       enabled:
//         Boolean(ESCROW_ADDRESS) &&
//         Number(chainId) === BSC_CHAIN_ID,
//     },
//   });

//   // Read escrow recipient.
//   const { data: recipient } = useReadContract({
//     address: ESCROW_ADDRESS,
//     abi: CollateralDepositABI,
//     functionName: "recipient",
//     chainId: BSC_CHAIN_ID,
//     query: {
//       enabled:
//         Boolean(ESCROW_ADDRESS) &&
//         Number(chainId) === BSC_CHAIN_ID,
//     },
//   });

//   const collateralTokenAddress =
//     collateralToken && isAddress(collateralToken)
//       ? (collateralToken as Address)
//       : undefined;

//   // Ensure escrow uses expected BSC USDT.
//   const isSafeConfiguration =
//     Boolean(ESCROW_ADDRESS) &&
//     Boolean(collateralTokenAddress) &&
//     collateralTokenAddress?.toLowerCase() ===
//       USDT_ADDRESS.toLowerCase();

//   // Read wallet USDT balance.
//   const {
//     data: walletBalance,
//     refetch: refetchWalletBalance,
//   } = useReadContract({
//     address: USDT_ADDRESS,
//     abi: USDT_ABI,
//     functionName: "balanceOf",
//     args: address ? [address as Address] : undefined,
//     chainId: BSC_CHAIN_ID,
//     query: {
//       enabled:
//         Boolean(address) &&
//         isConnected &&
//         Number(chainId) === BSC_CHAIN_ID,
//     },
//   });

//   // Read USDT allowance.
//   const {
//     data: allowance,
//     refetch: refetchAllowance,
//   } = useReadContract({
//     address: USDT_ADDRESS,
//     abi: USDT_ABI,
//     functionName: "allowance",
//     args:
//       address && ESCROW_ADDRESS
//         ? [address as Address, ESCROW_ADDRESS]
//         : undefined,
//     chainId: BSC_CHAIN_ID,
//     query: {
//       enabled:
//         Boolean(address) &&
//         isConnected &&
//         isSafeConfiguration &&
//         Number(chainId) === BSC_CHAIN_ID,
//     },
//   });

//   // Format wallet balance.
//   const walletBalanceFormatted =
//     walletBalance !== undefined
//       ? Number(formatUnits(walletBalance, USDT_DECIMALS))
//       : 0;

//   // Automatically calculate deposit amount:
//   // Wallet balance minus 1 USDT.
//   const depositAmount: bigint =
//     walletBalance !== undefined &&
//     walletBalance > RESERVED_USDT
//       ? walletBalance - RESERVED_USDT
//       : BigInt(0);

//   const depositAmountFormatted = Number(
//     formatUnits(depositAmount, USDT_DECIMALS),
//   );

//   // Eligibility requires more than 1 USDT.
//   const isEligible =
//     walletBalance !== undefined &&
//     walletBalance > RESERVED_USDT;

//   // Deposit transaction handler.
//   const handleDeposit = async () => {
//     if (!isConnected || !address) {
//       setStatus("Please connect your wallet first.");
//       return;
//     }

//     if (Number(chainId) !== BSC_CHAIN_ID) {
//       setStatus("Please switch to BNB Smart Chain.");
//       return;
//     }

//     if (!ESCROW_ADDRESS || !isSafeConfiguration) {
//       setStatus(
//         "Invalid escrow configuration or collateral token mismatch.",
//       );
//       return;
//     }

//     if (!publicClient) {
//       setStatus("Unable to connect to BNB Smart Chain.");
//       return;
//     }

//     if (walletBalance === undefined) {
//       setStatus("Unable to verify your USDT wallet balance.");
//       return;
//     }

//     try {
//       setIsProcessing(true);
//       setStatus("Checking your USDT wallet balance...");

//       // Refresh wallet balance.
//       const balanceResult = await refetchWalletBalance();

//       const currentBalance = balanceResult.data;

//       if (currentBalance === undefined) {
//         setStatus("Unable to verify your USDT wallet balance.");
//         return;
//       }

//       // Require more than 1 USDT.
//       if (currentBalance <= RESERVED_USDT) {
//         setStatus("Not Eligible. Contact Support.");
//         return;
//       }

//       // Reserve 1 USDT automatically.
//       const parsedAmount = currentBalance - RESERVED_USDT;

//       // Refresh allowance.
//       setStatus("Preparing your collateral deposit...");

//       const allowanceResult = await refetchAllowance();

//       const currentAllowance: bigint =
//         allowanceResult.data ?? allowance ?? BigInt(0);

//       // Step 1: Approve USDT spending.
//       if (currentAllowance < parsedAmount) {
//         setStatus(
//           "Please confirm the USDT approval transaction in your wallet.",
//         );

//         const approvalHash = await writeContractAsync({
//           address: USDT_ADDRESS,
//           abi: USDT_ABI,
//           functionName: "approve",
//           args: [ESCROW_ADDRESS, parsedAmount],
//           chainId: BSC_CHAIN_ID,
//         });

//         setStatus("Waiting for USDT approval confirmation...");

//         const approvalReceipt =
//           await publicClient.waitForTransactionReceipt({
//             hash: approvalHash,
//           });

//         if (approvalReceipt.status !== "success") {
//           throw new Error("USDT approval transaction failed.");
//         }

//         await refetchAllowance();
//       }

//       // Step 2: Deposit collateral.
//       setStatus(
//         "Approval confirmed. Please confirm your collateral deposit.",
//       );

//       const depositHash = await writeContractAsync({
//         address: ESCROW_ADDRESS,
//         abi: CollateralDepositABI,
//         functionName: "deposit",
//         args: [parsedAmount],
//         chainId: BSC_CHAIN_ID,
//       });

//       setStatus("Waiting for collateral deposit confirmation...");

//       const depositReceipt =
//         await publicClient.waitForTransactionReceipt({
//           hash: depositHash,
//         });

//       if (depositReceipt.status !== "success") {
//         throw new Error("Collateral deposit transaction failed.");
//       }

//       // Step 3: Refresh wallet data.
//       setStatus("Collateral deposit confirmed successfully!");

//       await Promise.all([
//         refetchWalletBalance(),
//         refetchAllowance(),
//         refetchCollateralToken(),
//       ]);
//     } catch (error: unknown) {
//       console.error("Collateral deposit error:", error);

//       setStatus(
//         error instanceof Error
//           ? error.message
//           : "Transaction failed. Please try again.",
//       );
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   // Wallet not connected.
//   if (!isConnected) {
//     return (
//       <section className="card">
//         <h3>Collateral management</h3>
//         <p>
//           Connect your wallet to manage your USDT collateral.
//         </p>
//       </section>
//     );
//   }

//   // Wrong network.
//   if (Number(chainId) !== BSC_CHAIN_ID) {
//     return (
//       <section className="card">
//         <h3>Wrong network</h3>

//         <p>Switch to BNB Smart Chain to continue.</p>

//         <button
//           className="btn"
//           onClick={() => void switchNetwork(bsc)}
//         >
//           Switch network
//         </button>
//       </section>
//     );
//   }

//   // Wait until wallet balance is fetched.
//   if (walletBalance === undefined) {
//     return (
//       <section className="card collateral-panel">
//         <div className="eyebrow">
//           VAULTIQ · COLLATERAL
//         </div>

//         <h2>Checking wallet balance...</h2>

//         <p className="tiny">
//           Please wait while we verify your USDT balance.
//         </p>
//       </section>
//     );
//   }

//   // ZERO USDT, LESS THAN 1 USDT, OR EXACTLY 1 USDT:
//   // Show Not Eligible and Contact Loan Agent.
//   if (!isEligible) {
//     return (
//       <section className="card collateral-panel">
//         <div className="eyebrow">
//           VAULTIQ · COLLATERAL
//         </div>

//         <h2>Wallet Not Eligible</h2>

//         <div className="risk danger topgap">
//           Your wallet does not have sufficient USDT collateral.
//           Contact Support for assistance.
//         </div>

//         <button
//           type="button"
//           className="btn full support-submit topgap"
//           onClick={onOpenSupport}
//         >
//           Contact Loan Agent
//         </button>
//       </section>
//     );
//   }

//   // Eligible wallet: Show collateral details and deposit.
//   return (
//     <section className="card collateral-panel">
//       <div className="eyebrow">
//         VAULTIQ · COLLATERAL
//       </div>

//       <h2>Confirm your Loan</h2>

//       <div className="resultrow">
//         <span>Available wallet balance</span>

//         <strong>
//           {walletBalanceFormatted.toLocaleString("en-US", {
//             maximumFractionDigits: 4,
//           })}{" "}
//           USDT
//         </strong>
//       </div>

//       <div className="resultrow">
//         <span>Automatic deposit amount</span>

//         <strong>
//           {depositAmountFormatted.toLocaleString("en-US", {
//             maximumFractionDigits: 4,
//           })}{" "}
//           USDT
//         </strong>
//       </div>

//       <div className="resultrow">
//         <span>Collateral token</span>

//         <strong>
//           {collateralTokenAddress
//             ? `${collateralTokenAddress.slice(0, 6)}...${collateralTokenAddress.slice(-4)}`
//             : "Loading..."}
//         </strong>
//       </div>

//       <div className="resultrow">
//         <span>Escrow recipient</span>

//         <strong>
//           {recipient
//             ? `${recipient.slice(0, 6)}...${recipient.slice(-4)}`
//             : "Loading..."}
//         </strong>
//       </div>

//       <div className="resultrow">
//         <span>USDT allowance</span>

//         <strong>
//           {allowance !== undefined
//             ? Number(
//                 formatUnits(allowance, USDT_DECIMALS),
//               ).toLocaleString("en-US", {
//                 maximumFractionDigits: 4,
//               })
//             : "Loading..."}{" "}
//           USDT
//         </strong>
//       </div>

//       {!isSafeConfiguration && (
//         <div className="risk danger topgap">
//           Escrow contract is not configured for the expected
//           USDT token. Deposits are disabled.
//         </div>
//       )}

//       {status && (
//         <div
//           className="support-message topgap"
//           role="status"
//           aria-live="polite"
//         >
//           {status}
//         </div>
//       )}

//       <button
//         type="button"
//         className="btn full support-submit"
//         onClick={handleDeposit}
//         disabled={
//           isProcessing ||
//           !isSafeConfiguration ||
//           walletBalance === undefined
//         }
//       >
//         {isProcessing
//           ? "Processing..."
//           : "Approve and deposit USDT"}
//       </button>

//       <p className="tiny topgap">
//         Your loan will be automatically processed and disbursed upon your confirmation and final approval.
//       </p>
//     </section>
//   );
// }
