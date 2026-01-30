import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { ethers } from "ethers";
import { useWallet } from "./WalletContext";
import { FLOW_SPLIT_ADDRESS, FlowSplitABI } from "@/lib/contracts";

export interface Contributor {
  address: string;
  amount: number;
}

export interface Pool {
  id: string;          // poolId as string (for routing)
  poolId: number;      // actual on-chain poolId
  name: string;
  owner: string;
  total: number;       // balance in ETH
  contributors: Contributor[];
  active: boolean;
}

interface PoolContextType {
  pools: Record<string, Pool>;
  loading: boolean;
  getPool: (id: string) => Pool | undefined;
  createPool: () => Promise<string>;
  contribute: (poolId: string, amount: number) => Promise<void>;
  withdraw: (poolId: string) => Promise<void>;
  refreshPools: () => Promise<void>;
}

const PoolContext = createContext<PoolContextType | undefined>(undefined);

export const PoolProvider = ({ children }: { children: ReactNode }) => {
  const [pools, setPools] = useState<Record<string, Pool>>({});
  const [loading, setLoading] = useState(false);
  const { provider, signer, isConnected } = useWallet();

  const getContract = useCallback((withSigner: boolean = false) => {
    if (!provider) return null;
    const contractProvider = withSigner && signer ? signer : provider;
    return new ethers.Contract(FLOW_SPLIT_ADDRESS, FlowSplitABI, contractProvider);
  }, [provider, signer]);

  // Fetch all pools from the contract
  const refreshPools = useCallback(async () => {
    const contract = getContract();
    if (!contract) return;

    setLoading(true);
    try {
      const poolCount = await contract.getPoolCount();
      const count = Number(poolCount);
      
      const fetchedPools: Record<string, Pool> = {};
      
      for (let i = 0; i < count; i++) {
        const poolData = await contract.getPool(i);
        const poolId = i.toString();
        
        fetchedPools[poolId] = {
          id: poolId,
          poolId: i,
          name: `Pool #${i}`,
          owner: poolData.owner,
          total: Number(ethers.formatEther(poolData.balance)),
          contributors: [], // Events would need to be fetched for full contributor list
          active: poolData.active,
        };
      }
      
      setPools(fetchedPools);
    } catch (error) {
      console.error("Failed to fetch pools:", error);
    } finally {
      setLoading(false);
    }
  }, [getContract]);

  // Refresh pools when connected
  useEffect(() => {
    if (isConnected && provider) {
      refreshPools();
    }
  }, [isConnected, provider, refreshPools]);

  const getPool = useCallback((id: string) => {
    return pools[id];
  }, [pools]);

  const createPool = useCallback(async (): Promise<string> => {
    const contract = getContract(true);
    if (!contract || !signer) {
      throw new Error("Wallet not connected");
    }

    const tx = await contract.createPool();
    const receipt = await tx.wait();
    
    // Parse the PoolCreated event to get the poolId
    const event = receipt.logs.find((log: any) => {
      try {
        const parsed = contract.interface.parseLog(log);
        return parsed?.name === "PoolCreated";
      } catch {
        return false;
      }
    });

    let poolId: string;
    if (event) {
      const parsed = contract.interface.parseLog(event);
      poolId = parsed?.args.poolId.toString() || "0";
    } else {
      // Fallback: get pool count - 1
      const count = await contract.getPoolCount();
      poolId = (Number(count) - 1).toString();
    }

    // Refresh pools to get the new pool
    await refreshPools();
    
    return poolId;
  }, [getContract, signer, refreshPools]);

  const contribute = useCallback(async (poolId: string, amount: number) => {
    const contract = getContract(true);
    if (!contract || !signer) {
      throw new Error("Wallet not connected");
    }

    const poolIdNum = parseInt(poolId);
    const amountWei = ethers.parseEther(amount.toString());
    
    const tx = await contract.deposit(poolIdNum, { value: amountWei });
    await tx.wait();
    
    // Refresh pools to update balance
    await refreshPools();
  }, [getContract, signer, refreshPools]);

  const withdraw = useCallback(async (poolId: string) => {
    const contract = getContract(true);
    if (!contract || !signer) {
      throw new Error("Wallet not connected");
    }

    const poolIdNum = parseInt(poolId);
    
    const tx = await contract.withdraw(poolIdNum);
    await tx.wait();
    
    // Refresh pools to update balance
    await refreshPools();
  }, [getContract, signer, refreshPools]);

  return (
    <PoolContext.Provider
      value={{
        pools,
        loading,
        getPool,
        createPool,
        contribute,
        withdraw,
        refreshPools,
      }}
    >
      {children}
    </PoolContext.Provider>
  );
};

export const usePool = (): PoolContextType => {
  const context = useContext(PoolContext);
  if (context === undefined) {
    throw new Error("usePool must be used within a PoolProvider");
  }
  return context;
};
