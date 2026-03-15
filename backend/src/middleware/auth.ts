import { Request, Response, NextFunction } from 'express'
import { verifyToken } from '@clerk/backend'

// extend Express Request so downstream handlers can access req.userId
declare global {
  namespace Express {
    interface Request {
      userId: string // Clerk user ID (the `sub` claim from the JWT)
    }
  }
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization

  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized', message: 'No token provided' })
    return
  }

  const token = authHeader.slice(7) // strip "Bearer "

  try {
    // verifyToken handles the Clerk JWT signature check using the secret key
    // the `sub` field is the Clerk user ID, which we use everywhere else
    const payload = await verifyToken(token, {
      secretKey: process.env.CLERK_SECRET_KEY,
    })

    req.userId = payload.sub
    next()
  } catch (err) {
    // don't leak details about why the token failed — just 401
    res.status(401).json({ error: 'Unauthorized', message: 'Invalid or expired token' })
  }
}
