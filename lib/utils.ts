import { formatUnits } from "viem";

export const MINIMUM_BALANCE = 100;
export const LOAN_MULTIPLIER = 1.5;
export const MONTHLY_INTEREST_RATE = 0.1; // 10% monthly interest rate

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatToken(value: bigint | undefined, decimals: number) {
  if (value === undefined) return "—";

  return Number(formatUnits(value, decimals)).toLocaleString("en-US", {
    maximumFractionDigits: 4,
  });
}

export function shortenAddress(address?: string) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

// export const formatMoney = (value: number) =>
//   new Intl.NumberFormat("en-US", {
//     style: "currency",
//     currency: "USD",
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   }).format(value);

export const formatUSDT = (value: number) =>
  value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
