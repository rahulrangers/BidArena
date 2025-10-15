import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import Navbar from "@/components/Navbar";
import AuctionCard from "@/components/AuctionCard";
import { Input } from "@/components/ui/input";

const Index = () => {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

  useEffect(() => {
    const fetchAuctions = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/auctions`);
        if (!res.ok) throw new Error("Failed to fetch auctions");
        const data = await res.json();

        console.log("Raw backend response:", data);

        // Convert startTime and endTime strings to Date objects
        const auctionsWithDates = (data.auctions || data).map((a) => ({
          ...a,
          startTime: new Date(a.startTime),
          endTime: new Date(a.endTime),
        }));

        setAuctions(auctionsWithDates);
      } catch (err) {
        console.error("Error fetching auctions:", err);
        setError("Failed to load auctions. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchAuctions();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 space-y-4">
          <div className="text-center space-y-2">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-primary-glow to-accent bg-clip-text text-transparent">
              Live Auctions
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Bid in real-time on exclusive items and win amazing deals
            </p>
          </div>

          <div className="max-w-md mx-auto relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search auctions..." className="pl-10 bg-card" />
          </div>
        </div>

        {loading && (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">Loading auctions...</p>
          </div>
        )}

        {error && !loading && (
          <div className="text-center py-16">
            <p className="text-red-500 text-lg">{error}</p>
          </div>
        )}

        {!loading && !error && auctions.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {auctions.map((auction, index) => (
              <div key={auction.id} style={{ animationDelay: `${index * 100}ms` }}>
                <AuctionCard auction={auction} />
              </div>
            ))}
          </div>
        )}

        {!loading && !error && auctions.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">
              No active auctions at the moment. Check back soon!
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
