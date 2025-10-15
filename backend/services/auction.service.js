const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.createAuction = async ({ title, description, imageUrl, startPrice, startTime, endTime, sellerId }) => {
  if (new Date(endTime) <= new Date(startTime)) {
    throw new Error('End time must be after start time');
  }

  const auction = await prisma.auction.create({
    data: {
      title,
      description,
      imageUrl,
      startPrice,
      highestBid: startPrice,
      sellerId,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      status: 'OPEN',
    },
  });

  return auction;
};

exports.getAllAuctions = async () => {
  const auctions = await prisma.auction.findMany({
    orderBy: { createdAt: 'desc' },
  });
  return auctions;
};

exports.getAuctionById = async (id) => {
  const auction = await prisma.auction.findUnique({
    where: { id },
    include: {
      bids: {
        orderBy: { createdAt: 'desc' },
        take: 10, // last 10 bids
          include: {
          user: {
            select: { username: true }, // fetch username
          },
        },
      },
    },
  });

  if (!auction) throw new Error('Auction not found');
  return auction;
};
