import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Plus, Gavel } from "lucide-react";
import Navbar from "@/components/Navbar";
import AuctionTimer from "@/components/AuctionTimer";
import BidFeed from "@/components/BidFeed";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { socket } from "@/utils/socket";

interface Auction {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  startPrice: number;
  highestBid: number;
  startTime:   Date;
  endTime:  Date;
  bids?: Bid[];
}

interface Bid {
  id: string;
  bidderName: string;
  amount: number;
  timestamp: string;
}

const AuctionRoom = () => {
  const { id } = useParams();
  const [auction, setAuction] = useState<Auction | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [customBid, setCustomBid] = useState("");
  const [loading, setLoading] = useState(true);
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

  // Fetch auction details from backend
  useEffect(
    () => {
      const fetchAuction = async () => {
        try {
          const token = localStorage.getItem("token");
          const res = await fetch(`${BACKEND_URL}/api/auctions/${id}`, {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            }
          });

          if (!res.ok) throw new Error("Failed to fetch auction data");

          const data = await res.json();
          setAuction({
            ...data.auction,
            startTime: new Date(data.auction.startTime),
            endTime: new Date(data.auction.endTime)
          });
          const newbids = data.auction.bids;
          console.log("these are newbids ", newbids)
          newbids.map(x => {
            x.bidderName = x.user.username;
            x.timestamp = x.createdAt;
          })
          setBids(newbids || []);
        } catch (err) {
          console.error(err);
          toast.error(err.message || "Error loading auction");
        } finally {
          setLoading(false);
        }
      };

      if (id) fetchAuction();
    },
    [id, BACKEND_URL]
  );

  // 🔥 SOCKET.IO LIVE UPDATES
  useEffect(
    () => {
      if (!id) return;

      // Connect only if not already connected
      if (!socket.connected) socket.connect();

      socket.emit("joinAuction", id);
      console.log("Joined auction room:", id);

      // Listen for new bids
      socket.on("newBid", (newBid: Bid) => {
        console.log("Received new bid:", newBid);
        setBids(prev => [newBid, ...prev]);
        setAuction(prev => (prev ? { ...prev, highestBid: Math.max(prev.highestBid, newBid.amount) } : prev));
      });

      // Cleanup when leaving
      return () => {
        socket.emit("leaveAuction", id);
        socket.off("newBid");
        socket.disconnect();
        console.log("Left auction room:", id);
      };
    },
    [id]
  );

  // Handle placing a bid
  const handlePlaceBid = async (amount?: number) => {
    if (!auction) return;
    const bidAmount = amount || parseInt(customBid);

    if (!bidAmount || bidAmount <= auction.highestBid) {
      toast.error("Bid must be higher than current bid");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${BACKEND_URL}/api/bids`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ auctionId: auction.id, amount: bidAmount })
      });

      if (!res.ok) throw new Error("Failed to place bid");

      const newBid: Bid = await res.json();
      setCustomBid("");
      toast.success(`Bid placed successfully! ₹${bidAmount.toLocaleString()}`);
    } catch (err) {
      toast.error(err.message || "Failed to place bid");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-16 text-center">
          <p>Loading auction...</p>
        </div>
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Auction Not Found</h1>
          <Link to="/">
            <Button variant="gradient">Back to Auctions</Button>
          </Link>
        </div>
      </div>
    );
  }

  const quickBidIncrements = [1000, 5000, 10000];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-6">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6">
          <ArrowLeft className="h-4 w-4" />
          Back to Auctions
        </Link>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Section */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="overflow-hidden">
              <div className="relative aspect-video bg-muted">
                <img src={auction.imageUrl} alt={auction.title} className="w-full h-full object-cover" />
                <div className="absolute top-4 right-4">
                  <AuctionTimer endTime={new Date(auction.endTime)} size="lg" />
                </div>
              </div>

              <CardContent className="p-6 space-y-4">
                <div>
                  <h1 className="text-3xl font-bold text-foreground mb-2">{auction.title}</h1>
                  <p className="text-muted-foreground">{auction.description}</p>
                </div>

                <div className="flex items-baseline gap-2 py-4 border-y border-border">
                  <span className="text-muted-foreground text-sm">Current Bid:</span>
                  <span className="text-4xl font-bold text-primary">₹{auction.highestBid}</span>
                </div>
              </CardContent>
            </Card>

            {/* Bid Input Section */}
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-foreground">Place Your Bid</h2>
                  <Badge variant="outline" className="text-xs">
                    Min: ₹{(auction.highestBid + 1000).toLocaleString()}
                  </Badge>
                </div>

                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">₹</span>
                    <Input
                      type="number"
                      placeholder={(auction.highestBid + 5000).toLocaleString()}
                      value={customBid}
                      onChange={e => setCustomBid(e.target.value)}
                      className="pl-8 text-lg h-12"
                    />
                  </div>
                  <Button variant="gradient" size="lg" onClick={() => handlePlaceBid()} className="px-8">
                    <Gavel className="h-5 w-5 mr-2" />
                    Place Bid
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Quick bid:</span>
                  {quickBidIncrements.map(increment => (
                    <Button
                      key={increment}
                      variant="outline"
                      size="sm"
                      onClick={() => handlePlaceBid(auction.highestBid + increment)}
                    >
                      <Plus className="h-3 w-3 mr-1" />₹{increment.toLocaleString()}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Section - Bid Feed */}
          <div className="lg:col-span-1">
            <div className="sticky top-20">
              <BidFeed bids={bids} currentBid = {auction.highestBid} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AuctionRoom;
