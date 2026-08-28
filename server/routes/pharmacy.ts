import express from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth, requireRoles } from '../auth';

const router = express.Router();
import { prisma } from "../db";

// Medicines
router.get('/medicines', requireAuth, async (req, res) => {
  try {
    const orgId = (req as any).user.organizationId;
    const medicines = await prisma.medicine.findMany({
      where: orgId ? { organizationId: orgId } : {},
      orderBy: { name: 'asc' }
    });
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch medicines' });
  }
});

router.post('/medicines', requireAuth, requireRoles(['Administrator', 'Pharmacist', 'SuperAdmin']), async (req, res) => {
  try {
    const orgId = (req as any).user.organizationId;
    const medicine = await prisma.medicine.create({
      data: {
        ...req.body,
        organizationId: orgId
      }
    });
    res.json(medicine);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create medicine' });
  }
});

router.put('/medicines/:id', requireAuth, requireRoles(['Administrator', 'Pharmacist', 'SuperAdmin']), async (req, res) => {
  try {
    const medicine = await prisma.medicine.update({
      where: { id: req.params.id },
      data: req.body
    });
    res.json(medicine);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update medicine' });
  }
});

// Inventory Transactions
router.post('/medicines/:id/inventory', requireAuth, requireRoles(['Administrator', 'Pharmacist', 'SuperAdmin']), async (req, res) => {
  try {
    const { type, quantity, notes } = req.body;
    
    // Create transaction and update stock in a transaction
    const [transaction, medicine] = await prisma.$transaction([
      prisma.inventoryTransaction.create({
        data: {
          medicineId: req.params.id,
          type,
          quantity,
          notes
        }
      }),
      prisma.medicine.update({
        where: { id: req.params.id },
        data: {
          stock: {
            increment: type === 'In' ? quantity : (type === 'Out' ? -quantity : quantity)
          }
        }
      })
    ]);
    
    res.json(medicine);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update inventory' });
  }
});

export default router;
