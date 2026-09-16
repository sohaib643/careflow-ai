import { Router } from 'express';
import { prisma } from '../db';
// Replace this with actual auth middleware paths used in the project
import { requireAuth, requireRoles } from '../auth'; 

const router = Router();


// Get all expenses
router.get('/', requireAuth, requireRoles(['Administrator', 'Accountant']), async (req: any, res) => {
  try {
    const expenses = await (prisma as any).expense.findMany({
      where: { organizationId: req.user.organizationId },
      orderBy: { date: 'desc' },
    });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
});

// Create expense
router.post('/', requireAuth, requireRoles(['Administrator', 'Accountant']), async (req: any, res) => {
  try {
    const expense = await (prisma as any).expense.create({
      data: {
        ...req.body,
        organizationId: req.user.organizationId,
      },
    });
    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create expense' });
  }
});

// Update expense
router.put('/:id', requireAuth, requireRoles(['Administrator', 'Accountant']), async (req: any, res) => {
  try {
    const expense = await (prisma as any).expense.updateMany({
      where: { id: req.params.id, organizationId: req.user.organizationId },
      data: req.body,
    });
    if (expense.count === 0) return res.status(404).json({ error: 'Expense not found' });
    res.json({ message: 'Updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update expense' });
  }
});

// Delete expense
router.delete('/:id', requireAuth, requireRoles(['Administrator', 'Accountant']), async (req: any, res) => {
  try {
    const expense = await (prisma as any).expense.deleteMany({
      where: { id: req.params.id, organizationId: req.user.organizationId },
    });
    if (expense.count === 0) return res.status(404).json({ error: 'Expense not found' });
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete expense' });
  }
});

export default router;
