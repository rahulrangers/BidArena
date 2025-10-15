import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCredits } from "@/contexts/CreditsContext";

interface CreditsPurchaseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CREDIT_PACKAGES = [
  { credits: 50, price: 5, popular: false },
  { credits: 100, price: 9, popular: true },
  { credits: 250, price: 20, popular: false },
  { credits: 500, price: 35, popular: false },
];

const CreditsPurchaseModal = ({ open, onOpenChange }: CreditsPurchaseModalProps) => {
  const [selectedPackage, setSelectedPackage] = useState(CREDIT_PACKAGES[1]);
  const [processing, setProcessing] = useState(false);
  const { toast } = useToast();
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
  const { addCredits } = useCredits();

  const handlePurchase = async () => {
    try {
      setProcessing(true);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("User not authenticated");

      // Step 1: Ask backend to create a Checkout session
      const res = await fetch(`${BACKEND_URL}/api/payments/create-checkout-session`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          credits: selectedPackage.credits,
          price: selectedPackage.price,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Payment session creation failed");
      }

      const data = await res.json();
      if (!data.url) throw new Error("Stripe URL not returned");

      // Step 2: Redirect user to Stripe Checkout
      window.location.href = data.url;
    } catch (err: any) {
      toast({
        title: "Payment failed",
        description: err.message || "Could not start payment",
        variant: "destructive",
      });
      setProcessing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-2xl">Purchase Credits</DialogTitle>
          <DialogDescription>
            Choose a credit package to continue bidding in auctions
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3 my-4">
          {CREDIT_PACKAGES.map((pkg) => (
            <Card
              key={pkg.credits}
              className={`relative p-4 cursor-pointer transition-all hover:shadow-md ${
                selectedPackage.credits === pkg.credits
                  ? "border-primary ring-2 ring-primary ring-offset-2"
                  : "border-border"
              }`}
              onClick={() => setSelectedPackage(pkg)}
            >
              {pkg.popular && (
                <div className="absolute -top-2 left-1/2 -translate-x-1/2">
                  <span className="bg-accent text-accent-foreground text-xs font-semibold px-2 py-1 rounded-full">
                    Popular
                  </span>
                </div>
              )}
              <div className="text-center space-y-2">
                <div className="text-3xl font-bold text-foreground">{pkg.credits}</div>
                <div className="text-sm text-muted-foreground">Credits</div>
                <div className="text-2xl font-bold text-primary">${pkg.price}</div>
                <div className="text-xs text-muted-foreground">
                  ${(pkg.price / pkg.credits).toFixed(2)} per credit
                </div>
              </div>
              {selectedPackage.credits === pkg.credits && (
                <div className="absolute top-2 right-2">
                  <Check className="h-5 w-5 text-primary" />
                </div>
              )}
            </Card>
          ))}
        </div>

        <div className="bg-muted/50 rounded-lg p-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Credits:</span>
            <span className="font-semibold">{selectedPackage.credits}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Price:</span>
            <span className="font-semibold">${selectedPackage.price}</span>
          </div>
          <div className="border-t border-border pt-2 flex items-center justify-between">
            <span className="font-medium">Total:</span>
            <span className="text-xl font-bold text-primary">${selectedPackage.price}</span>
          </div>
        </div>

        <Button
          onClick={handlePurchase}
          disabled={processing}
          className="w-full"
          size="lg"
        >
          <CreditCard className="mr-2 h-5 w-5" />
          {processing ? "Redirecting to Stripe..." : "Purchase with Stripe"}
        </Button>

        <p className="text-xs text-center text-muted-foreground">
          Secure payment powered by Stripe. Credits are added instantly after successful payment.
        </p>
      </DialogContent>
    </Dialog>
  );
};

export default CreditsPurchaseModal;
