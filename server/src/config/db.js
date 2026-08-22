import mongoose from 'mongoose'

const MONGODB_URI =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  'mongodb://127.0.0.1:27017/dayflow'

export async function connectDB() {
  try {
    await mongoose.connect(MONGODB_URI)
    console.log(`✓ MongoDB connected: ${mongoose.connection.host || '127.0.0.1'}`)
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message)
  }
}

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected. Attempting to reconnect...')
})

mongoose.connection.on('reconnected', () => {
  console.log('✓ MongoDB reconnected.')
})

export default connectDB
