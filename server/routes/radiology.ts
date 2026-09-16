import express from 'express';
import { prisma } from '../db';
import { requireAuth, requireRoles } from '../auth';
import { prisma } from "../db";

const router = express.Router();

// Radiology Orders
router.get('/radiology-orders', requireAuth, async (req, res) => {
  try {
    const orgId = (req as any).user.organizationId;
    const orders = await prisma.radiologyOrder.findMany({
      where: orgId ? { organizationId: orgId } : {},
      include: { patient: true, doctor: true, results: true },
      orderBy: { orderDate: 'desc' }
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch radiology orders' });
  }
});

router.post('/radiology-orders', requireAuth, requireRoles(['Administrator', 'Doctor', 'SuperAdmin']), async (req, res) => {
  try {
    const orgId = (req as any).user.organizationId;
    const order = await prisma.radiologyOrder.create({
      data: {
        ...req.body,
        organizationId: orgId
      },
      include: { patient: true, doctor: true }
    });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create radiology order' });
  }
});

router.put('/radiology-orders/:id/status', requireAuth, requireRoles(['Administrator', 'SuperAdmin']), async (req, res) => {
  try {
    const order = await prisma.radiologyOrder.update({
      where: { id: req.params.id },
      data: { status: req.body.status }
    });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update radiology order status' });
  }
});

// Radiology Results
router.post('/radiology-orders/:id/results', requireAuth, requireRoles(['Administrator', 'Doctor', 'SuperAdmin']), async (req, res) => {
  try {
    const result = await prisma.radiologyResult.create({
      data: {
        ...req.body,
        radiologyOrderId: req.params.id
      }
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add radiology result' });
  }
});

export default router;
