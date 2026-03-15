import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
import { connectDatabase } from './config/database'
import { errorHandler } from './middleware/errorHandler'
import authRoutes from './routes/auth'
import taskRoutes from './routes/tasks'
import integrationRoutes from './routes/integrations'

// load env vars before anything else touches process.env
dotenv.config()

const app = express()
const PORT = process.env.PORT ?? 3000

// helmet sets a bunch of security headers automatically — good default
app.use(helmet())

app.use(
  cors({
    origin: process.env.FRONTEND_URL ?? '*',
    credentials: true,
  })
)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// simple health check so infra/k8s knows the server is alive
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.use('/api/auth', authRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/integrations', integrationRoutes)

// error handler has to be last — express uses argument count to detect it
app.use(errorHandler)

async function start() {
  await connectDatabase()
  app.listen(PORT, () => {
    console.log(`🚀 tanzeem-api running on http://localhost:${PORT}`)
  })
}

start().catch(err => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
