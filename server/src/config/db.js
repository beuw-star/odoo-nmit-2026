import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'

let mongodInstance = null

export async function connectDB() {
  const envUri = process.env.MONGODB_URI || process.env.MONGO_URI

  // If a remote/custom URI is explicitly set, try that first
  if (envUri && !envUri.includes('localhost') && !envUri.includes('127.0.0.1')) {
    try {
      await mongoose.connect(envUri)
      console.log(`✓ MongoDB connected to remote URI: ${mongoose.connection.host}`)
      return
    } catch (error) {
      console.error('❌ MongoDB remote URI connection error:', error.message)
    }
  }

  // Try local MongoDB with a short timeout
  try {
    const localUri = envUri || 'mongodb://127.0.0.1:27017/dayflow'
    await mongoose.connect(localUri, { serverSelectionTimeoutMS: 2500 })
    console.log(`✓ MongoDB connected to local instance: ${mongoose.connection.host || '127.0.0.1'}`)
    return
  } catch (err) {
    console.warn('⚠️  Local MongoDB not running. Initializing In-Memory MongoDB...')
  }

  // Fallback to in-memory MongoDB
  try {
    mongodInstance = await MongoMemoryServer.create()
    const memoryUri = mongodInstance.getUri()
    await mongoose.connect(memoryUri)
    console.log(`✓ In-Memory MongoDB connected successfully (${memoryUri})`)
  } catch (error) {
    console.error('❌ Failed to start In-Memory MongoDB:', error.message)
  }
}

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected. Attempting to reconnect...')
})

mongoose.connection.on('reconnected', () => {
  console.log('✓ MongoDB reconnected.')
})

export default connectDB
