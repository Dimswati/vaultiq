
export const CollateralDepositABI = [
  {
    type: "event",
    name: "CollateralDeposited",
    anonymous: false,
    inputs: [
      { name: "", type: "address", indexed: false },
      { name: "", type: "address", indexed: false },
      { name: "", type: "uint256", indexed: false },
      { name: "", type: "uint256", indexed: false }
    ]
  },
  {
    type: "error",
    name: "InvalidAddress",
    inputs: []
  },
  {
    type: "error",
    name: "InvalidAmount",
    inputs: []
  },
  {
    type: "error",
    name: "SafeERC20FailedOperation",
    inputs: [
      { name: "token", type: "address" }
    ]
  },
  {
    type: "function",
    name: "collateralToken",
    stateMutability: "view",
    inputs: [],
    outputs: [
      { name: "", type: "address" }
    ]
  },
  {
    type: "function",
    name: "deposit",
    stateMutability: "nonpayable",
    inputs: [
      { name: "amount", type: "uint256" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "recipient",
    stateMutability: "view",
    inputs: [],
    outputs: [
      { name: "", type: "address" }
    ]
  },
  {
    type: "constructor",
    stateMutability: "nonpayable",
    inputs: [
      { name: "", type: "address" },
      { name: "", type: "address" }
    ]
  }
] as const;

export default CollateralDepositABI;
