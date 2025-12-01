import express from 'express';
import { stripe } from '../lib/stripe';
import { prisma } from '../lib/prisma';

export const stripeWebhookRouter = express.Router();

stripeWebhookRouter.post('/', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig!, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.created') {
    const subscription = event.data.object as any;
    const customerId = subscription.customer as string;
    const priceId = subscription.items.data[0].price.id;
    const plan =
      priceId === process.env.STRIPE_PRICE_PRO ? 'PRO' :
      priceId === process.env.STRIPE_PRICE_TURBO ? 'TURBO' : 'STARTER';

    await prisma.user.updateMany({
      where: { stripeCustomerId: customerId },
      data: { plan, stripeSubscriptionId: subscription.id }
    });
  }

  if (event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object as any;
    await prisma.user.updateMany({
      where: { stripeSubscriptionId: subscription.id },
      data: { plan: 'STARTER', stripeSubscriptionId: null }
    });
  }

  res.json({ received: true });
});
