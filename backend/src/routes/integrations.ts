import { Router, Request, Response, NextFunction } from 'express'
import { param, validationResult } from 'express-validator'
import Integration from '../models/Integration'
import { requireAuth } from '../middleware/auth'

const router = Router()

router.use(requireAuth)

// GET /api/integrations
// Returns all active integrations for the user — powers the Integrations screen
router.get(
  '/',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const integrations = await Integration.find(
        { userId: req.userId },
        // don't send access tokens to the frontend — they're sensitive
        { accessToken: 0, refreshToken: 0 }
      )

      res.json({ integrations })
    } catch (err) {
      next(err)
    }
  }
)

// POST /api/integrations/gmail/connect
// TODO: implement real Gmail OAuth flow
//       - redirect user to Google OAuth consent screen
//       - exchange code for tokens
//       - store encrypted tokens in Integration model
//       - trigger initial sync job via BullMQ
router.post(
  '/gmail/connect',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // placeholder — just creates a mock integration record for now
      const existing = await Integration.findOne({
        userId: req.userId,
        platform: 'gmail',
      })

      if (existing) {
        res.status(409).json({
          error: 'Conflict',
          message: 'Gmail is already connected',
        })
        return
      }

      // TODO: replace fake tokens with real OAuth tokens from Google
      const integration = await Integration.create({
        userId: req.userId,
        platform: 'gmail',
        accessToken: 'placeholder_access_token',
        refreshToken: 'placeholder_refresh_token',
        isActive: true,
        tasksExtracted: 0,
      })

      res.status(201).json({
        message: 'Gmail connected (placeholder)',
        integration: {
          id: integration._id,
          platform: integration.platform,
          isActive: integration.isActive,
          tasksExtracted: integration.tasksExtracted,
        },
      })
    } catch (err) {
      next(err)
    }
  }
)

// POST /api/integrations/canvas/connect
// TODO: same pattern as gmail — Canvas uses a different OAuth flow
router.post(
  '/canvas/connect',
  async (_req: Request, res: Response): Promise<void> => {
    res.status(501).json({
      error: 'NotImplemented',
      message: 'Canvas OAuth not implemented yet',
    })
  }
)

// POST /api/integrations/slack/connect
// TODO: same pattern — Slack OAuth
router.post(
  '/slack/connect',
  async (_req: Request, res: Response): Promise<void> => {
    res.status(501).json({
      error: 'NotImplemented',
      message: 'Slack OAuth not implemented yet',
    })
  }
)

// DELETE /api/integrations/:platform
// Disconnects an integration — sets isActive to false and clears tokens
router.delete(
  '/:platform',
  [
    param('platform').isIn(['gmail', 'canvas', 'slack', 'outlook', 'notion', 'discord']),
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      res.status(400).json({ error: 'ValidationError', message: errors.array()[0].msg })
      return
    }

    try {
      const integration = await Integration.findOneAndUpdate(
        { userId: req.userId, platform: req.params.platform },
        {
          $set: {
            isActive: false,
            // wipe the tokens on disconnect — don't hold onto creds we're not using
            accessToken: '',
            refreshToken: '',
          },
        },
        { new: true }
      )

      if (!integration) {
        res.status(404).json({ error: 'NotFound', message: 'Integration not found' })
        return
      }

      res.json({ message: `${req.params.platform} disconnected` })
    } catch (err) {
      next(err)
    }
  }
)

export default router
