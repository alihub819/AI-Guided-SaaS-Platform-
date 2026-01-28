import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { authorize } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Get all users (admin only)
router.get('/users', authenticate, authorize('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        _count: {
          select: {
            projects: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get dashboard stats (admin/manager)
router.get('/stats', authenticate, authorize('ADMIN', 'MANAGER'), async (req: AuthRequest, res) => {
  try {
    const [
      totalProjects,
      projectsByStatus,
      totalUsers,
      pendingReviews,
    ] = await Promise.all([
      prisma.project.count(),
      prisma.project.groupBy({
        by: ['status'],
        _count: {
          id: true,
        },
      }),
      prisma.user.count({
        where: {
          role: 'USER',
        },
      }),
      prisma.project.count({
        where: {
          status: {
            in: ['SUBMITTED', 'UNDER_REVIEW'],
          },
        },
      }),
    ]);

    res.json({
      totalProjects,
      projectsByStatus: projectsByStatus.reduce((acc, item) => {
        acc[item.status] = item._count.id;
        return acc;
      }, {} as Record<string, number>),
      totalUsers,
      pendingReviews,
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create project update (admin/manager)
router.post(
  '/projects/:id/updates',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  async (req: AuthRequest, res) => {
    try {
      const { title, message } = req.body;

      if (!title || !message) {
        return res.status(400).json({ error: 'Title and message are required' });
      }

      const project = await prisma.project.findUnique({
        where: { id: req.params.id },
      });

      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      const update = await prisma.projectUpdate.create({
        data: {
          projectId: req.params.id,
          title,
          message,
          isSystemGenerated: false,
        },
      });

      // Notify project owner
      await prisma.notification.create({
        data: {
          userId: project.userId,
          projectId: project.id,
          title,
          message,
          type: 'info',
        },
      });

      res.status(201).json(update);
    } catch (error) {
      console.error('Create project update error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

export default router;
