import 'dotenv/config';
import { Worker, Job } from 'bullmq';
import { redis } from './lib/redis';
import { prisma } from './lib/prisma';
import { sendMessage } from './lib/evolution';

type Payload = { campaignId: string; userId: string };

const limits = { STARTER: 1000, PRO: 5000, TURBO: 20000 };

// Processes campaign jobs by sending personalized messages through Evolution API.
new Worker<Payload>(
  'campaign-send',
  async (job: Job<Payload>) => {
    const { campaignId, userId } = job.data;
    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
      include: { list: { include: { contacts: true } }, user: true }
    });
    if (!campaign || !campaign.user.whatsappInstanceId) return;

    const monthUsage = campaign.user.messagesSentThisMonth;
    const limit = limits[campaign.user.plan as keyof typeof limits] ?? limits.STARTER;
    if (monthUsage >= limit) throw new Error('Message quota exceeded');

    for (const contact of campaign.list.contacts) {
      const personalized = campaign.message
        .replace('{nome}', contact.name)
        .replace('{numero}', contact.number)
        .replace('{link}', 'https://rifablast.com');
      try {
        await sendMessage(campaign.user.whatsappInstanceId!, { number: contact.number, message: personalized });
        await prisma.messageLog.create({
          data: { campaignId, contactId: contact.id, status: 'SENT' }
        });
        await prisma.campaign.update({ where: { id: campaignId }, data: { sentCount: { increment: 1 } } });
        await prisma.user.update({ where: { id: userId }, data: { messagesSentThisMonth: { increment: 1 } } });
      } catch (err: any) {
        await prisma.messageLog.create({
          data: { campaignId, contactId: contact.id, status: 'FAILED', error: err?.message }
        });
        await prisma.campaign.update({ where: { id: campaignId }, data: { failCount: { increment: 1 } } });
      }
    }

    await prisma.campaign.update({ where: { id: campaignId }, data: { status: 'COMPLETED' } });
  },
  { connection: redis }
);
