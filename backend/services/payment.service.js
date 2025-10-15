const stripe = require("../utils/stripe");
const prisma = require("../db/prisma");

exports.createCheckoutSession = async (userId, amount) => {
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: "BidArena Credits",
          },
          unit_amount: amount * 100, // amount in cents
        },
        quantity: 1,
      },
    ],
    success_url: `${process.env.FRONTEND_URL}/credits/success`,
    cancel_url: `${process.env.FRONTEND_URL}/credits/cancel`,
    metadata: { userId },
  });
  return session;
};

exports.constructEvent = (rawBody, sig) => {
  return stripe.webhooks.constructEvent(rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
};

exports.handleEvent = async (event) => {
  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const userId = session.metadata.userId;
    const amountPaid = session.amount_total / 100;

    // Add credits to user wallet
    await prisma.wallet.update({
      where: { userId },
      data: { balance: { increment: amountPaid } },
    });
  }
};
