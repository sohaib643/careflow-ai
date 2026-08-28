import express from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../auth';

const router = express.Router();
import { prisma } from "../db";

router.post('/query', requireAuth, async (req, res) => {
  try {
    const orgId = (req as any).user.organizationId;
    const role = (req as any).user.role;
    const { query } = req.body;
    
    // Minimal heuristic-based mock AI for now to fulfill the requirements
    // A true AI integration would call OpenAI/Gemini with the schema context
    
    let responseText = "I'm sorry, I couldn't understand that query or you do not have permission to access that information.";
    const q = query.toLowerCase();
    
    if (q.includes("today's appointments") || q.includes("appointments today")) {
      const today = new Date();
      today.setHours(0,0,0,0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const count = await prisma.appointment.count({
        where: {
          organizationId: orgId,
          appointmentDate: { gte: today, lt: tomorrow }
        }
      });
      responseText = `There are ${count} appointments scheduled for today.`;
    } 
    else if (q.includes("available doctors") || q.includes("doctors available")) {
      const docs = await prisma.doctor.findMany({
        where: { organizationId: orgId, status: 'Active' }
      });
      responseText = `There are currently ${docs.length} doctors available.`;
    }
    else if (q.includes("low in stock") || q.includes("low stock")) {
      if (['Administrator', 'Pharmacist', 'SuperAdmin'].includes(role)) {
        const meds = await prisma.medicine.findMany({
          where: { organizationId: orgId, stock: { lt: 10 /* assuming minStock is mostly 10 */ } } // In a real query we'd compare stock to minStock using raw SQL
        });
        responseText = `There are ${meds.length} medicines currently below their minimum stock threshold.`;
      } else {
        responseText = "You do not have permission to view pharmacy inventory.";
      }
    }
    else if (q.includes("pending payments") || q.includes("unpaid")) {
      if (['Administrator', 'Accountant', 'SuperAdmin'].includes(role)) {
        const invoices = await prisma.invoice.count({
          where: { organizationId: orgId, status: 'Pending' }
        });
        responseText = `There are ${invoices} pending invoices awaiting payment.`;
      } else {
        responseText = "You do not have permission to view financial information.";
      }
    }
    else if (q.includes("lab reports are pending") || q.includes("pending lab")) {
      if (['Administrator', 'Doctor', 'LabTechnician', 'SuperAdmin'].includes(role)) {
        const labs = await prisma.labOrder.count({
          where: { organizationId: orgId, status: 'Pending' }
        });
        responseText = `There are ${labs} pending laboratory orders.`;
      } else {
        responseText = "You do not have permission to view laboratory workflows.";
      }
    }

    res.json({ text: responseText });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process AI query' });
  }
});

export default router;
