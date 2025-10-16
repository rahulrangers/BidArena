import { Link } from "react-router-dom";
import { Gavel, User, Heart } from "lucide-react";
import { Button } from "./ui/button";
import { LogOut, Plus, Coins } from "lucide-react";
import { useCredits } from "@/contexts/CreditsContext";
import CreditsPurchaseModal from "./CreditsPurchaseModal";
import { Badge } from "./ui/badge";
import { useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const Navbar = () => {
  const [showCreditsModal, setShowCreditsModal] = useState(false);
  const { credits, loading } = useCredits();
  return (
    <nav className="sticky top-0 z-50 bg-card border-b border-border shadow-sm backdrop-blur-sm bg-card/95">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="p-2 bg-gradient-primary rounded-lg shadow-glow">
              <Gavel className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
              BidFlow
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-foreground hover:text-primary transition-colors font-medium">
              Live Auctions
            </Link>
            <Link to="/my-auctions" className="text-muted-foreground hover:text-primary transition-colors">
              My Auctions
            </Link>
            <Link
              to="/favorites"
              className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
            >
              <Heart className="h-4 w-4" />
              Favorites
            </Link>
          </div>
                          <TooltipProvider>
                  <div className="flex items-center gap-2 bg-card border border-border rounded-full px-3 py-1.5 shadow-sm">
                    <Coins className="h-4 w-4 text-warning" />
                    <span className="font-semibold text-sm hidden sm:inline">
                      {loading ? "..." : credits}
                    </span>
                    <span className="font-semibold text-sm sm:hidden">
                      {loading ? "..." : credits}
                    </span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 rounded-full hover:bg-primary hover:text-primary-foreground transition-all"
                          onClick={() => setShowCreditsModal(true)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Add Credits</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </TooltipProvider>
          <div className="flex items-center gap-3">
            <Link
              to="/profile"
              >
              
            <Button variant="ghost" size="icon">
              <User className="h-5 w-5" />
              </Button>
              </Link>
            <Link
              to="/start-auction"
            >
            <Button variant="gradient" size="sm">
              Start Auction
            </Button>
            </Link>
          </div>
        </div>
      </div>
      <CreditsPurchaseModal open={showCreditsModal} onOpenChange={setShowCreditsModal} />
    </nav>
  );
};

export default Navbar;
