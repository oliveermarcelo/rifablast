import express, { Router } from 'express';
import { stripe } from '../lib/stripe';
import { prisma } from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

router.post('/create-portal', requireAuth, async (req: AuthRequest, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId! } });
  if (!user?.stripeCustomerId) return res.status(400).json({ error: 'No customer' });
  const session = await stripe.billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: `${req.headers.origin}/dashboard`
  });
  res.json({ url: session.url });
});

router.post('/create-checkout', requireAuth, async (req: AuthRequest, res) => {
  const { priceId } = req.body;
  const user = await prisma.user.findUnique({ where: { id: req.userId! } });
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer_email: user?.email,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${req.headers.origin}/billing/success`,
    cancel_url: `${req.headers.origin}/billing/cancel`
  });
  res.json({ url: session.url });
});

export default router;
