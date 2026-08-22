import { Router } from 'express'
import { body } from 'express-validator'
import { signup, verifyEmail, signin, logout, getMe } from './auth.controller.js'
import { authMiddleware } from '../../middlewares/authMiddleware.js'

const router = Router()

// ─── Validation Chains ────────────────────────────────────────────────────────

const signupValidation = [
  body('employeeId')
    .trim()
    .notEmpty()
    .withMessage('Employee ID is required')
    .isLength({ min: 3 })
    .withMessage('Employee ID must be at least 3 characters'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain at least one number')
    .matches(/[!@#$%^&*(),.?":{}|<>]/)
    .withMessage('Password must contain at least one special character'),

  body('role')
    .optional()
    .isIn(['Admin', 'Employee'])
    .withMessage('Role must be either Admin or Employee'),
]

const signinValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Password is required'),
]

// ─── Routes ───────────────────────────────────────────────────────────────────

/** POST /api/auth/signup */
router.post('/signup', signupValidation, signup)

/** POST /api/auth/verify-email */
router.post('/verify-email', verifyEmail)

/** POST /api/auth/signin */
router.post('/signin', signinValidation, signin)

/** POST /api/auth/logout */
router.post('/logout', logout)

/** GET /api/auth/me — protected */
router.get('/me', authMiddleware, getMe)

export default router
