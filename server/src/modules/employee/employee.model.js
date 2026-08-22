import mongoose, { Schema } from 'mongoose'
import '../../models/user.model.js'

const personalDetailsSchema = new Schema(
  {
    firstName: { type: String, default: '' },
    lastName: { type: String, default: '' },
    dateOfBirth: { type: Date },
    gender: { type: String, default: '' },
    nationality: { type: String, default: '' },
  },
  { _id: false },
)

const contactInfoSchema = new Schema(
  {
    address: { type: Schema.Types.Mixed, default: () => ({}) },
    phone: { type: String, default: '' },
  },
  { _id: false },
)

const jobDetailsSchema = new Schema(
  {
    department: { type: String, default: '' },
    designation: { type: String, default: '' },
    dateOfJoining: { type: Date },
    employmentStatus: {
      type: String,
      enum: ['Active', 'Probation', 'On Leave', 'Inactive', 'Terminated'],
      default: 'Active',
    },
  },
  { _id: false },
)

const salaryStructureSchema = new Schema(
  {
    baseSalary: { type: Number, default: 0 },
    allowances: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
  },
  { _id: false },
)

const documentSchema = new Schema(
  {
    title: { type: String, required: true },
    fileUrl: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false },
)

const employeeProfileSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    personalDetails: { type: personalDetailsSchema, default: () => ({}) },
    contactInfo: { type: contactInfoSchema, default: () => ({}) },
    jobDetails: { type: jobDetailsSchema, default: () => ({}) },
    salaryStructure: { type: salaryStructureSchema, default: () => ({}) },
    profilePicture: { type: String, default: '' },
    documents: { type: [documentSchema], default: [] },
  },
  { timestamps: true },
)

employeeProfileSchema.index({
  'personalDetails.firstName': 'text',
  'personalDetails.lastName': 'text',
  'jobDetails.department': 'text',
  'jobDetails.designation': 'text',
})

export const EmployeeProfile =
  mongoose.models.EmployeeProfile ||
  mongoose.model('EmployeeProfile', employeeProfileSchema)

export default EmployeeProfile
