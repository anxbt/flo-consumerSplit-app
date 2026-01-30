// Fixed mock data - consistent throughout session
export const MOCK_WALLET_ADDRESS = "0x1a2b3c4d5e6f7890abcdef1234567890abcd3c4d";

export const truncateAddress = (address: string): string => {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export interface Contributor {
  address: string;
  amount: number;
}

export interface Pool {
  id: string;
  name: string;
  owner: string;
  total: number;
  contributors: Contributor[];
  splitMode: "owner" | "equal";
}

// Fixed mock pool data
export const MOCK_POOLS: Record<string, Pool> = {
  "team-dinner": {
    id: "team-dinner",
    name: "Team Dinner Fund",
    owner: MOCK_WALLET_ADDRESS,
    total: 12.4,
    contributors: [
      { address: "0x4e5f6a7b8c9d0e1f2345678901234567890a6a7b", amount: 3.0 },
      { address: "0x8c9d0e1f2a3b4c5d6789012345678901234b0e1f", amount: 5.2 },
      { address: "0x2g3h4i5j6k7l8m9n0123456789012345678h4i5j", amount: 4.2 },
    ],
    splitMode: "owner",
  },
};

export const CURRENCY = "FLOW";
