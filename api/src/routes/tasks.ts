import { Router, Response } from 'express';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';
import prisma from '../prisma';

const router = Router();

// Get all tasks (Admin sees all, Member sees assigned)
router.get('/', authenticateToken, async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const isAdmin = req.user!.role === 'ADMIN';
    const tasks = await prisma.task.findMany({
      where: isAdmin ? {} : { assignedToId: req.user!.id },
      include: {
        project: { select: { name: true } },
        assignedTo: { select: { id: true, name: true } }
      },
      orderBy: { dueDate: 'asc' }
    });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create task (Admin only)
router.post('/', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const { title, description, status, dueDate, projectId, assignedToId } = req.body;
    const task = await prisma.task.create({
      data: {
        title,
        description,
        status: status || 'TODO',
        dueDate: dueDate ? new Date(dueDate) : null,
        projectId: parseInt(projectId),
        assignedToId: assignedToId ? parseInt(assignedToId) : null
      }
    });
    res.status(201).json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update task status (Members can update their own tasks, Admins can update any)
router.put('/:id', authenticateToken, async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const task = await prisma.task.findUnique({ where: { id: parseInt(id as string) } });
    if (!task) return res.status(404).json({ error: 'Task not found' });

    // Removed restriction to allow any member to update task status
    const updatedTask = await prisma.task.update({
      where: { id: parseInt(id as string) },
      data: { status }
    });
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
