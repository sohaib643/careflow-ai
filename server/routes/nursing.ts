import express from 'express';
import { prisma } from '../db';
import { requireAuth, requireRoles } from '../auth';

const router = express.Router();


// Get all nursing notes
router.get('/', requireAuth, async (req, res) => {
  try {
    const notes = await prisma.nursingNote.findMany({
      where: { organizationId: req.user?.organizationId },
      include: {
        patient: true,
        nurse: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch nursing notes' });
  }
});

// Get a single nursing note
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const note = await prisma.nursingNote.findUnique({
      where: { 
        id: req.params.id,
        organizationId: req.user?.organizationId
      },
      include: {
        patient: true,
        nurse: true,
      },
    });
    
    if (!note) {
      return res.status(404).json({ error: 'Nursing note not found' });
    }
    
    res.json(note);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch nursing note' });
  }
});

// Create a nursing note
router.post('/', requireAuth, requireRoles('Administrator', 'Nurse', 'Doctor'), async (req, res) => {
  try {
    const { patientId, nurseId, noteType, content, vitals } = req.body;
    
    const newNote = await prisma.nursingNote.create({
      data: {
        organizationId: req.user?.organizationId,
        patientId,
        nurseId,
        noteType,
        content,
        vitals: vitals || {},
      },
    });
    
    res.status(201).json(newNote);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create nursing note' });
  }
});

// Update a nursing note
router.put('/:id', requireAuth, requireRoles('Administrator', 'Nurse', 'Doctor'), async (req, res) => {
  try {
    const { patientId, nurseId, noteType, content, vitals } = req.body;
    
    const updatedNote = await prisma.nursingNote.update({
      where: { 
        id: req.params.id,
        organizationId: req.user?.organizationId
      },
      data: {
        patientId,
        nurseId,
        noteType,
        content,
        vitals,
      },
    });
    
    res.json(updatedNote);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update nursing note' });
  }
});

// Delete a nursing note
router.delete('/:id', requireAuth, requireRoles('Administrator', 'SuperAdmin'), async (req, res) => {
  try {
    await prisma.nursingNote.delete({
      where: { 
        id: req.params.id,
        organizationId: req.user?.organizationId
      },
    });
    
    res.json({ message: 'Nursing note deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete nursing note' });
  }
});

export default router;
