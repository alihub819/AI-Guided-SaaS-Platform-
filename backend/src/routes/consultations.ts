import express from 'express';
import { body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { getAIGuidance } from '../services/aiService';

const router = express.Router();
const prisma = new PrismaClient();

// Get consultations for a project
router.get('/project/:projectId', authenticate, async (req: AuthRequest, res) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.projectId },
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check permissions
    if (req.userRole === 'USER' && project.userId !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const consultations = await prisma.consultation.findMany({
      where: { projectId: req.params.projectId },
      orderBy: {
        step: 'asc',
      },
    });

    res.json(consultations);
  } catch (error) {
    console.error('Get consultations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get AI guidance for consultation step
router.post(
  '/guidance',
  authenticate,
  [
    body('projectId').isUUID(),
    body('step').isInt({ min: 1 }),
    body('currentData').optional().isObject(),
    body('question').optional().isString(),
  ],
  async (req: AuthRequest, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { projectId, step, currentData, question } = req.body;

      const project = await prisma.project.findUnique({
        where: { id: projectId },
      });

      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      // Check permissions
      if (req.userRole === 'USER' && project.userId !== req.userId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const guidance = await getAIGuidance({
        projectTitle: project.title,
        step,
        currentData: currentData || {},
        question: question || '',
      });

      res.json({ guidance });
    } catch (error) {
      console.error('Get AI guidance error:', error);
      res.status(500).json({ error: 'Failed to get AI guidance' });
    }
  }
);

// Submit consultation step
router.post(
  '/',
  authenticate,
  [
    body('projectId').isUUID(),
    body('step').isInt({ min: 1 }),
    body('data').isObject(),
  ],
  async (req: AuthRequest, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { projectId, step, data } = req.body;

      const project = await prisma.project.findUnique({
        where: { id: projectId },
      });

      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      // Check permissions
      if (req.userRole === 'USER' && project.userId !== req.userId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      // Check if consultation step already exists
      const existing = await prisma.consultation.findFirst({
        where: {
          projectId,
          step,
        },
      });

      let consultation;
      if (existing) {
        consultation = await prisma.consultation.update({
          where: { id: existing.id },
          data: {
            data,
            completed: true,
          },
        });
      } else {
        consultation = await prisma.consultation.create({
          data: {
            projectId,
            userId: req.userId!,
            step,
            data,
            completed: true,
          },
        });
      }

      res.status(201).json(consultation);
    } catch (error) {
      console.error('Submit consultation error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Mark consultation as complete
router.patch(
  '/:id/complete',
  authenticate,
  async (req: AuthRequest, res) => {
    try {
      const consultation = await prisma.consultation.findUnique({
        where: { id: req.params.id },
        include: {
          project: true,
        },
      });

      if (!consultation) {
        return res.status(404).json({ error: 'Consultation not found' });
      }

      // Check permissions
      if (req.userRole === 'USER' && consultation.project.userId !== req.userId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const updated = await prisma.consultation.update({
        where: { id: req.params.id },
        data: { completed: true },
      });

      res.json(updated);
    } catch (error) {
      console.error('Complete consultation error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

export default router;
