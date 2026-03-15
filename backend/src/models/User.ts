import mongoose, { Document, Schema } from 'mongoose'

export interface INotificationPreferences {
  morningDigest: boolean
  deadlineWarningHours: number
  closingInAlert: boolean
  newTaskDetected: boolean
  lowConfidenceReview: boolean
  doNotDisturbStart: string
  doNotDisturbEnd: string
}

export interface IUser extends Document {
  clerkId: string
  email: string
  name: string
  aiConfidenceThreshold: number
  notificationPreferences: INotificationPreferences
  createdAt: Date
  updatedAt: Date
}

const notificationPreferencesSchema = new Schema<INotificationPreferences>(
  {
    morningDigest: { type: Boolean, default: true },
    // 48 hours is the sweet spot — not too noisy, not too late
    deadlineWarningHours: { type: Number, default: 48, enum: [24, 48, 72] },
    closingInAlert: { type: Boolean, default: true },
    // off by default bc it can get spammy if the AI is extracting a lot
    newTaskDetected: { type: Boolean, default: false },
    lowConfidenceReview: { type: Boolean, default: true },
    doNotDisturbStart: { type: String, default: '23:00' },
    doNotDisturbEnd: { type: String, default: '07:00' },
  },
  { _id: false } // no separate _id for embedded subdoc
)

const userSchema = new Schema<IUser>(
  {
    // clerkId is the primary identifier — we never store passwords
    clerkId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      trim: true,
      default: '',
    },
    // 0.75 = only show tasks the AI is ≥75% confident about, seems like a good default
    aiConfidenceThreshold: {
      type: Number,
      default: 0.75,
      min: 0,
      max: 1,
    },
    notificationPreferences: {
      type: notificationPreferencesSchema,
      default: () => ({}),
    },
  },
  { timestamps: true }
)

export default mongoose.model<IUser>('User', userSchema)
