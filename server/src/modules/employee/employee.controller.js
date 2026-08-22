import mongoose from 'mongoose'
import { getAuthUser } from './employee.auth.js'
import { EmployeeProfile } from './employee.model.js'
import { sendError, sendSuccess } from './employee.response.js'
import { User } from '../auth/user.model.js'

const FORBIDDEN_EMPLOYEE_KEYS = [
  'jobDetails',
  'salaryStructure',
  'documents',
  'personalDetails',
  'userId',
]

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id)
}

function pickEmployeeSelfUpdate(body) {
  const contactSource =
    body.contactInfo && typeof body.contactInfo === 'object'
      ? body.contactInfo
      : {}

  const contactInfo = {}

  if (body.address !== undefined) {
    contactInfo.address = body.address
  } else if (contactSource.address !== undefined) {
    contactInfo.address = contactSource.address
  }

  if (body.phone !== undefined) {
    contactInfo.phone = String(body.phone)
  } else if (contactSource.phone !== undefined) {
    contactInfo.phone = contactSource.phone
  }

  const update = {}

  if (typeof body.profilePicture === 'string') {
    update.profilePicture = body.profilePicture
  }

  if (Object.keys(contactInfo).length > 0) {
    update.contactInfo = contactInfo
  }

  const stripped = FORBIDDEN_EMPLOYEE_KEYS.filter((key) => body[key] !== undefined)

  return { update, stripped }
}

export async function getMe(req, res) {
  try {
    const user = getAuthUser(req)
    if (!user) {
      return sendError(res, 'Authentication required', 401)
    }

    let profile = await EmployeeProfile.findOne({
      $or: [{ userId: user.id }, { userId: user._id }],
    }).populate('userId', 'email role employeeId')

    if (!profile) {
      // Auto-create initial profile for newly registered users
      profile = await EmployeeProfile.create({
        userId: user.id,
        personalDetails: {
          firstName: user.employeeId ? `Employee ${user.employeeId}` : 'New',
          lastName: 'User',
        },
        jobDetails: {
          department: 'General',
          designation: user.role === 'Admin' ? 'Administrator' : 'Software Engineer',
          employmentStatus: 'Active',
          dateOfJoining: new Date(),
        },
        salaryStructure: {
          baseSalary: 50000,
          allowances: 15000,
          deductions: 5000,
        },
      })
      profile = await EmployeeProfile.findById(profile._id).populate('userId', 'email role employeeId')
    }

    return sendSuccess(res, profile, 'Employee profile retrieved successfully')
  } catch (error) {
    return sendError(res, error.message || 'Failed to retrieve profile', 500)
  }
}

export async function getAll(req, res) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10))
    const search = String(req.query.search || '').trim()
    const skip = (page - 1) * limit

    const filter = {}

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')

      const matchedUsers = await User.find({
        $or: [{ email: regex }, { employeeId: regex }]
      }).select('_id')

      const matchedUserIds = matchedUsers.map(u => u._id)

      filter.$or = [
        { 'personalDetails.firstName': regex },
        { 'personalDetails.lastName': regex },
        { 'jobDetails.department': regex },
        { 'jobDetails.designation': regex },
        { 'contactInfo.phone': regex },
        { userId: { $in: matchedUserIds } }
      ]
    }

    const [items, total] = await Promise.all([
      EmployeeProfile.find(filter)
        .populate('userId', 'email role employeeId')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit),
      EmployeeProfile.countDocuments(filter),
    ])

    return sendSuccess(
      res,
      {
        items,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit) || 1,
        },
      },
      'Employee profiles retrieved successfully',
    )
  } catch (error) {
    return sendError(res, error.message || 'Failed to retrieve employees', 500)
  }
}

export async function getById(req, res) {
  try {
    const { id } = req.params
    if (!isValidObjectId(id)) {
      return sendError(res, 'Invalid employee user ID', 400)
    }

    const profile = await EmployeeProfile.findOne({
      $or: [{ userId: id }, { _id: id }],
    }).populate('userId', 'email role employeeId')

    if (!profile) {
      return sendError(res, 'Employee profile not found', 404)
    }

    return sendSuccess(res, profile, 'Employee profile retrieved successfully')
  } catch (error) {
    return sendError(res, error.message || 'Failed to retrieve profile', 500)
  }
}

export async function updateMe(req, res) {
  try {
    const user = getAuthUser(req)
    if (!user) {
      return sendError(res, 'Authentication required', 401)
    }

    const body = req.body || {}
    const { update, stripped } = pickEmployeeSelfUpdate(body)

    if (Object.keys(update).length === 0) {
      return sendError(
        res,
        'No allowed fields to update. Employees may only change address, phone, and profilePicture.',
        400,
        { ignoredFields: stripped },
      )
    }

    const profile = await EmployeeProfile.findOne({ userId: user.id })
    if (!profile) {
      return sendError(res, 'Employee profile not found', 404)
    }

    if (update.profilePicture !== undefined) {
      profile.profilePicture = update.profilePicture
    }

    if (update.contactInfo) {
      if (update.contactInfo.address !== undefined) {
        profile.contactInfo.address = update.contactInfo.address
      }
      if (update.contactInfo.phone !== undefined) {
        profile.contactInfo.phone = update.contactInfo.phone
      }
    }

    await profile.save()

    const populated = await EmployeeProfile.findById(profile._id).populate(
      'userId',
      'email role',
    )

    const message =
      stripped.length > 0
        ? 'Profile updated. Restricted fields were ignored and not saved.'
        : 'Profile updated successfully'

    return sendSuccess(res, populated, message)
  } catch (error) {
    return sendError(res, error.message || 'Failed to update profile', 500)
  }
}

export async function adminUpdateById(req, res) {
  try {
    const { id } = req.params
    if (!isValidObjectId(id)) {
      return sendError(res, 'Invalid employee user ID', 400)
    }

    const body = { ...(req.body || {}) }
    delete body.userId
    delete body._id

    const profile = await EmployeeProfile.findOneAndUpdate(
      { $or: [{ userId: id }, { _id: id }] },
      { $set: body },
      { new: true, runValidators: true },
    ).populate('userId', 'email role employeeId')

    if (!profile) {
      return sendError(res, 'Employee profile not found', 404)
    }

    return sendSuccess(res, profile, 'Employee profile updated successfully')
  } catch (error) {
    return sendError(res, error.message || 'Failed to update profile', 500)
  }
}
