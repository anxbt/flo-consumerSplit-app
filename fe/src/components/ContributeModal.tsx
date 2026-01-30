import { useState } from "react";
import { Loader2, Check, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useWallet } from "@/contexts/WalletContext";
import { usePool } from "@/contexts/PoolContext";

const CURRENCY = "ETH";

interface ContributeModalProps {
  poolId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type ModalState = "input" | "loading" | "success" | "error";

export const ContributeModal = ({ poolId, open, onOpenChange }: ContributeModalProps) => {
  const [amount, setAmount] = useState("");
  const [state, setState] = useState<ModalState>("input");
  const [error, setError] = useState<string>("");
  const { address } = useWallet();
  const { contribute } = usePool();

  const handleContribute = async () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0 || !address) return;

    setState("loading");
    setError("");
    try {
      await contribute(poolId, numAmount);
      setState("success");
    } catch (err: any) {
      console.error("Contribution failed:", err);
      setError(err.message || "Transaction failed");
      setState("error");
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    // Reset state after animation
    setTimeout(() => {
      setState("input");
      setAmount("");
      setError("");
    }, 200);
  };

  const isValidAmount = !isNaN(parseFloat(amount)) && parseFloat(amount) > 0;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {state === "success" ? "Contribution Complete" : state === "error" ? "Transaction Failed" : "Contribute to Pool"}
          </DialogTitle>
        </DialogHeader>

        {state === "input" && (
          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">
                Amount ({CURRENCY})
              </label>
              <Input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="0"
                step="0.01"
                className="text-lg"
              />
            </div>
            <Button
              onClick={handleContribute}
              disabled={!isValidAmount}
              className="w-full"
              size="lg"
            >
              Confirm Contribution
            </Button>
          </div>
        )}

        {state === "loading" && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Confirming transaction on blockchain...</p>
          </div>
        )}

        {state === "success" && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Check className="h-6 w-6 text-primary" />
            </div>
            <div className="text-center">
              <p className="font-medium text-foreground">
                {amount} {CURRENCY} contributed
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
            <Button onClick={() => setState("input")} variant="outline" className="mt-4">
              Try Again
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
