import express from 'express';
import { requireAuth, requireRoles } from '../auth';
import { prisma } from '../db';

const router = express.Router();

// GET all audit logs
router.get('/audit-logs', requireAuth, requireRoles(['Administrator', 'SuperAdmin']), async (req, res) => {
  try {
    const logs = await ((req as any).prisma || prisma).auditLog.findMany({
      include: { user: true },
      orderBy: { createdAt: 'desc' },
      take: 100 // limit to recent 100 for performance
    });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET single audit log
router.get('/audit-logs/:id', requireAuth, requireRoles(['Administrator', 'SuperAdmin']), async (req, res) => {
  try {
    const log = await ((req as any).prisma || prisma).auditLog.findUnique({
      where: { id: req.params.id },
      include: { user: true }
    });
    if (!log) return res.status(404).json({ error: 'Audit log not found' });
    res.json(log);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
