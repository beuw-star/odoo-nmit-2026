import { Request, Response, NextFunction } from 'express'
import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import nodemailer from 'nodemailer'
import { validationResult } from 'express-validator'
import User from './user.model.js'
import type { ApiResponse, JwtPayload } from '../../types/index.js'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const JWT_SECRET = process.env.JWT_SECRET ?? 'fallback_secret_change_me'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '7d'
const CLIENT_URL = process.env.CLIENT_URL ?? 'http://localhost:5173'

function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions)
}

function setTokenCookie(res: Response, token: string): void {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
  })
}

function respond<T>(
  res: Response,
  status: number,
  success: boolean,
  data: T,
  message: string,
): void {
  const body: ApiResponse<T> = { success, data, message }
  res.status(status).json(body)
}

async function sendVerificationEmail(
  email: string,
  token: string,
): Promise<void> {
  const verifyUrl = `${CLIENT_URL}/verify-email?token=${token}`

  // If SMTP not configured, log to console for dev convenience
  if (!process.env.SMTP_HOST) {
    console.log(`\n📧 [DEV] Email verification link for ${email}:\n  ${verifyUrl}\n`)
    return
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })

  await transporter.sendMail({
    from: process.env.SMTP_FROM ?? 'noreply@dayflow.app',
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

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * POST /api/auth/signup
 */
export async function signup(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    // Validation errors from express-validator
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      respond(res, 422, false, errors.array(), 'Validation failed')
      return
    }

    const { employeeId, email, password, role } = req.body as {
      employeeId: string
      email: string
      password: string
      role?: string
    }

    // Check for duplicates
    const existingUser = await User.findOne({ $or: [{ email }, { employeeId }] })
    if (existingUser) {
      const field = existingUser.email === email.toLowerCase() ? 'Email' : 'Employee ID'
      respond(res, 409, false, null, `${field} is already registered`)
      return
    }

    // Generate a secure verification token
    const verificationToken = crypto.randomBytes(32).toString('hex')

    const user = await User.create({
      employeeId,
      email,
      password, // hashed by pre-save hook
      role: role ?? 'Employee',
      verificationToken,
    })

    // Send verification email (non-blocking failure)
    sendVerificationEmail(email, verificationToken).catch((err) =>
      console.error('Email send error:', err),
    )

    respond(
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
      'Account created successfully. Please check your email to verify your account.',
    )
  } catch (err) {
    next(err)
  }
}

/**
 * POST /api/auth/verify-email
 */
export async function verifyEmail(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { token } = req.body as { token: string }

    if (!token) {
      respond(res, 400, false, null, 'Verification token is required')
      return
    }

    // verificationToken is select:false — must explicitly select it
    const user = await User.findOne({ verificationToken: token }).select(
      '+verificationToken',
    )

    if (!user) {
      respond(res, 400, false, null, 'Invalid or expired verification token')
      return
    }

    if (user.isEmailVerified) {
      respond(res, 200, true, null, 'Email is already verified')
      return
    }

    user.isEmailVerified = true
    user.verificationToken = undefined
    await user.save()

    respond(res, 200, true, null, 'Email verified successfully. You can now sign in.')
  } catch (err) {
    next(err)
  }
}

/**
 * POST /api/auth/signin
 */
export async function signin(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      respond(res, 422, false, errors.array(), 'Validation failed')
      return
    }

    const { email, password } = req.body as { email: string; password: string }

    // Select password (excluded by default) for comparison
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      '+password',
    )

    if (!user || !(await user.comparePassword(password))) {
      // Deliberate generic message — do NOT reveal which field is wrong
      respond(
        res,
        401,
        false,
        null,
        'Invalid email or password. Please check your credentials and try again.',
      )
      return
    }

    if (!user.isEmailVerified) {
      respond(
        res,
        403,
        false,
        null,
        'Your email address has not been verified. Please check your inbox for the verification link.',
      )
      return
    }

    const payload: JwtPayload = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      employeeId: user.employeeId,
    }

    const token = signToken(payload)
    setTokenCookie(res, token)

    respond(res, 200, true, { ...payload, token }, 'Signed in successfully')
  } catch (err) {
    next(err)
  }
}

/**
 * POST /api/auth/logout
 */
export async function logout(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    })
    respond(res, 200, true, null, 'Logged out successfully')
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/auth/me  (protected)
 */
export async function getMe(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await User.findById(req.user!.id).select(
      '-password -verificationToken',
    )

    if (!user) {
      respond(res, 404, false, null, 'User not found')
      return
    }

    respond(res, 200, true, user, 'Session data retrieved successfully')
  } catch (err) {
    next(err)
  }
}
