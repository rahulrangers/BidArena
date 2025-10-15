const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { getIO } = require('../utils/socket');
const { AuctionStatus } = require('@prisma/client');

async function closeExpiredAuctions() {
  const io = getIO()
  console.log('Checking for expired auctions...');

  const now = new Date();

  const expiredAuctions = await prisma.auction.findMany({
    where: {
      endTime: { lte: now },
      status: AuctionStatus.OPEN
    },
    include: {
      bids: {
        orderBy: { amount: 'desc' },
        include: { user: true },
      },
      seller: true,
    },
  });

  for (const auction of expiredAuctions) {
    console.log(`Closing auction: ${auction.title}`);
    const highestBid = auction.bids[0];
    const otherBids = auction.bids.slice(1); 

    await prisma.$transaction(async (tx) => {
      await tx.auction.update({
        where: { id: auction.id },
        data: { status: 'CLOSED' },
      });

      if (highestBid) {
        await tx.user.update({
          where: { id: auction.sellerId },
          data: { credits: { increment: highestBid.amount } },
        });

        await tx.transaction.create({
          data: {
            userId: auction.sellerId,
            type: 'SALE',
            amount: highestBid.amount,
            status: 'SUCCESS',
          },
        });

        for (const bid of otherBids) {
          await tx.user.update({
            where: { id: bid.userId },
            data: { credits: { increment: bid.amount } },
          });

          await tx.transaction.create({
            data: {
              userId: bid.userId,
              type: 'REFUND',
              amount: bid.amount,
              status: 'SUCCESS',
            },
          });
        }
      }
    });

    // Notify all bidders
    if (highestBid) {
      io.to(auction.id).emit('auctionClosed', {
        auctionId: auction.id,
        winnerId: highestBid.userId,
        winningAmount: highestBid.amount,
      });

      io.to(highestBid.userId).emit('notification', {
        message: `🎉 You won "${auction.title}" for ${highestBid.amount} credits!`,
      });

      io.to(auction.sellerId).emit('notification', {
        message: `💰 Your item "${auction.title}" has been sold for ${highestBid.amount} credits.`,
      });

      for (const bid of otherBids) {
        io.to(bid.userId).emit('notification', {
          message: ` You lost the auction "${auction.title}". Your credits have been refunded.`,
        });
      }
    } else {
      io.to(auction.sellerId).emit('notification', {
        message: ` Your auction "${auction.title}" ended with no bids.`,
      });
    }
  }

  console.log('Auction close job completed.');
}

module.exports = { closeExpiredAuctions };
