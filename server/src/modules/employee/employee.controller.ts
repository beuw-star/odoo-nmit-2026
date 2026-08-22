import type { Request, Response } from 'express'
import mongoose from 'mongoose'
import { getAuthUser } from './employee.auth.js'
import { EmployeeProfile } from './employee.model.js'
import { sendError, sendSuccess } from './employee.response.js'
import type { ContactInfo } from './employee.types.js'

const FORBIDDEN_EMPLOYEE_KEYS = [
  'jobDetails',
  'salaryStructure',
  'documents',
  'personalDetails',
  'userId',
] as const

function isValidObjectId(id: string) {
  return mongoose.Types.ObjectId.isValid(id)
}

function pickEmployeeSelfUpdate(body: Record<string, unknown>) {
  const contactSource =
    body.contactInfo && typeof body.contactInfo === 'object'
      ? (body.contactInfo as ContactInfo)
      : {}

  const contactInfo: ContactInfo = {}

  if (body.address !== undefined) {
    contactInfo.address = body.address as ContactInfo['address']
  } else if (contactSource.address !== undefined) {
    contactInfo.address = contactSource.address
  }

  if (body.phone !== undefined) {
    contactInfo.phone = String(body.phone)
  } else if (contactSource.phone !== undefined) {
    contactInfo.phone = contactSource.phone
  }

  const update: {
    profilePicture?: string
    contactInfo?: ContactInfo
  } = {}

  if (typeof body.profilePicture === 'string') {
    update.profilePicture = body.profilePicture
  }

  if (Object.keys(contactInfo).length > 0) {
    update.contactInfo = contactInfo
  }

  const stripped = FORBIDDEN_EMPLOYEE_KEYS.filter((key) => body[key] !== undefined)

  return { update, stripped }
}

export async function getMe(req: Request, res: Response) {
  try {
    const user = getAuthUser(req)
    if (!user) {
      return sendError(res, 'Authentication required', 401)
    }

    const profile = await EmployeeProfile.findOne({ userId: user.id }).populate(
      'userId',
      'email role',
    )

    if (!profile) {
      return sendError(res, 'Employee profile not found', 404)
    }

    return sendSuccess(res, profile, 'Employee profile retrieved successfully')
  } catch (error) {
    return sendError(res, (error as Error).message || 'Failed to retrieve profile', 500)
  }
}

export async function getAll(req: Request, res: Response) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10))
    const search = String(req.query.search || '').trim()
    const skip = (page - 1) * limit

    const filter: Record<string, unknown> = {}

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
      filter.$or = [
        { 'personalDetails.firstName': regex },
        { 'personalDetails.lastName': regex },
        { 'jobDetails.department': regex },
        { 'jobDetails.designation': regex },
        { 'contactInfo.phone': regex },
      ]
    }

    const [items, total] = await Promise.all([
      EmployeeProfile.find(filter)
        .populate('userId', 'email role')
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
    return sendError(res, (error as Error).message || 'Failed to retrieve employees', 500)
  }
}

export async function getById(req: Request, res: Response) {
  try {
    const { id } = req.params
    if (!isValidObjectId(id)) {
      return sendError(res, 'Invalid employee user ID', 400)
    }

    const profile = await EmployeeProfile.findOne({ userId: id }).populate(
      'userId',
      'email role',
    )

    if (!profile) {
      return sendError(res, 'Employee profile not found', 404)
    }

    return sendSuccess(res, profile, 'Employee profile retrieved successfully')
  } catch (error) {
    return sendError(res, (error as Error).message || 'Failed to retrieve profile', 500)
  }
}

export async function updateMe(req: Request, res: Response) {
  try {
    const user = getAuthUser(req)
    if (!user) {
      return sendError(res, 'Authentication required', 401)
    }

    const body = (req.body || {}) as Record<string, unknown>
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
    return sendError(res, (error as Error).message || 'Failed to update profile', 500)
  }
}

export async function adminUpdateById(req: Request, res: Response) {
  try {
    const { id } = req.params
    if (!isValidObjectId(id)) {
      return sendError(res, 'Invalid employee user ID', 400)
    }

    const body = { ...(req.body || {}) } as Record<string, unknown>
    delete body.userId
    delete body._id

    const profile = await EmployeeProfile.findOneAndUpdate(
      { userId: id },
      { $set: body },
      { new: true, runValidators: true },
    ).populate('userId', 'email role')

    if (!profile) {
      return sendError(res, 'Employee profile not found', 404)
    }

    return sendSuccess(res, profile, 'Employee profile updated successfully')
  } catch (error) {
    return sendError(res, (error as Error).message || 'Failed to update profile', 500)
  }
}
