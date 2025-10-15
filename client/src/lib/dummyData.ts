import { Auction } from "@/components/AuctionCard";
import { Bid } from "@/components/BidFeed";

export const dummyAuctions: Auction[] = [
  {
    id: "1",
    title: "Vintage Rolex Submariner Watch",
    description: "Rare 1960s Rolex Submariner in excellent condition with original box and papers",
    currentBid: 125000,
    startingBid: 80000,
    imageUrl: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800&h=600&fit=crop",
    endTime: new Date(Date.now() + 45000), // 45 seconds
    totalBids: 24,
    participants: 8,
  },
  {
    id: "2",
    title: "MacBook Pro M3 Max 16-inch",
    description: "Brand new sealed MacBook Pro with M3 Max chip, 64GB RAM, 2TB SSD",
    currentBid: 285000,
    startingBid: 250000,
    imageUrl: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&h=600&fit=crop",
    endTime: new Date(Date.now() + 120000), // 2 minutes
    totalBids: 18,
    participants: 12,
  },
  {
    id: "3",
    title: "Original PlayStation 5 Console",
    description: "PS5 with 2 controllers, 5 games including Spider-Man 2 and God of War",
    currentBid: 45000,
    startingBid: 35000,
    imageUrl: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800&h=600&fit=crop",
    endTime: new Date(Date.now() + 300000), // 5 minutes
    totalBids: 42,
    participants: 15,
  },
  {
    id: "4",
    title: "Canon EOS R5 Camera Body",
    description: "Professional mirrorless camera with 45MP sensor, 8K video, barely used",
    currentBid: 195000,
    startingBid: 180000,
    imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&h=600&fit=crop",
    endTime: new Date(Date.now() + 600000), // 10 minutes
    totalBids: 31,
    participants: 9,
  },
  {
    id: "5",
    title: "Collectible Nike Air Jordan 1 Retro",
    description: "Limited edition Chicago colorway, size US 10, deadstock with original box",
    currentBid: 32000,
    startingBid: 25000,
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=600&fit=crop",
    endTime: new Date(Date.now() + 900000), // 15 minutes
    totalBids: 56,
    participants: 22,
  },
  {
    id: "6",
    title: "Gibson Les Paul Standard Electric Guitar",
    description: "Sunburst finish, 2019 model with hard case, perfect condition",
    currentBid: 165000,
    startingBid: 140000,
    imageUrl: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=800&h=600&fit=crop",
    endTime: new Date(Date.now() + 1200000), // 20 minutes
    totalBids: 19,
    participants: 7,
  },
];

export const generateDummyBids = (auctionId: string, count: number = 15): Bid[] => {
  const names = [
    "Rahul Kumar", "Priya Sharma", "Amit Patel", "Sneha Gupta", 
    "Vikram Singh", "Anjali Mehta", "Rohan Verma", "Kavita Desai",
    "Arjun Reddy", "Pooja Iyer", "Karan Shah", "Divya Nair"
  ];
  
  const bids: Bid[] = [];
  let currentAmount = dummyAuctions.find(a => a.id === auctionId)?.currentBid || 100000;
  
  for (let i = 0; i < count; i++) {
    const randomName = names[Math.floor(Math.random() * names.length)];
    const timeAgo = new Date(Date.now() - (i * 30000)); // 30 seconds apart
    
    bids.push({
      id: `${auctionId}-bid-${i}`,
      bidderName: randomName,
      amount: currentAmount,
      timestamp: timeAgo,
      isWinning: i === 0,
    });
    
    currentAmount -= Math.floor(Math.random() * 10000) + 5000; // Decrease by 5k-15k
  }
  
  return bids;
};
