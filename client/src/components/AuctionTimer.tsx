import { Clock } from "lucide-react";
import { useEffect, useState } from "react";

interface AuctionTimerProps {
  endTime: Date;
  size?: "sm" | "md" | "lg";
}

const AuctionTimer = ({ endTime, size = "md" }: AuctionTimerProps) => {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  function calculateTimeLeft() {
    const difference = endTime.getTime() - new Date().getTime();
    
    if (difference <= 0) {
      return { hours: 0, minutes: 0, seconds: 0, total: 0 };
    }

    return {
      hours: Math.floor(difference / (1000 * 60 * 60)),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
      total: difference,
    };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime]);

  const getTimerVariant = () => {
    if (timeLeft.total <= 0) return "ended";
    if (timeLeft.total < 30000) return "critical"; // < 30 seconds
    if (timeLeft.total < 60000) return "urgent"; // < 1 minute
    return "normal";
  };

  const variant = getTimerVariant();
  
  const variantStyles = {
    ended: "bg-muted text-muted-foreground",
    critical: "bg-gradient-danger text-destructive-foreground animate-pulse-glow",
    urgent: "bg-gradient-warning text-warning-foreground",
    normal: "bg-gradient-success text-success-foreground",
  };

  const sizeStyles = {
    sm: "text-xs px-2 py-1",
    md: "text-sm px-3 py-1.5",
    lg: "text-lg px-4 py-2",
  };

  const formatTime = () => {
    if (timeLeft.total <= 0) return "Ended";
    
    const parts = [];
    if (timeLeft.hours > 0) parts.push(`${timeLeft.hours}h`);
    if (timeLeft.minutes > 0 || timeLeft.hours > 0) parts.push(`${timeLeft.minutes}m`);
    parts.push(`${timeLeft.seconds}s`);
    
    return parts.join(" ");
  };

  return (
    <div className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${variantStyles[variant]} ${sizeStyles[size]} transition-all duration-300`}>
      <Clock className={size === "sm" ? "h-3 w-3" : size === "lg" ? "h-5 w-5" : "h-4 w-4"} />
      <span>{formatTime()}</span>
    </div>
  );
};

export default AuctionTimer;
