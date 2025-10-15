const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Get wallet balance
exports.getBalance = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { credits: true },
  });

  if (!user) throw new Error('User not found');
  return user.credits;
};

// Top-up credits (simulate payment success)
exports.topUpCredits = async (userId, amount) => {
  return await prisma.$transaction(async (tx) => {
    // Update user credits
    const user = await tx.user.update({
      where: { id: userId },
      data: { credits: { increment: amount } },
    });

    // Create transaction log
    const transaction = await tx.transaction.create({
      data: {
        userId,
        type: 'TOPUP',
        amount,
        status: 'SUCCESS',
      },
    });

    return transaction;
  });
};
