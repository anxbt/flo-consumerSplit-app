import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Contributor, truncateAddress, CURRENCY } from "@/lib/mockData";
import { useIsMobile } from "@/hooks/use-mobile";

interface ContributorListProps {
  contributors: Contributor[];
}

export const ContributorList = ({ contributors }: ContributorListProps) => {
  const [expanded, setExpanded] = useState(false);
  const isMobile = useIsMobile();

  if (contributors.length === 0) {
    return (
      <div className="text-center py-6 text-muted-foreground">
        No contributions yet
      </div>
    );
  }

  // On mobile, collapse by default
  if (isMobile && !expanded) {
    return (
      <Button
        variant="ghost"
        onClick={() => setExpanded(true)}
        className="w-full justify-between text-muted-foreground hover:text-foreground"
      >
        <span>View contributors ({contributors.length})</span>
        <ChevronDown className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <div className="space-y-3">
      {isMobile && (
        <Button
          variant="ghost"
          onClick={() => setExpanded(false)}
          className="w-full justify-between text-muted-foreground hover:text-foreground"
        >
          <span>Contributors ({contributors.length})</span>
          <ChevronUp className="h-4 w-4" />
        </Button>
      )}
      {!isMobile && (
        <p className="text-sm text-muted-foreground">
          Contributors ({contributors.length})
        </p>
      )}
      <ul className="space-y-2">
        {contributors.map((contributor, index) => (
          <li
            key={`${contributor.address}-${index}`}
            className="flex items-center justify-between py-2 border-b border-border last:border-0"
          >
            <span className="text-sm font-mono text-muted-foreground">
              {truncateAddress(contributor.address)}
            </span>
            <span className="text-sm font-medium text-foreground">
              {contributor.amount} {CURRENCY}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
