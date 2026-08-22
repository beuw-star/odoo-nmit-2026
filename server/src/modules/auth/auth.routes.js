import { Router } from 'express'
import { body } from 'express-validator'
import { signup, verifyEmail, signin, logout, getMe } from './auth.controller.js'
import { authMiddleware } from '../../middlewares/authMiddleware.js'

const authRouter = Router()

const signupValidation = [
  body('employeeId')
    .if(body('role').not().equals('Admin'))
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
    .withMessage('Password must be at least 8 characters'),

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

authRouter.post('/signup', signupValidation, signup)
authRouter.post('/verify-email', verifyEmail)
authRouter.post('/signin', signinValidation, signin)
authRouter.post('/login', signinValidation, signin) // alias
authRouter.post('/logout', logout)
authRouter.get('/me', authMiddleware, getMe)

export default authRouter
export { authRouter }
