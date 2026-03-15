import { Router, Request, Response, NextFunction } from 'express'
import { body, query, param, validationResult } from 'express-validator'
import Task, { TaskStatus, TaskSource } from '../models/Task'
import { requireAuth } from '../middleware/auth'

const router = Router()

// all task routes require auth
router.use(requireAuth)

// GET /api/tasks
// Supports filtering by status and source, and pagination via limit
router.get(
  '/',
  [
    query('status').optional().isIn(['todo', 'in_progress', 'done', 'dismissed']),
    query('source').optional().isIn(['gmail', 'canvas', 'slack', 'outlook', 'notion', 'discord', 'manual']),
    query('limit').optional().isInt({ min: 1, max: 200 }),
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      res.status(400).json({ error: 'ValidationError', message: errors.array()[0].msg })
      return
    }

    try {
      const filter: Record<string, unknown> = { userId: req.userId }

      if (req.query.status) {
        filter.status = req.query.status as TaskStatus
      } else {
        // by default exclude dismissed tasks — they're "deleted" from the user's perspective
        filter.status = { $ne: 'dismissed' }
      }

      if (req.query.source) {
        filter.source = req.query.source as TaskSource
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100

      const tasks = await Task.find(filter)
        .sort({ deadline: 1 }) // closest deadline first
        .limit(limit)

      res.json({ tasks })
    } catch (err) {
      next(err)
    }
  }
)

// POST /api/tasks
// Manual task creation — confidence defaults to 1.0 since the user wrote it
router.post(
  '/',
  [
    body('title').notEmpty().withMessage('title is required').trim(),
    body('deadline').notEmpty().withMessage('deadline is required').isISO8601().toDate(),
    body('estimatedMinutes').optional().isInt({ min: 1 }),
    body('priority').optional().isIn(['low', 'medium', 'high']),
    body('source').optional().isIn(['gmail', 'canvas', 'slack', 'outlook', 'notion', 'discord', 'manual']),
    body('description').optional().isString().trim(),
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      res.status(400).json({ error: 'ValidationError', message: errors.array()[0].msg })
      return
    }

    try {
      const task = await Task.create({
        userId: req.userId,
        title: req.body.title,
        deadline: req.body.deadline,
        description: req.body.description,
        estimatedMinutes: req.body.estimatedMinutes,
        priority: req.body.priority ?? 'medium',
        source: req.body.source ?? 'manual',
        confidence: 1.0, // user-created tasks are always 100% confident
      })

      res.status(201).json({ task })
    } catch (err) {
      next(err)
    }
  }
)

// PATCH /api/tasks/:id
// Used by mark complete, dismiss, reschedule, and inline edit
// Only lets you update fields that make sense to change after creation
router.patch(
  '/:id',
  [
    param('id').isMongoId().withMessage('invalid task id'),
    body('status').optional().isIn(['todo', 'in_progress', 'done', 'dismissed']),
    body('title').optional().notEmpty().trim(),
    body('deadline').optional().isISO8601().toDate(),
    body('estimatedMinutes').optional().isInt({ min: 1 }),
    body('priority').optional().isIn(['low', 'medium', 'high']),
    body('scheduledFor').optional().isISO8601().toDate(),
    body('description').optional().isString().trim(),
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      res.status(400).json({ error: 'ValidationError', message: errors.array()[0].msg })
      return
    }

    try {
      const allowedUpdates = [
        'status',
        'title',
        'deadline',
        'estimatedMinutes',
        'priority',
        'scheduledFor',
        'description',
      ]

      const updates: Record<string, unknown> = {}
      for (const field of allowedUpdates) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field]
        }
      }

      // userId check prevents users from updating each other's tasks
      const task = await Task.findOneAndUpdate(
        { _id: req.params.id, userId: req.userId },
        { $set: updates },
        { new: true, runValidators: true }
      )

      if (!task) {
        res.status(404).json({ error: 'NotFound', message: 'Task not found' })
        return
      }

      res.json({ task })
    } catch (err) {
      next(err)
    }
  }
)

// DELETE /api/tasks/:id
// Soft delete — sets status to 'dismissed' rather than actually deleting
// Keeps data for analytics and undo functionality later
router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('invalid task id')],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      res.status(400).json({ error: 'ValidationError', message: errors.array()[0].msg })
      return
    }

    try {
      const task = await Task.findOneAndUpdate(
        { _id: req.params.id, userId: req.userId },
        { $set: { status: 'dismissed' } },
        { new: true }
      )

      if (!task) {
        res.status(404).json({ error: 'NotFound', message: 'Task not found' })
        return
      }

      res.json({ message: 'Task dismissed', task })
    } catch (err) {
      next(err)
    }
  }
)

export default router
