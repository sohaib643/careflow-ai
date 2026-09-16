import express from 'express';
import { requireAuth, requireRoles } from '../auth';
import { prisma } from '../db';
import bcrypt from 'bcryptjs';

const router = express.Router();

// GET all users
router.get('/users', requireAuth, requireRoles(['Administrator', 'SuperAdmin']), async (req, res) => {
  try {
    const users = await ((req as any).prisma || prisma).user.findMany({
      include: { department: true }
    });
    // Omit passwords
    const safeUsers = users.map((u: any) => {
      const { passwordHash, ...rest } = u;
      return rest;
    });
    res.json(safeUsers);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// CREATE user
router.post('/users', requireAuth, requireRoles(['Administrator', 'SuperAdmin']), async (req, res) => {
  try {
    const { password, ...userData } = req.body;
    const passwordHash = await bcrypt.hash(password || 'defaultPassword123', 10);
    
    const user = await ((req as any).prisma || prisma).user.create({
      data: {
        ...userData,
        passwordHash
      },
      include: { department: true }
    });
    const { passwordHash: _, ...safeUser } = user;
    res.status(201).json(safeUser);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// UPDATE user
router.put('/users/:id', requireAuth, requireRoles(['Administrator', 'SuperAdmin']), async (req, res) => {
  try {
    const { password, ...userData } = req.body;
    const dataToUpdate: any = { ...userData };
    
    if (password) {
      dataToUpdate.passwordHash = await bcrypt.hash(password, 10);
    }
    
    const user = await ((req as any).prisma || prisma).user.update({
      where: { id: req.params.id },
      data: dataToUpdate,
      include: { department: true }
    });
    
    const { passwordHash: _, ...safeUser } = user;
    res.json(safeUser);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE user
router.delete('/users/:id', requireAuth, requireRoles(['Administrator', 'SuperAdmin']), async (req, res) => {
  try {
    await ((req as any).prisma || prisma).user.delete({
      where: { id: req.params.id }
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
