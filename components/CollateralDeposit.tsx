
"use client";

import { useState } from "react";

import {
  formatUnits,
  parseUnits,
  isAddress,
  type Address,
} from "viem";

import {
  useAppKitAccount,
  useAppKitNetwork,
} from "@reown/appkit/react";

import {
  useReadContract,
  useWriteContract,
  usePublicClient,
} from "wagmi";

import { bsc } from "@reown/appkit/networks";

import USDT_ABI from "@/contracts/abis/USDT";

import CollateralDepositABI from "@/contracts/abis/CollateralDeposit";

const BSC_CHAIN_ID = 56;

const USDT_ADDRESS =
  "0x55d398326f99059fF775485246999027B3197955" as Address;

const configuredAddress =
  process.env.NEXT_PUBLIC_COLLATERAL_CONTRACT_ADDRESS;

const ESCROW_ADDRESS =
  configuredAddress && isAddress(configuredAddress)
    ? (configuredAddress as Address)
    : undefined;

export default function CollateralDeposit() {
  const { address, isConnected } = useAppKitAccount();

  const { chainId, switchNetwork } = useAppKitNetwork();

  const publicClient = usePublicClient({
    chainId: BSC_CHAIN_ID,
  });

  const { writeContractAsync } = useWriteContract();

  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Read the collateral token configured in the escrow.
  const {
    data: collateralToken,
    refetch: refetchCollateralToken,
  } = useReadContract({
    address: ESCROW_ADDRESS,
    abi: CollateralDepositABI,
    functionName: "collateralToken",
    chainId: BSC_CHAIN_ID,
    query: {
      enabled:
        Boolean(ESCROW_ADDRESS) &&
        Number(chainId) === BSC_CHAIN_ID,
    },
  });

  // Read the escrow recipient.
  const {
    data: recipient,
  } = useReadContract({
    address: ESCROW_ADDRESS,
    abi: CollateralDepositABI,
    functionName: "recipient",
    chainId: BSC_CHAIN_ID,
    query: {
      enabled:
        Boolean(ESCROW_ADDRESS) &&
        Number(chainId) === BSC_CHAIN_ID,
    },
  });

  const collateralTokenAddress =
    collateralToken && isAddress(collateralToken)
      ? (collateralToken as Address)
      : undefined;

  // Ensure the escrow is configured for the expected BSC USDT.
  const isSafeConfiguration =
    Boolean(ESCROW_ADDRESS) &&
    Boolean(collateralTokenAddress) &&
    collateralTokenAddress?.toLowerCase() ===
      USDT_ADDRESS.toLowerCase();

  // Read wallet USDT balance.
  const {
    data: walletBalance,
    refetch: refetchWalletBalance,
  } = useReadContract({
    address: USDT_ADDRESS,
    abi: USDT_ABI,
    functionName: "balanceOf",
    args: address ? [address as Address] : undefined,
    chainId: BSC_CHAIN_ID,
    query: {
      enabled:
        Boolean(address) &&
        isConnected &&
        Number(chainId) === BSC_CHAIN_ID,
    },
  });

  // Read USDT allowance granted to the escrow.
  const {
    data: allowance,
    refetch: refetchAllowance,
  } = useReadContract({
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

  const walletBalanceFormatted = walletBalance
    ? Number(formatUnits(walletBalance, 18))
    : 0;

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
      setStatus(
        "Invalid escrow configuration or collateral token mismatch."
      );
      return;
    }

    if (!publicClient) {
      setStatus("Unable to connect to BNB Smart Chain.");
      return;
    }

    let parsedAmount: bigint;

    try {
      parsedAmount = parseUnits(amount, 18);
    } catch {
      setStatus("Enter a valid USDT amount.");
      return;
    }

    if (parsedAmount <= 0) {
      setStatus("Enter an amount greater than zero.");
      return;
    }

    if (
      walletBalance === undefined ||
      parsedAmount > walletBalance
    ) {
      setStatus("You do not have enough USDT in your wallet.");
      return;
    }

    try {
      setIsProcessing(true);

      setStatus("Preparing your collateral deposit...");

      // Refresh allowance before deciding whether approval is needed.
      const allowanceResult = await refetchAllowance();

      const currentAllowance =
        allowanceResult.data ?? allowance ?? 0;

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

        await publicClient.waitForTransactionReceipt({
          hash: approvalHash,
        });

        await refetchAllowance();
      }

      // Step 2: Deposit collateral using the new ABI.
      setStatus(
        "Approval confirmed. Please confirm your collateral deposit."
      );

      const depositHash = await writeContractAsync({
        address: ESCROW_ADDRESS,
        abi: CollateralDepositABI,
        functionName: "deposit",
        args: [parsedAmount],
        chainId: BSC_CHAIN_ID,
      });

      setStatus(
        "Waiting for collateral deposit confirmation..."
      );

      await publicClient.waitForTransactionReceipt({
        hash: depositHash,
      });

      // Step 3: Refresh wallet data.
      setStatus(
        "Collateral deposit confirmed successfully!"
      );

      setAmount("");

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

  if (!isConnected) {
    return (
      <section className="card">
        <h3>Collateral management</h3>
        <p>
          Connect your wallet to manage your USDT collateral.
        </p>
      </section>
    );
  }

  if (Number(chainId) !== BSC_CHAIN_ID) {
    return (
      <section className="card">
        <h3>Wrong network</h3>

        <p>
          Switch to BNB Smart Chain to continue.
        </p>

        <button
          className="btn"
          onClick={() => void switchNetwork(bsc)}
        >
          Switch network
        </button>
      </section>
    );
  }

  return (
    <section className="card collateral-panel">

      <div className="eyebrow">
        VAULTIQ · COLLATERAL
      </div>

      <h2>Deposit USDT collateral</h2>

      <div className="resultrow">
        <span>Available wallet balance</span>

        <strong>
          {walletBalanceFormatted.toLocaleString("en-US", {
            maximumFractionDigits: 4,
          })} USDT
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
        <span>Escrow recipient</span>

        <strong>
          {recipient
            ? `${recipient.slice(0, 6)}...${recipient.slice(-4)}`
            : "Loading..."}
        </strong>
      </div>

      <div className="resultrow">
        <span>USDT allowance</span>

        <strong>
          {allowance !== undefined
            ? Number(formatUnits(allowance, 18)).toLocaleString(
                "en-US",
                { maximumFractionDigits: 4 }
              )
            : "Loading..."} USDT
        </strong>
      </div>

      <div className="support-field topgap">
        <label htmlFor="collateral-deposit-amount">
          Amount to deposit
        </label>

        <input
          id="collateral-deposit-amount"
          type="number"
          min="0"
          step="any"
          inputMode="decimal"
          placeholder="Enter USDT amount"
          value={amount}
          onChange={(event) => {
            setAmount(event.currentTarget.value);
            setStatus("");
          }}
        />

        <button
          type="button"
          className="btn secondary"
          onClick={() =>
            setAmount(walletBalanceFormatted.toString())
          }
        >
          Use maximum balance
        </button>
      </div>

      {!isSafeConfiguration && (
        <div className="risk danger topgap">
          Escrow contract is not configured for the expected
          USDT token. Deposits are disabled.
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
          isProcessing ||
          !amount ||
          !isSafeConfiguration ||
          walletBalance === undefined ||
          Number(amount) <= 0 ||
          Number(amount) > walletBalanceFormatted
        }
      >
        {isProcessing
          ? "Processing..."
          : "Approve and deposit USDT"}
      </button>

      <p className="tiny topgap">
        You will first approve USDT spending and then confirm
        a separate collateral deposit transaction. Review
        the contract address and amount before signing.
      </p>

    </section>
  );
}


