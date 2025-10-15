import { Link } from "react-router-dom";
import { TrendingUp, Users } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import AuctionTimer from "./AuctionTimer";

export interface Auction {
  id: string;
  title: string;
  description: string;
  highestBid: number;
  startPrice: number;
  imageUrl: string;
  endTime: Date;
}

interface AuctionCardProps {
  auction: Auction;
}

const AuctionCard = ({ auction }: AuctionCardProps) => {
  console.log("got auction ", auction);
  return (
    <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 animate-fade-in">
      <div className="relative aspect-video overflow-hidden bg-muted">
        <img
          src={auction.imageUrl}
          alt={auction.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 right-3">
          <AuctionTimer endTime={auction.endTime} size="sm" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      <CardContent className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors line-clamp-1">
            {auction.title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{auction.description}</p>
        </div>

        <div className="flex items-center justify-between py-2 border-t border-border">
          <div>
            <p className="text-xs text-muted-foreground">Current Bid</p>
            <p className="text-2xl font-bold text-foreground flex items-baseline gap-1">
              <span className="text-primary">₹</span>
              {auction.highestBid.toLocaleString()}
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>100</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              <span>100</span>
            </div>
          </div>
        </div>

        <Link to={`/auction/${auction.id}`} className="block">
          <Button variant="gradient" className="w-full">
            Join Auction
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
};

export default AuctionCard;
