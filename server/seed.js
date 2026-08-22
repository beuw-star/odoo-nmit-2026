import 'dotenv/config'
import mongoose from 'mongoose'
import { User } from './src/modules/auth/user.model.js'
import { EmployeeProfile } from './src/modules/employee/employee.model.js'
import { Attendance } from './src/modules/attendance/index.js'

const MONGO_URI =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  'mongodb://127.0.0.1:27017/dayflow'

const sampleUsers = [
  {
    employeeId: 'EMP-001',
    email: 'admin@dayflow.internal',
    password: 'password123',
    role: 'Admin',
    isEmailVerified: true,
    profile: {
      personalDetails: {
        firstName: 'Sarah',
        lastName: 'Connor',
        gender: 'Female',
        nationality: 'American',
        dateOfBirth: new Date('1985-05-12'),
      },
      contactInfo: {
        phone: '+1 (555) 019-2834',
        address: {
          street: '100 Silicon Way',
          city: 'San Francisco',
          state: 'CA',
          postalCode: '94105',
          country: 'United States',
        },
      },
      jobDetails: {
        department: 'Executive',
        designation: 'Chief Technology Officer & Admin',
        dateOfJoining: new Date('2021-01-15'),
        employmentStatus: 'Active',
      },
      salaryStructure: {
        baseSalary: 125000,
        allowances: 25000,
        deductions: 15000,
      },
      profilePicture:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      documents: [
        {
          title: 'Employment Agreement',
          fileUrl: 'https://example.com/docs/employment_connor.pdf',
          uploadedAt: new Date('2021-01-15'),
        },
        {
          title: 'ID Verification',
          fileUrl: 'https://example.com/docs/id_connor.pdf',
          uploadedAt: new Date('2021-01-15'),
        },
      ],
    },
  },
  {
    employeeId: 'EMP-002',
    email: 'hr@dayflow.internal',
    password: 'password123',
    role: 'Admin',
    isEmailVerified: true,
    profile: {
      personalDetails: {
        firstName: 'Marcus',
        lastName: 'Vance',
        gender: 'Male',
        nationality: 'British',
        dateOfBirth: new Date('1990-09-23'),
      },
      contactInfo: {
        phone: '+1 (555) 438-1920',
        address: {
          street: '45 Kensington Park Blvd',
          city: 'Austin',
          state: 'TX',
          postalCode: '78701',
          country: 'United States',
        },
      },
      jobDetails: {
        department: 'Human Resources',
        designation: 'Head of People & Culture',
        dateOfJoining: new Date('2022-03-01'),
        employmentStatus: 'Active',
      },
      salaryStructure: {
        baseSalary: 95000,
        allowances: 12000,
        deductions: 8000,
      },
      profilePicture:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      documents: [
        {
          title: 'HR Certification',
          fileUrl: 'https://example.com/docs/shrm_vance.pdf',
          uploadedAt: new Date('2022-03-01'),
        },
      ],
    },
  },
  {
    employeeId: 'EMP-003',
    email: 'alex.rivera@dayflow.internal',
    password: 'password123',
    role: 'Employee',
    isEmailVerified: true,
    profile: {
      personalDetails: {
        firstName: 'Alex',
        lastName: 'Rivera',
        gender: 'Non-binary',
        nationality: 'Canadian',
        dateOfBirth: new Date('1994-11-04'),
      },
      contactInfo: {
        phone: '+1 (555) 782-9011',
        address: {
          street: '742 Evergreen Terrace',
          city: 'Seattle',
          state: 'WA',
          postalCode: '98101',
          country: 'United States',
        },
      },
      jobDetails: {
        department: 'Engineering',
        designation: 'Senior Full Stack Engineer',
        dateOfJoining: new Date('2022-06-15'),
        employmentStatus: 'Active',
      },
      salaryStructure: {
        baseSalary: 110000,
        allowances: 15000,
        deductions: 11000,
      },
      profilePicture:
        'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
      documents: [
        {
          title: 'Offer Letter',
          fileUrl: 'https://example.com/docs/offer_rivera.pdf',
          uploadedAt: new Date('2022-06-15'),
        },
        {
          title: 'Tax W-4 Form',
          fileUrl: 'https://example.com/docs/w4_rivera.pdf',
          uploadedAt: new Date('2022-06-15'),
        },
      ],
    },
  },
  {
    employeeId: 'EMP-004',
    email: 'priya.sharma@dayflow.internal',
    password: 'password123',
    role: 'Employee',
    isEmailVerified: true,
    profile: {
      personalDetails: {
        firstName: 'Priya',
        lastName: 'Sharma',
        gender: 'Female',
        nationality: 'Indian',
        dateOfBirth: new Date('1996-03-18'),
      },
      contactInfo: {
        phone: '+1 (555) 234-8899',
        address: {
          street: '12 Innovate Drive, Apt 4B',
          city: 'San Jose',
          state: 'CA',
          postalCode: '95112',
          country: 'United States',
        },
      },
      jobDetails: {
        department: 'Product Design',
        designation: 'Lead UI/UX Designer',
        dateOfJoining: new Date('2023-01-10'),
        employmentStatus: 'Active',
      },
      salaryStructure: {
        baseSalary: 105000,
        allowances: 14000,
        deductions: 9500,
      },
      profilePicture:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      documents: [
        {
          title: 'Portfolio Certificate',
          fileUrl: 'https://example.com/docs/portfolio_sharma.pdf',
          uploadedAt: new Date('2023-01-10'),
        },
      ],
    },
  },
  {
    employeeId: 'EMP-005',
    email: 'david.chen@dayflow.internal',
    password: 'password123',
    role: 'Employee',
    isEmailVerified: true,
    profile: {
      personalDetails: {
        firstName: 'David',
        lastName: 'Chen',
        gender: 'Male',
        nationality: 'Singaporean',
        dateOfBirth: new Date('1992-08-30'),
      },
      contactInfo: {
        phone: '+1 (555) 890-4321',
        address: {
          street: '88 Market Street',
          city: 'Denver',
          state: 'CO',
          postalCode: '80202',
          country: 'United States',
        },
      },
      jobDetails: {
        department: 'Engineering',
        designation: 'DevOps & Cloud Architect',
        dateOfJoining: new Date('2023-05-20'),
        employmentStatus: 'Probation',
      },
      salaryStructure: {
        baseSalary: 115000,
        allowances: 18000,
        deductions: 12000,
      },
      profilePicture:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      documents: [
        {
          title: 'AWS Architect Certificate',
          fileUrl: 'https://example.com/docs/aws_chen.pdf',
          uploadedAt: new Date('2023-05-20'),
        },
      ],
    },
  },
]

