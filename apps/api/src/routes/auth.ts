import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

const router = Router();
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(2)
});

router.post('/register', async (req, res) => {
  const body = registerSchema.parse(req.body);
  const existing = await prisma.user.findUnique({ where: { email: body.email } });
  if (existing) return res.status(400).json({ error: 'Email já cadastrado' });
  const hashed = await bcrypt.hash(body.password, 10);
  const user = await prisma.user.create({ data: { ...body, password: hashed } });
  const token = jwt.sign({ userId: user.id, plan: user.plan }, process.env.JWT_SECRET!);
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, plan: user.plan } });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: 'Credenciais inválidas' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: 'Credenciais inválidas' });
  const token = jwt.sign({ userId: user.id, plan: user.plan }, process.env.JWT_SECRET!);
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, plan: user.plan } });
});

export default router;
