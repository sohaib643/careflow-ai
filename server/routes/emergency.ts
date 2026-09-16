import express from 'express';
import { prisma } from '../db';
import { requireAuth, requireRoles } from '../auth';

const router = express.Router();


// Get all emergency cases
router.get('/', requireAuth, async (req, res) => {
  try {
    const cases = await prisma.emergencyCase.findMany({
      where: { organizationId: req.user?.organizationId },
      include: {
        patient: true,
        doctor: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(cases);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch emergency cases' });
  }
});

// Get a single emergency case
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const emergencyCase = await prisma.emergencyCase.findUnique({
      where: { 
        id: req.params.id,
        organizationId: req.user?.organizationId
      },
      include: {
        patient: true,
        doctor: true,
      },
    });
    
    if (!emergencyCase) {
      return res.status(404).json({ error: 'Emergency case not found' });
    }
    
    res.json(emergencyCase);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch emergency case' });
  }
});

// Create an emergency case
router.post('/', requireAuth, requireRoles('Administrator', 'Doctor', 'Nurse'), async (req, res) => {
  try {
    const { patientId, doctorId, triagePriority, chiefComplaint, status } = req.body;
    
    const newCase = await prisma.emergencyCase.create({
      data: {
        organizationId: req.user?.organizationId,
        patientId,
        doctorId,
        triagePriority,
        chiefComplaint,
        status: status || 'Active',
      },
    });
    
    res.status(201).json(newCase);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create emergency case' });
  }
});

// Update an emergency case
router.put('/:id', requireAuth, requireRoles('Administrator', 'Doctor', 'Nurse'), async (req, res) => {
  try {
    const { patientId, doctorId, triagePriority, chiefComplaint, status } = req.body;
    
    const updatedCase = await prisma.emergencyCase.update({
      where: { 
        id: req.params.id,
        organizationId: req.user?.organizationId
      },
      data: {
        patientId,
        doctorId,
        triagePriority,
        chiefComplaint,
        status,
      },
    });
    
    res.json(updatedCase);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update emergency case' });
  }
});

// Delete an emergency case
router.delete('/:id', requireAuth, requireRoles('Administrator', 'SuperAdmin'), async (req, res) => {
  try {
    await prisma.emergencyCase.delete({
      where: { 
        id: req.params.id,
        organizationId: req.user?.organizationId
      },
    });
    
    res.json({ message: 'Emergency case deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete emergency case' });
  }
});

export default router;
