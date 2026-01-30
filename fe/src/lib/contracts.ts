import FlowSplitABI from "./FlowSplit.json";

export const FLOW_SPLIT_ADDRESS = "0x663F3ad617193148711d28f5334eE4Ed07016602";

export const CHAIN_ID = 31337; // Local Anvil network

export const CHAIN_CONFIG = {
  chainId: `0x${CHAIN_ID.toString(16)}`, // "0x7a69" for 31337
  chainName: "Anvil Local",
  nativeCurrency: {
    name: "Ethereum",
    symbol: "ETH",
    decimals: 18,
  },
  rpcUrls: ["http://localhost:8545"],
};

export { FlowSplitABI };
