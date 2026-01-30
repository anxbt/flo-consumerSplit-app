import { WalletButton } from "./WalletButton";

export const Header = () => {
  return (
    <header className="w-full border-b border-border">
      <div className="mx-auto flex h-16 max-w-content items-center justify-between px-4">
        <a href="/" className="text-xl font-semibold text-foreground">
          FlowSplit
        </a>
        <WalletButton />
      </div>
    </header>
  );
};
