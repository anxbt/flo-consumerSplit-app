import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { ethers } from "ethers";

// Anvil's pre-funded test accounts
const ANVIL_ACCOUNTS = [
  {
    address: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    privateKey: "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80",
  },
  {
    address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    privateKey: "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d",
  },
  {
    address: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    privateKey: "0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a",
  },
];

const RPC_URL = "http://localhost:8545";

interface WalletContextType {
  isConnected: boolean;
  isConnecting: boolean;
  address: string | null;
  provider: ethers.JsonRpcProvider | null;
  signer: ethers.Wallet | null;
  connect: (accountIndex?: number) => Promise<void>;
  disconnect: () => void;
  getBalance: () => Promise<string>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [provider, setProvider] = useState<ethers.JsonRpcProvider | null>(null);
  const [signer, setSigner] = useState<ethers.Wallet | null>(null);

  const connect = useCallback(async (accountIndex: number = 0) => {
    setIsConnecting(true);
    try {
      const jsonRpcProvider = new ethers.JsonRpcProvider(RPC_URL);
      
      // Test connection
      await jsonRpcProvider.getBlockNumber();
      
      const account = ANVIL_ACCOUNTS[accountIndex];
      const wallet = new ethers.Wallet(account.privateKey, jsonRpcProvider);
      
      setProvider(jsonRpcProvider);
      setSigner(wallet);
      setAddress(account.address);
      setIsConnected(true);
    } catch (error) {
      console.error("Failed to connect to Anvil:", error);
      throw error;
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAddress(null);
    setProvider(null);
    setSigner(null);
    setIsConnected(false);
  }, []);

  const getBalance = useCallback(async (): Promise<string> => {
    if (!provider || !address) return "0";
    const balance = await provider.getBalance(address);
    return ethers.formatEther(balance);
  }, [provider, address]);

  return (
    <WalletContext.Provider
      value={{
        isConnected,
        isConnecting,
        address,
        provider,
        signer,
        connect,
        disconnect,
        getBalance,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = (): WalletContextType => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
};
