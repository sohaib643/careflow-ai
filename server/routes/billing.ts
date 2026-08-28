import express from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth, requireRoles } from '../auth';

const router = express.Router();
import { prisma } from "../db";

// Invoices
router.get('/invoices', requireAuth, async (req, res) => {
  try {
    const orgId = (req as any).user.organizationId;
    const invoices = await prisma.invoice.findMany({
      where: orgId ? { organizationId: orgId } : {},
      include: { patient: true, items: true, payments: true },
      orderBy: { invoiceDate: 'desc' }
    });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

router.post('/invoices', requireAuth, requireRoles(['Administrator', 'Accountant', 'Receptionist', 'SuperAdmin']), async (req, res) => {
  try {
    const orgId = (req as any).user.organizationId;
    const { items, ...invoiceData } = req.body;
    const invoice = await prisma.invoice.create({
      data: {
        ...invoiceData,
        organizationId: orgId,
        items: {
          create: items || []
        }
      },
      include: { items: true, patient: true }
    });
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create invoice' });
  }
});

router.get('/invoices/:id', requireAuth, async (req, res) => {
  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id: req.params.id },
      include: { patient: true, items: true, payments: true }
    });
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch invoice' });
  }
});

// Payments
router.post('/invoices/:id/payments', requireAuth, requireRoles(['Administrator', 'Accountant', 'Receptionist', 'SuperAdmin']), async (req, res) => {
  try {
    const orgId = (req as any).user.organizationId;
    
    // Create payment
    const payment = await prisma.payment.create({
      data: {
        ...req.body,
        invoiceId: req.params.id,
        organizationId: orgId
      }
    });
    
    // Update invoice status if fully paid
    const invoice = await prisma.invoice.findUnique({
      where: { id: req.params.id },
      include: { payments: true }
    });
    
    if (invoice) {
      const totalPaid = invoice.payments.reduce((sum, p) => sum + p.amount, 0);
      if (totalPaid >= invoice.total) {
        await prisma.invoice.update({
          where: { id: invoice.id },
          data: { status: 'Paid' }
        });
      } else if (totalPaid > 0) {
        await prisma.invoice.update({
          where: { id: invoice.id },
          data: { status: 'Partial' }
        });
      }
    }
    
    res.json(payment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to record payment' });
  }
});

export default router;
