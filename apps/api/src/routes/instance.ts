import { Router } from 'express';
import { getInstanceStatus, getQrCode } from '../lib/evolution';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';

const router = Router();

router.get('/status', requireAuth, async (req: AuthRequest, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId! } });
  if (!user?.whatsappInstanceId) return res.json({ status: 'not_connected' });
  const status = await getInstanceStatus(user.whatsappInstanceId);
  res.json(status);
});

router.get('/qrcode', requireAuth, async (req: AuthRequest, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId! } });
  const instanceId = user?.whatsappInstanceId ?? `user-${req.userId}`;
  const qr = await getQrCode(instanceId);
  if (!user?.whatsappInstanceId) {
    await prisma.user.update({ where: { id: req.userId! }, data: { whatsappInstanceId: instanceId } });
  }
  res.json(qr);
});

export default router;
