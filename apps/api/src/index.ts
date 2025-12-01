import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { json, urlencoded } from 'express';
import './jobs/queue';
import authRoutes from './routes/auth';
import contactRoutes from './routes/contacts';
import campaignRoutes from './routes/campaigns';
import stripeRoutes from './routes/stripe';
import instanceRoutes from './routes/instance';
import { errorHandler } from './middleware/error';
import { stripeWebhookRouter } from './routes/stripeWebhook';
import { requireAuth } from './middleware/auth';
import { prisma } from './lib/prisma';

const app = express();
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

// Stripe webhook needs raw body before JSON middleware
app.use('/stripe/webhook', stripeWebhookRouter);
app.use(json());
app.use(urlencoded({ extended: true }));

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/auth', authRoutes);
app.use('/contacts', contactRoutes);
app.use('/campaigns', campaignRoutes);
app.use('/stripe', stripeRoutes);
app.use('/instance', instanceRoutes);

// simple profile endpoint for usage widgets
app.get('/me', requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: (req as any).userId } });
  if (!user) return res.status(404).json({ error: 'Not found' });
  const limits: Record<string, number> = { STARTER: 1000, PRO: 5000, TURBO: 20000 };
  const limit = limits[user.plan] ?? limits.STARTER;
  res.json({
    user: { id: user.id, email: user.email, plan: user.plan },
    usage: { sent: user.messagesSentThisMonth, remaining: Math.max(limit - user.messagesSentThisMonth, 0) }
  });
});

app.use(errorHandler);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
