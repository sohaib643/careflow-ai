import { Router } from 'express';
import { prisma } from '../db';
import { requireAuth, requireRoles } from '../auth';

const router = Router();


// Get all invoices
router.get('/invoices', requireAuth, requireRoles(['Administrator', 'Accountant', 'Receptionist']), async (req: any, res) => {
  try {
    const invoices = await prisma.invoice.findMany({
      where: { organizationId: req.user.organizationId },
      include: {
        patient: { select: { firstName: true, lastName: true, patientId: true } },
        items: true,
        payments: true
      },
      orderBy: { invoiceDate: 'desc' },
    });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

// Create invoice
router.post('/invoices', requireAuth, requireRoles(['Administrator', 'Accountant', 'Receptionist']), async (req: any, res) => {
  const { items, ...invoiceData } = req.body;
  try {
    const invoice = await prisma.invoice.create({
      data: {
        ...invoiceData,
        organizationId: req.user.organizationId,
        items: {
          create: items
        }
      },
      include: { items: true, patient: true }
    });
    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create invoice' });
  }
});

// Update invoice
router.put('/invoices/:id', requireAuth, requireRoles(['Administrator', 'Accountant']), async (req: any, res) => {
  try {
    const invoice = await prisma.invoice.updateMany({
      where: { id: req.params.id, organizationId: req.user.organizationId },
      data: req.body,
    });
    if (invoice.count === 0) return res.status(404).json({ error: 'Invoice not found' });
    res.json({ message: 'Updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update invoice' });
  }
});

// Record Payment
router.post('/payments', requireAuth, requireRoles(['Administrator', 'Accountant', 'Receptionist']), async (req: any, res) => {
  try {
    const payment = await prisma.payment.create({
      data: {
        ...req.body,
        organizationId: req.user.organizationId,
      }
    });

    // Optionally update invoice status if fully paid...
    // Skipped for brevity

    res.status(201).json(payment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to record payment' });
  }
});

export default router;
