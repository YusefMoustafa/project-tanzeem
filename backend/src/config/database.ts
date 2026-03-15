import mongoose from 'mongoose'

export async function connectDatabase(): Promise<void> {
  const uri = process.env.MONGODB_URI

  if (!uri) {
    throw new Error('MONGODB_URI is not set — check your .env file')
  }

  try {
    await mongoose.connect(uri)
    console.log('✅ Connected to MongoDB')
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err)
    throw err
  }
}

// log when mongoose drops the connection (e.g. Atlas timeout)
mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected')
})

// graceful shutdown — close the connection when the process exits
process.on('SIGINT', async () => {
  await mongoose.connection.close()
  console.log('MongoDB connection closed (SIGINT)')
  process.exit(0)
})
