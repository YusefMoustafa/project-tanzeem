import { Request, Response, NextFunction } from 'express'

// shape that all error responses follow — frontend can always check error + message
interface ErrorResponse {
  error: string
  message: string
}

// express detects error-handling middleware by the 4-argument signature
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // always log with timestamp so we can correlate with request logs
  console.error(`[${new Date().toISOString()}] Unhandled error:`, err.message)
  console.error(err.stack)

  // mongoose validation errors — gives a nicer message than the generic 500
  if (err.name === 'ValidationError') {
    res.status(400).json({
      error: 'ValidationError',
      message: err.message,
    } satisfies ErrorResponse)
    return
  }

  // mongoose duplicate key (e.g. unique constraint on email or sourceMessageId)
  if (err.name === 'MongoServerError' && (err as any).code === 11000) {
    res.status(409).json({
      error: 'Conflict',
      message: 'A record with that value already exists',
    } satisfies ErrorResponse)
    return
  }

  // catch-all — don't expose internal error details in production
  res.status(500).json({
    error: 'InternalServerError',
    message:
      process.env.NODE_ENV === 'production'
        ? 'Something went wrong'
        : err.message,
  } satisfies ErrorResponse)
}
