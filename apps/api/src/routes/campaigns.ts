import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { campaignQueue } from '../jobs/queue';

const router = Router();

router.post('/', requireAuth, async (req: AuthRequest, res) => {
  const { name, message, listId } = req.body;
  const campaign = await prisma.campaign.create({
    data: { name, message, listId, userId: req.userId! },
    include: { list: { include: { contacts: true } } }
  });

  await campaignQueue.add('campaign-send', { campaignId: campaign.id, userId: req.userId! }, { removeOnComplete: true });

  res.json(campaign);
});

router.get('/', requireAuth, async (req: AuthRequest, res) => {
  const campaigns = await prisma.campaign.findMany({ where: { userId: req.userId! }, orderBy: { createdAt: 'desc' } });
  res.json(campaigns);
});

router.get('/:id/logs', requireAuth, async (req: AuthRequest, res) => {
  const logs = await prisma.messageLog.findMany({ where: { campaignId: req.params.id } });
  res.json(logs);
});

export default router;
