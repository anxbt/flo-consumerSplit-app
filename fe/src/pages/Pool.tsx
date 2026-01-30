import { useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { ContributorList } from "@/components/ContributorList";
import { ContributeModal } from "@/components/ContributeModal";
import { WithdrawModal } from "@/components/WithdrawModal";
import { useWallet } from "@/contexts/WalletContext";
import { usePool } from "@/contexts/PoolContext";

const CURRENCY = "ETH";

const Pool = () => {
  const { poolId } = useParams<{ poolId: string }>();
  const { isConnected, address } = useWallet();
  const { getPool } = usePool();
  const [contributeOpen, setContributeOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  const pool = poolId ? getPool(poolId) : undefined;

  if (!pool) {
    return <Navigate to="/" replace />;
  }

  const isOwner = isConnected && address?.toLowerCase() === pool.owner.toLowerCase();
  const hasBalance = pool.total > 0;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-content px-4 py-12 md:py-20">
        <Card className="border-border">
          <CardContent className="p-6 md:p-8">
            <div className="space-y-8">
              {/* Pool Info */}
              <div className="space-y-4">
                <h1 className="text-2xl font-semibold text-foreground">
                  {pool.name}
                </h1>
                <p className="text-sm text-muted-foreground">
                  Owner: {pool.owner.slice(0, 6)}...{pool.owner.slice(-4)}
                </p>
                
                {/* Pool Total - Most visually dominant */}
                <div className="py-6">
                  <p className="text-sm text-muted-foreground mb-1">
                    Total collected
                  </p>
                  <p className="text-5xl md:text-6xl font-semibold text-foreground tracking-tight">
                    {pool.total.toFixed(4)} <span className="text-2xl md:text-3xl text-muted-foreground">{CURRENCY}</span>
                  </p>
                </div>
              </div>

              {/* Primary CTA - Contribute */}
              <Button
                onClick={() => setContributeOpen(true)}
                disabled={!isConnected}
                className="w-full h-12 text-base"
                size="lg"
              >
                {isConnected ? "Contribute" : "Connect wallet to contribute"}
              </Button>

              {/* Owner action - Secondary styling */}
              {isOwner && hasBalance && (
                <Button
                  onClick={() => setWithdrawOpen(true)}
                  variant="outline"
                  className="w-full h-12 text-base"
                  size="lg"
                >
                  Withdraw Funds
                </Button>
              )}

              {/* Contributors List */}
              <div className="pt-4 border-t border-border">
                <ContributorList contributors={pool.contributors} />
              </div>

              {!isConnected && (
                <p className="text-center text-sm text-muted-foreground">
                  Connect your wallet to contribute
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </main>

      <ContributeModal
        poolId={pool.id}
        open={contributeOpen}
        onOpenChange={setContributeOpen}
      />

      {isOwner && (
        <WithdrawModal
          poolId={pool.id}
          amount={pool.total}
          open={withdrawOpen}
          onOpenChange={setWithdrawOpen}
        />
      )}
    </div>
  );
};

export default Pool;
