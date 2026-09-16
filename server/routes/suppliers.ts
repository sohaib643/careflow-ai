import express from 'express';
import { requireAuth, requireRoles } from '../auth';
import { prisma } from '../db';

const router = express.Router();

// GET all suppliers
router.get('/suppliers', requireAuth, requireRoles(['Administrator', 'Pharmacist', 'SuperAdmin']), async (req, res) => {
  try {
    const suppliers = await ((req as any).prisma || prisma).supplier.findMany();
    res.json(suppliers);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET single supplier
router.get('/suppliers/:id', requireAuth, requireRoles(['Administrator', 'Pharmacist', 'SuperAdmin']), async (req, res) => {
  try {
    const supplier = await ((req as any).prisma || prisma).supplier.findUnique({
      where: { id: req.params.id }
    });
    if (!supplier) return res.status(404).json({ error: 'Supplier not found' });
    res.json(supplier);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// CREATE supplier
router.post('/suppliers', requireAuth, requireRoles(['Administrator', 'Pharmacist', 'SuperAdmin']), async (req, res) => {
  try {
    const supplier = await ((req as any).prisma || prisma).supplier.create({
      data: req.body
    });
    res.status(201).json(supplier);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// UPDATE supplier
router.put('/suppliers/:id', requireAuth, requireRoles(['Administrator', 'Pharmacist', 'SuperAdmin']), async (req, res) => {
  try {
    const supplier = await ((req as any).prisma || prisma).supplier.update({
      where: { id: req.params.id },
      data: req.body
    });
    res.json(supplier);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE supplier
router.delete('/suppliers/:id', requireAuth, requireRoles(['Administrator', 'Pharmacist', 'SuperAdmin']), async (req, res) => {
  try {
    await ((req as any).prisma || prisma).supplier.delete({
      where: { id: req.params.id }
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
