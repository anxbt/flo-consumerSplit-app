import { useState } from "react";
import { Loader2, Check, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { usePool } from "@/contexts/PoolContext";

const CURRENCY = "ETH";

interface WithdrawModalProps {
  poolId: string;
  amount: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type ModalState = "confirm" | "loading" | "success" | "error";

export const WithdrawModal = ({ poolId, amount, open, onOpenChange }: WithdrawModalProps) => {
  const [state, setState] = useState<ModalState>("confirm");
  const [error, setError] = useState<string>("");
  const { withdraw } = usePool();

  const handleWithdraw = async () => {
    setState("loading");
    setError("");
    try {
      await withdraw(poolId);
      setState("success");
    } catch (err: any) {
      console.error("Withdrawal failed:", err);
      setError(err.message || "Transaction failed");
      setState("error");
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    // Reset state after animation
    setTimeout(() => {
      setState("confirm");
      setError("");
    }, 200);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {state === "success" ? "Withdrawal Complete" : state === "error" ? "Transaction Failed" : "Withdraw Funds"}
          </DialogTitle>
          {state === "confirm" && (
            <DialogDescription>
              This will transfer the entire pool balance to your wallet.
            </DialogDescription>
          )}
        </DialogHeader>

        {state === "confirm" && (
          <div className="space-y-6 py-4">
            <div className="rounded-lg bg-muted/50 p-4 text-center">
              <p className="text-sm text-muted-foreground">Amount to withdraw</p>
              <p className="text-2xl font-semibold text-foreground mt-1">
                {amount.toFixed(4)} {CURRENCY}
              </p>
            </div>
            <div className="flex gap-3">
              <Button onClick={handleClose} variant="outline" className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleWithdraw} className="flex-1">
                Confirm
              </Button>
            </div>
          </div>
        )}

        {state === "loading" && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Processing transaction on blockchain...</p>
          </div>
        )}

        {state === "success" && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Check className="h-6 w-6 text-primary" />
            </div>
            <div className="text-center">
              <p className="font-medium text-foreground">
                {amount.toFixed(4)} {CURRENCY} withdrawn
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Transaction confirmed on blockchain
              </p>
            </div>
            <Button onClick={handleClose} variant="outline" className="mt-4">
              Done
            </Button>
          </div>
        )}

        {state === "error" && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <AlertCircle className="h-6 w-6 text-destructive" />
            </div>
            <div className="text-center">
              <p className="font-medium text-foreground">Transaction Failed</p>
              <p className="text-sm text-muted-foreground mt-1">{error}</p>
            </div>
            <Button onClick={() => setState("confirm")} variant="outline" className="mt-4">
              Try Again
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
