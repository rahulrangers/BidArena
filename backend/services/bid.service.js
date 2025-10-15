const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const { getIO } = require("../utils/socket");

/**
 * Place a bid safely with minimal transaction time.
 */
exports.placeBid = async ({ auctionId, userId, amount }) => {
  const io = getIO();
  let bid, auctionSnapshot;

  try {
    // 1️⃣ Critical section — single transaction for atomic balance + bid update
        const auction = await prisma.auction.findUnique({
        where: { id: auctionId },
        select: {
          id: true,
          status: true,
          highestBid: true,
          highestBidderId: true,
        },
      });
    if (!auction) throw new Error("Auction not found");
     if (auction.status !== "OPEN") throw new Error("Auction is closed");
      if (amount <= auction.highestBid)
        throw new Error("Bid must be higher than current highest bid");

      // Fetch user wallet
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { credits: true },
      });

      if (!user) throw new Error("User not found");
    if (user.credits < amount) throw new Error("Insufficient credits");
    
    bid = await prisma.$transaction(async (tx) => {
      // Deduct current bidder’s credits
      await tx.user.update({
        where: { id: userId },
        data: { credits: { decrement: amount } },
      });

      // Refund previous highest bidder (if any)
      if (auction.highestBidderId) {
        await tx.user.update({
          where: { id: auction.highestBidderId },
          data: { credits: { increment: auction.highestBid } },
        });
      }

      // Create new bid
      const newBid = await tx.bid.create({
        data: {
          auctionId,
          userId,
          amount,
        },
        include: {
          user: {
            select: { id: true, username: true },
          },
        },
      });

      // Update auction
      await tx.auction.update({
        where: { id: auctionId },
        data: {
          highestBid: amount,
          highestBidderId: userId,
        },
      });

      // Keep snapshot for post-transaction steps
      auctionSnapshot = {
        previousBidderId: auction.highestBidderId,
        previousBidAmount: auction.highestBid,
        bidderName: newBid.user.username,
      };

      return newBid;
    }, { timeout: 15000 }); // safer upper bound

    // 2️⃣ Non-critical post-transaction side effects
    try {
      // Log deduction
      await prisma.transaction.create({
        data: {
          userId,
          type: "BID_DEDUCT",
          amount,
          status: "SUCCESS",
        },
      });

      // Log refund if applicable
      if (auctionSnapshot.previousBidderId) {
        await prisma.transaction.create({
          data: {
            userId: auctionSnapshot.previousBidderId,
            type: "REFUND",
            amount: auctionSnapshot.previousBidAmount,
            status: "SUCCESS",
          },
        });
      }
    } catch (logErr) {
      console.error("⚠️ Logging transaction failed:", logErr.message);
      // continue — not critical
    }

    // 3️⃣ Notify all clients in room
    console.log(auctionSnapshot.bidderName)
    io.to(auctionId).emit("newBid", {
      auctionId,
      userId,
      bidderName: auctionSnapshot.bidderName,
      amount: bid.amount,
      timestamp: bid.createdAt,
      id: bid.id
    });

    return bid;

  } catch (err) {
    console.error("🔥 placeBid() failed:", err);
    throw err;
  }
};

/**
 * Get all bids for a specific auction
 */
exports.getBidsForAuction = async (auctionId) => {
  try {
    const bids = await prisma.bid.findMany({
      where: { auctionId },
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { id: true, username: true },
        },
      },
    });

    return bids.map((b) => ({
      id: b.id,
      bidderName: b.user.username,
      amount: b.amount,
      timestamp: b.createdAt,
    }));
  } catch (err) {
    console.error("❌ Error fetching bids:", err);
    throw new Error("Failed to fetch bids");
  }
};
