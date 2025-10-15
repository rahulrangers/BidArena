const Stripe = require("stripe");
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

// ✅ Create checkout session
const createCheckoutSession = async (req, res) => {
  const { credits, price } = req.body;
  const userId = req.user?.id;

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: { name: `${credits} Credits` },
            unit_amount: price * 100, // Stripe expects amount in cents
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.FRONTEND_URL}/payment/success`,
      cancel_url: `${process.env.FRONTEND_URL}/payment/cancel`,
      metadata: { userId, credits: credits.toString() },
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error("❌ Stripe session creation failed:", error.message);
    res.status(500).json({ error: "Payment session creation failed" });
  }
};

// ✅ Stripe webhook to handle successful payments
const handleStripeWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    console.error("❌ Webhook signature error:", error.message);
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  // On successful checkout
  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const userId = session.metadata?.userId;
    const credits = Number(session.metadata?.credits || 0);

    if (userId && credits > 0) {
      try {
        await prisma.user.update({
          where: { id: userId },
          data: { credits: { increment: credits } },
        });
        console.log(`✅ Added ${credits} credits to user ${userId}`);
      } catch (err) {
        console.error("❌ Failed to update credits:", err);
      }
    }
  }

  res.status(200).json({ received: true });
};

// ✅ Export functions for use in routes
module.exports = {
  createCheckoutSession,
  handleStripeWebhook,
};
