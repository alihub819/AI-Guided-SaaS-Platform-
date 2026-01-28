import express from 'express';
import { body, validationResult } from 'express-validator';
import { PrismaClient, ProjectStatus } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { authorize } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Get all projects (user sees own, admin/manager see all)
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const where: any = {};
    
    // Regular users only see their own projects
    if (req.userRole === 'USER') {
      where.userId = req.userId;
    }

    const projects = await prisma.project.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        reviewer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            consultations: true,
            files: true,
            updates: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    res.json(projects);
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single project
router.get('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        reviewer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        consultations: {
          orderBy: {
            step: 'asc',
          },
        },
        files: {
          orderBy: {
            uploadedAt: 'desc',
          },
        },
        updates: {
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check permissions
    if (req.userRole === 'USER' && project.userId !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(project);
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create project
router.post(
  '/',
  authenticate,
  [
    body('title').trim().notEmpty(),
    body('description').optional().isString(),
  ],
  async (req: AuthRequest, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { title, description } = req.body;

      const project = await prisma.project.create({
        data: {
          title,
          description,
          userId: req.userId!,
          status: 'SUBMITTED',
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      // Create system notification for admins/managers
      const admins = await prisma.user.findMany({
        where: {
          role: {
            in: ['ADMIN', 'MANAGER'],
          },
        },
      });

      await prisma.notification.createMany({
        data: admins.map((admin) => ({
          userId: admin.id,
          projectId: project.id,
          title: 'New Project Submitted',
          message: `Project "${title}" has been submitted for review.`,
          type: 'info',
        })),
      });

      res.status(201).json(project);
    } catch (error) {
      console.error('Create project error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Update project status (admin/manager only)
router.patch(
  '/:id/status',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  [
    body('status').isIn(['SUBMITTED', 'UNDER_REVIEW', 'BUILDING', 'LIVE', 'MAINTENANCE']),
    body('reviewerId').optional().isUUID(),
  ],
  async (req: AuthRequest, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { status, reviewerId } = req.body;
      const projectId = req.params.id;

      const project = await prisma.project.findUnique({
        where: { id: projectId },
      });

      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      const updateData: any = {
        status: status as ProjectStatus,
      };

      if (status === 'UNDER_REVIEW' && reviewerId) {
        updateData.reviewerId = reviewerId;
      }

      const updatedProject = await prisma.project.update({
        where: { id: projectId },
        data: updateData,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          reviewer: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      // Create system update
      const statusMessages: Record<ProjectStatus, string> = {
        SUBMITTED: 'Project has been submitted',
        UNDER_REVIEW: 'Project is under review',
        BUILDING: 'Project is being built',
        LIVE: 'Project is now live',
        MAINTENANCE: 'Project is in maintenance mode',
      };

      await prisma.projectUpdate.create({
        data: {
          projectId,
          title: 'Status Updated',
          message: statusMessages[status as ProjectStatus],
          isSystemGenerated: true,
        },
      });

      // Notify project owner
      await prisma.notification.create({
        data: {
          userId: project.userId,
          projectId,
          title: 'Project Status Updated',
          message: `Your project "${project.title}" status has been updated to ${status.replace('_', ' ')}.`,
          type: 'info',
        },
      });

      res.json(updatedProject);
    } catch (error) {
      console.error('Update project status error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Update project (owner or admin/manager)
router.patch(
  '/:id',
  authenticate,
  [
    body('title').optional().trim().notEmpty(),
    body('description').optional().isString(),
  ],
  async (req: AuthRequest, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const project = await prisma.project.findUnique({
        where: { id: req.params.id },
      });

      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      // Check permissions
      if (req.userRole === 'USER' && project.userId !== req.userId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const updatedProject = await prisma.project.update({
        where: { id: req.params.id },
        data: req.body,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      res.json(updatedProject);
    } catch (error) {
      console.error('Update project error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

export default router;
