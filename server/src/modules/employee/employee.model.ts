import mongoose, { Schema, type Document, type Types } from 'mongoose'
import type {
  ContactInfo,
  EmployeeDocument as ProfileDocument,
  JobDetails,
  PersonalDetails,
  SalaryStructure,
} from './employee.types.js'

export interface IEmployeeProfile extends Document {
  userId: Types.ObjectId
  personalDetails: PersonalDetails
  contactInfo: ContactInfo
  jobDetails: JobDetails
  salaryStructure: SalaryStructure
  profilePicture: string
  documents: ProfileDocument[]
  createdAt: Date
  updatedAt: Date
}

const personalDetailsSchema = new Schema<PersonalDetails>(
  {
    firstName: { type: String, default: '' },
    lastName: { type: String, default: '' },
    dateOfBirth: { type: Date },
    gender: { type: String, default: '' },
    nationality: { type: String, default: '' },
  },
  { _id: false },
)

const contactInfoSchema = new Schema<ContactInfo>(
  {
    address: { type: Schema.Types.Mixed, default: () => ({}) },
    phone: { type: String, default: '' },
  },
  { _id: false },
)

const jobDetailsSchema = new Schema<JobDetails>(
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

const salaryStructureSchema = new Schema<SalaryStructure>(
  {
    baseSalary: { type: Number, default: 0 },
    allowances: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
  },
  { _id: false },
)

const documentSchema = new Schema<ProfileDocument>(
  {
    title: { type: String, required: true },
    fileUrl: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false },
)

const employeeProfileSchema = new Schema<IEmployeeProfile>(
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
  mongoose.model<IEmployeeProfile>('EmployeeProfile', employeeProfileSchema)
