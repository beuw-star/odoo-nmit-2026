import mongoose from 'mongoose'

const { Schema, model } = mongoose

/**
 * Attendance Schema
 *
 * One document per employee per calendar day (enforced by compound unique index).
 * Dates are stored as UTC midnight to simplify daily range queries.
 */
const attendanceSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    /** UTC start-of-day (midnight) for the attendance record */
    date: {
      type: Date,
      required: true,
    },

    /** Timestamp of the employee's first punch-in */
    checkIn: {
      type: Date,
      default: null,
    },

    /** Timestamp of the employee's punch-out */
    checkOut: {
      type: Date,
      default: null,
    },

    /**
     * Attendance status.
     * Defaults to 'Absent'; flips to 'Present' on check-in;
     * auto-adjusted to 'Half-day' when workDuration < 4 hours (240 min).
     */
    status: {
      type: String,
      enum: ['Present', 'Absent', 'Half-day', 'Leave'],
      required: true,
      default: 'Absent',
    },

    /**
     * Total working duration in minutes.
     * Calculated at check-out time: (checkOut - checkIn) / 60_000.
     */
    workDuration: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true, // createdAt, updatedAt
  }
)

/**
 * Compound unique index — one record per user per day.
 * Queries filtering by userId + date will use this index automatically.
 */
attendanceSchema.index({ userId: 1, date: 1 }, { unique: true })

/**
 * Utility: returns UTC midnight Date for a given JS Date (or now).
 * Use this before storing `date` to normalise timezone differences.
 */
attendanceSchema.statics.utcStartOfDay = function (d = new Date()) {
  const dt = new Date(d)
  dt.setUTCHours(0, 0, 0, 0)
  return dt
}

const Attendance = model('Attendance', attendanceSchema)

export default Attendance
