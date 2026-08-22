import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import nodemailer from 'nodemailer'
import { validationResult } from 'express-validator'
import User from './user.model.js'

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_change_me_at_least_64_chars'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'

function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

function setTokenCookie(res, token) {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
}

function respond(res, status, success, data, message) {
  res.status(status).json({ success, data, message })
}

async function sendVerificationEmail(email, token) {
  const verifyUrl = `${CLIENT_URL}/verify-email?token=${token}`

  if (!process.env.SMTP_HOST) {
    console.log(`\n📧 [DEV] Email verification link for ${email}:\n  ${verifyUrl}\n`)
    return
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })

  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'Dayflow HRMS <noreply@dayflow.app>',
    to: email,
    subject: 'Verify your Dayflow HRMS email',
    html: `
      <h2>Welcome to Dayflow HRMS</h2>
      <p>Click the link below to verify your email address. This link expires in 24 hours.</p>
      <a href="${verifyUrl}" style="padding:12px 24px;background:#6d28d9;color:#fff;border-radius:6px;text-decoration:none;">
        Verify Email
      </a>
      <p>Or copy this URL: ${verifyUrl}</p>
    `,
  })
}

export async function signup(req, res, next) {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return respond(res, 422, false, errors.array(), 'Validation failed')
    }

    const { employeeId, email, password, role } = req.body

    const orConditions = [{ email: email.toLowerCase() }]
    if (employeeId) {
      orConditions.push({ employeeId })
    }

    const existingUser = await User.findOne({ $or: orConditions })
    if (existingUser) {
      const field = existingUser.email === email.toLowerCase() ? 'Email' : 'Employee ID'
      return respond(res, 409, false, null, `${field} is already registered`)
    }

    const verificationToken = crypto.randomBytes(32).toString('hex')

    const user = await User.create({
      employeeId,
      email: email.toLowerCase(),
      password,
      role: role || 'Employee',
      verificationToken,
      // If dev without SMTP, auto-verify for instant development convenience
      isEmailVerified: !process.env.SMTP_HOST,
    })

    sendVerificationEmail(email, verificationToken).catch((err) =>
      console.error('Email send error:', err),
    )

    const msg = !process.env.SMTP_HOST
      ? 'Account created successfully. You can now sign in.'
      : 'Account created successfully. Please check your email to verify your account.'

    return respond(
      res,
      201,
      true,
      {
        id: user._id,
        employeeId: user.employeeId,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
      },
      msg,
    )
  } catch (err) {
    next(err)
  }
}

export async function verifyEmail(req, res, next) {
  try {
    const { token } = req.body

    if (!token) {
      return respond(res, 400, false, null, 'Verification token is required')
    }

    const user = await User.findOne({ verificationToken: token }).select(
      '+verificationToken',
    )

    if (!user) {
      return respond(res, 400, false, null, 'Invalid or expired verification token')
    }

    if (user.isEmailVerified) {
      return respond(res, 200, true, null, 'Email is already verified')
    }

    user.isEmailVerified = true
    user.verificationToken = undefined
    await user.save()

    return respond(res, 200, true, null, 'Email verified successfully. You can now sign in.')
  } catch (err) {
    next(err)
  }
}

export async function signin(req, res, next) {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return respond(res, 422, false, errors.array(), 'Validation failed')
    }

    const { email, password } = req.body

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      '+password',
    )

    if (!user || !(await user.comparePassword(password))) {
      return respond(
        res,
        401,
        false,
        null,
        'Invalid email or password. Please check your credentials and try again.',
      )
    }

    if (!user.isEmailVerified && process.env.NODE_ENV === 'production') {
      return respond(
        res,
        403,
        false,
        null,
        'Your email address has not been verified. Please check your inbox for the verification link.',
      )
    }

    const payload = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      employeeId: user.employeeId,
    }

    const token = signToken(payload)
    setTokenCookie(res, token)

    return respond(res, 200, true, { ...payload, token }, 'Signed in successfully')
  } catch (err) {
    next(err)
  }
}

export async function logout(_req, res, next) {
  try {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    })
    return respond(res, 200, true, null, 'Logged out successfully')
  } catch (err) {
    next(err)
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select(
      '-password -verificationToken',
    )

    if (!user) {
      return respond(res, 404, false, null, 'User not found')
    }

    return respond(res, 200, true, user, 'Session data retrieved successfully')
  } catch (err) {
    next(err)
  }
}
