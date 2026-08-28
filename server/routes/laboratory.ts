import express from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth, requireRoles } from '../auth';

const router = express.Router();
import { prisma } from "../db";

// Lab Orders
router.get('/lab-orders', requireAuth, async (req, res) => {
  try {
    const orgId = (req as any).user.organizationId;
    const orders = await prisma.labOrder.findMany({
      where: orgId ? { organizationId: orgId } : {},
      include: { patient: true, doctor: true, results: true },
      orderBy: { orderDate: 'desc' }
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch lab orders' });
  }
});

router.post('/lab-orders', requireAuth, requireRoles(['Administrator', 'Doctor', 'LabTechnician', 'SuperAdmin']), async (req, res) => {
  try {
    const orgId = (req as any).user.organizationId;
    const order = await prisma.labOrder.create({
      data: {
        ...req.body,
        organizationId: orgId
      },
      include: { patient: true, doctor: true }
    });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create lab order' });
  }
});

router.put('/lab-orders/:id/status', requireAuth, requireRoles(['Administrator', 'LabTechnician', 'SuperAdmin']), async (req, res) => {
  try {
    const order = await prisma.labOrder.update({
      where: { id: req.params.id },
      data: { status: req.body.status }
    });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update lab order status' });
  }
});

// Lab Results
router.post('/lab-orders/:id/results', requireAuth, requireRoles(['Administrator', 'LabTechnician', 'SuperAdmin']), async (req, res) => {
  try {
    const result = await prisma.labResult.create({
      data: {
        ...req.body,
        labOrderId: req.params.id
      }
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add lab result' });
  }
});

export default router;
