import { Queue } from 'bullmq';
import { redis } from '../lib/redis';

export const campaignQueue = new Queue('campaign-send', { connection: redis });
