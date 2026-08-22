import mongoose, { Schema, Document, Model } from 'mongoose'
import bcrypt from 'bcrypt'
import type { UserRole } from '../../types/index.js'

// ─── Document interface ───────────────────────────────────────────────────────
export interface IUserDocument extends Document {
  employeeId: string
  email: string
  password: string
  role: UserRole
  isEmailVerified: boolean
  verificationToken?: string
  createdAt: Date
  updatedAt: Date
  comparePassword(candidate: string): Promise<boolean>
}

// ─── Schema ───────────────────────────────────────────────────────────────────
const UserSchema = new Schema<IUserDocument>(
  {
    employeeId: {
      type: String,
      required: [true, 'Employee ID is required'],
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
    },
    role: {
      type: String,
      enum: ['Admin', 'Employee', 'HR'],
      required: [true, 'Role is required'],
      default: 'Employee',
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    verificationToken: {
      type: String,
      select: false, // never returned in queries unless explicitly requested
    },
  },
  {
    timestamps: true,
  },
)

// ─── Pre-save: hash password ──────────────────────────────────────────────────
UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  this.password = await bcrypt.hash(this.password, 10)
})

// ─── Instance method: comparePassword ────────────────────────────────────────
UserSchema.methods.comparePassword = async function (
  candidate: string,
): Promise<boolean> {
  if (!this.password || !candidate) return false
  return bcrypt.compare(candidate, this.password)
}

// ─── Model ───────────────────────────────────────────────────────────────────
const User: Model<IUserDocument> = mongoose.model<IUserDocument>(
  'User',
  UserSchema,
)

export default User
