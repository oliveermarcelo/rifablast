import { Router } from 'express';
import multer from 'multer';
import { parse } from 'csv-parse/sync';
import { prisma } from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';

const upload = multer({ storage: multer.memoryStorage() });
const router = Router();

router.post('/upload', requireAuth, upload.single('file'), async (req: AuthRequest, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file' });
  const rows = parse(req.file.buffer, { columns: true, trim: true });
  const contacts = rows.map((r: any) => ({
    name: r.nome || r.name,
    number: r.numero || r.number
  }));
  const unique = Array.from(new Map(contacts.map(c => [c.number, c])).values());

  await prisma.$transaction(async tx => {
    for (const c of unique) {
      await tx.contact.upsert({
        where: { userId_number: { userId: req.userId!, number: c.number } },
        update: { name: c.name },
        create: { name: c.name, number: c.number, userId: req.userId! }
      });
    }
  });

  res.json({ imported: unique.length });
});

router.post('/lists', requireAuth, async (req: AuthRequest, res) => {
  const { name, contactIds } = req.body;
  const list = await prisma.contactList.create({
    data: {
      name,
      userId: req.userId!,
      contacts: { connect: (contactIds || []).map((id: string) => ({ id })) }
    },
    include: { contacts: true }
  });
  res.json(list);
});

router.get('/lists', requireAuth, async (req: AuthRequest, res) => {
  const lists = await prisma.contactList.findMany({ where: { userId: req.userId! }, include: { contacts: true } });
  res.json(lists);
});

export default router;
