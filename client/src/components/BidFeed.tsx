import { TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { ScrollArea } from "./ui/scroll-area";
import { Avatar, AvatarFallback } from "./ui/avatar";

export interface Bid {
  id: string;
  bidderName: string;
  amount: number;
  timestamp: string;
}

interface BidFeedProps {
  bids: Bid[];
  currentBid: number
}

const BidFeed = ({ bids, currentBid }: BidFeedProps) => {
  console.log("rendering bids ",bids)
  const formatTime = (isoDate: string) => {
    const date = new Date(isoDate);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);

    if (seconds < 60) return `${seconds}s ago`;
    if (minutes < 60) return `${minutes}m ago`;
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <TrendingUp className="h-5 w-5 text-primary" />
          Live Bid Activity
        </CardTitle>
      </CardHeader>

      <CardContent className="p-0">
        <ScrollArea className="h-[500px] px-4">
          <div className="space-y-3 pb-4">
            {bids.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No bids yet. Be the first to bid!</p>
              </div>
            ) : (
              bids.map((bid, index) => (
                <div
                  key={bid.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-all duration-300 ${
                    index === 0
                      ? "bg-accent/50 border-accent animate-bid-flash"
                      : "bg-card border-border hover:bg-muted/50"
                  }`}
                >
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-gradient-primary text-primary-foreground font-semibold">
                      {bid.bidderName.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-foreground truncate">
                      {bid.bidderName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatTime(bid.timestamp)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-lg text-primary">
                      ₹{bid.amount.toLocaleString()}
                    </p>
                    {bid.amount==currentBid && (
                      <p className="text-xs text-success font-medium">
                        Winning
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default BidFeed;
