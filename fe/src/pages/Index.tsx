import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { useWallet } from "@/contexts/WalletContext";
import { usePool } from "@/contexts/PoolContext";

const Index = () => {
  const [isCreating, setIsCreating] = useState(false);
  const { isConnected } = useWallet();
  const { createPool, pools, loading } = usePool();
  const navigate = useNavigate();

  const handleCreatePool = async () => {
    if (!isConnected) return;
    setIsCreating(true);
    try {
      const poolId = await createPool();
      navigate(`/pool/${poolId}`);
    } catch (error) {
      console.error("Failed to create pool:", error);
    } finally {
      setIsCreating(false);
    }
  };

  const poolList = Object.values(pools);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-content px-4 py-12 md:py-20">
        <Card className="border-border">
          <CardContent className="p-6 md:p-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <h1 className="text-2xl font-semibold text-foreground">
                  Create a shared pool
                </h1>
                <p className="text-muted-foreground">
                  Collect money transparently on the blockchain.
                </p>
              </div>

              <Button
                onClick={handleCreatePool}
                disabled={!isConnected || isCreating}
                className="w-full h-12 text-base"
                size="lg"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Pool...
                  </>
                ) : isConnected ? (
                  "Create Pool"
                ) : (
                  "Connect wallet to create"
                )}
              </Button>

              {!isConnected && (
                <p className="text-center text-sm text-muted-foreground">
                  Connect your wallet to get started
                </p>
              )}

              {/* Existing Pools */}
              {isConnected && (
                <div className="pt-6 border-t border-border">
                  <h2 className="text-lg font-medium text-foreground mb-4">
                    Existing Pools
                  </h2>
                  {loading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : poolList.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No pools created yet
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {poolList.map((pool) => (
                        <button
                          key={pool.id}
                          onClick={() => navigate(`/pool/${pool.id}`)}
                          className="w-full p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors text-left"
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-medium">{pool.name}</span>
                            <span className="text-muted-foreground">
                              {pool.total.toFixed(4)} ETH
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            Owner: {pool.owner.slice(0, 6)}...{pool.owner.slice(-4)}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Index;