async function seedDatabase() {
  try {
    console.log(`Connecting to MongoDB at ${MONGO_URI}...`)
    await mongoose.connect(MONGO_URI)
    console.log('✓ Connected to MongoDB')

    console.log('Clearing existing sample data...')
    await User.deleteMany({})
    await EmployeeProfile.deleteMany({})
    await Attendance.deleteMany({})
    console.log('✓ Database cleaned')

    console.log('Creating users and employee profiles...')
    const createdUsers = []

    for (const item of sampleUsers) {
      const user = await User.create({
        employeeId: item.employeeId,
        email: item.email,
        password: item.password,
        role: item.role,
        isEmailVerified: item.isEmailVerified,
      })

      const profile = await EmployeeProfile.create({
        userId: user._id,
        ...item.profile,
      })

      createdUsers.push({ user, profile })
      console.log(
        `  + Created user: [${user.employeeId}] ${user.email} (${user.role}) → Profile: ${item.profile.personalDetails.firstName} ${item.profile.personalDetails.lastName}`,
      )
    }

    console.log('Generating attendance history records...')
    const today = new Date()
    for (let dayOffset = 0; dayOffset < 5; dayOffset++) {
      const recordDate = new Date(today)
      recordDate.setDate(today.getDate() - dayOffset)
      const dateUtc = Attendance.utcStartOfDay(recordDate)

      for (const { user } of createdUsers) {
        const checkIn = new Date(recordDate)
        checkIn.setHours(9, Math.floor(Math.random() * 30), 0, 0)

        const checkOut = new Date(recordDate)
        checkOut.setHours(17, Math.floor(Math.random() * 30), 0, 0)

        const workDuration = Math.round(
          (checkOut.getTime() - checkIn.getTime()) / 60000,
        )

        await Attendance.create({
          userId: user._id,
          date: dateUtc,
          checkIn,
          checkOut,
          status: 'Present',
          workDuration,
        })
      }
    }
    console.log('✓ Created 5 days of attendance history for all users')

    console.log('\n=============================================')
    console.log('🎉 Database seeding completed successfully!')
    console.log(`Database name: ${mongoose.connection.name}`)
    console.log(`Total Users: ${await User.countDocuments()}`)
    console.log(
      `Total Employee Profiles: ${await EmployeeProfile.countDocuments()}`,
    )
    console.log(
      `Total Attendance Records: ${await Attendance.countDocuments()}`,
    )
    console.log('=============================================\n')

    await mongoose.disconnect()
    console.log('Disconnected cleanly from MongoDB')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedDatabase()
