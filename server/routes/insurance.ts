import { Router } from 'express';
import { prisma } from '../db';
import { requireAuth, requireRoles } from '../auth';

const router = Router();


// Get patient insurance records
router.get('/', requireAuth, requireRoles(['Administrator', 'Receptionist', 'Accountant']), async (req: any, res) => {
  try {
    const insurance = await (prisma as any).patientInsurance.findMany({
      where: { organizationId: req.user.organizationId },
      include: { patient: { select: { firstName: true, lastName: true, patientId: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(insurance);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch insurance records' });
  }
});

// Create insurance
router.post('/', requireAuth, requireRoles(['Administrator', 'Receptionist', 'Accountant']), async (req: any, res) => {
  try {
    const insurance = await (prisma as any).patientInsurance.create({
      data: {
        ...req.body,
        organizationId: req.user.organizationId,
      },
    });
    res.status(201).json(insurance);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create insurance record' });
  }
});

// Update insurance
router.put('/:id', requireAuth, requireRoles(['Administrator', 'Receptionist', 'Accountant']), async (req: any, res) => {
  try {
    const insurance = await (prisma as any).patientInsurance.updateMany({
      where: { id: req.params.id, organizationId: req.user.organizationId },
      data: req.body,
    });
    if (insurance.count === 0) return res.status(404).json({ error: 'Insurance record not found' });
    res.json({ message: 'Updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update insurance record' });
  }
});

// Delete insurance
router.delete('/:id', requireAuth, requireRoles(['Administrator', 'Accountant']), async (req: any, res) => {
  try {
    const insurance = await (prisma as any).patientInsurance.deleteMany({
      where: { id: req.params.id, organizationId: req.user.organizationId },
    });
    if (insurance.count === 0) return res.status(404).json({ error: 'Insurance record not found' });
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete insurance record' });
  }
});

export default router;
