import { Router, Request, Response, NextFunction } from 'express'
import { body, validationResult } from 'express-validator'
import User from '../models/User'
import { requireAuth } from '../middleware/auth'

const router = Router()

// POST /api/auth/sync
// Called right after Clerk auth succeeds on the frontend.
// Either creates the user in our DB (first login) or updates their info.
// This is the source of truth for user data — Clerk handles the actual auth.
router.post(
  '/sync',
  requireAuth,
  [
    body('email').isEmail().normalizeEmail(),
    body('name').optional().isString().trim(),
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      res.status(400).json({ error: 'ValidationError', message: errors.array()[0].msg })
      return
    }

    try {
      const { email, name } = req.body

      // upsert — if user exists update their info, otherwise create them
      // using clerkId from the verified JWT (not from the request body, that would be unsafe)
      const user = await User.findOneAndUpdate(
        { clerkId: req.userId },
        {
          $set: {
            email,
            ...(name && { name }),
          },
          $setOnInsert: {
            clerkId: req.userId,
          },
        },
        { upsert: true, new: true, runValidators: true }
      )

      const isNewUser = user.createdAt.getTime() === user.updatedAt.getTime()

      res.status(isNewUser ? 201 : 200).json({ user })
    } catch (err) {
      next(err)
    }
  }
)

// GET /api/auth/me
// Returns the current user's profile. Mostly for the settings screen.
router.get(
  '/me',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await User.findOne({ clerkId: req.userId })
      if (!user) {
        res.status(404).json({ error: 'NotFound', message: 'User not found — call /sync first' })
        return
      }
      res.json({ user })
    } catch (err) {
      next(err)
    }
  }
)

// PATCH /api/auth/preferences
// Updates notification prefs and AI threshold from the settings screen
router.patch(
  '/preferences',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const allowedFields = [
        'aiConfidenceThreshold',
        'notificationPreferences',
      ]

      // only allow updating specific fields — don't let the user overwrite clerkId etc.
      const updates: Record<string, unknown> = {}
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field]
        }
      }

      const user = await User.findOneAndUpdate(
        { clerkId: req.userId },
        { $set: updates },
        { new: true, runValidators: true }
      )

      if (!user) {
        res.status(404).json({ error: 'NotFound', message: 'User not found' })
        return
      }

      res.json({ user })
    } catch (err) {
      next(err)
    }
  }
)

export default router
