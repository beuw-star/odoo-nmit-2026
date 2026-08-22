import mongoose from 'mongoose'
import bcrypt from 'bcrypt'

const { Schema, model, models } = mongoose

const UserSchema = new Schema(
  {
    employeeId: {
      type: String,
      required: [
        function () {
          return this.role !== 'Admin'
        },
        'Employee ID is required',
      ],
      unique: true,
      sparse: true,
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
      select: false,
    },
  },
  {
    timestamps: true,
  },
)

UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  this.password = await bcrypt.hash(this.password, 10)
})

UserSchema.methods.comparePassword = async function (candidate) {
  if (!this.password || !candidate) return false
  return bcrypt.compare(candidate, this.password)
}

export const User = models.User || model('User', UserSchema)
export default User
