import mongoose, { Document, Schema } from 'mongoose'

export type IntegrationPlatform =
  | 'gmail'
  | 'canvas'
  | 'slack'
  | 'outlook'
  | 'notion'
  | 'discord'

export interface IIntegration extends Document {
  userId: string
  platform: IntegrationPlatform
  accessToken: string
  refreshToken?: string
  lastSyncedAt?: Date
  tasksExtracted: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const integrationSchema = new Schema<IIntegration>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    platform: {
      type: String,
      enum: ['gmail', 'canvas', 'slack', 'outlook', 'notion', 'discord'],
      required: true,
    },
    // TODO: encrypt these tokens at rest before storing in prod
    //       something like KMS or a field-level encryption library
    accessToken: {
      type: String,
      required: true,
    },
    refreshToken: {
      type: String,
    },
    lastSyncedAt: {
      type: Date,
    },
    tasksExtracted: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
)

// one integration per platform per user — no duplicates
integrationSchema.index({ userId: 1, platform: 1 }, { unique: true })

export default mongoose.model<IIntegration>('Integration', integrationSchema)
