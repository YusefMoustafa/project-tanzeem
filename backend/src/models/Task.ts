import mongoose, { Document, Schema } from 'mongoose'

export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'dismissed'
export type TaskPriority = 'low' | 'medium' | 'high'
export type TaskSource =
  | 'gmail'
  | 'canvas'
  | 'slack'
  | 'outlook'
  | 'notion'
  | 'discord'
  | 'manual'

export interface ITask extends Document {
  userId: string
  title: string
  description?: string
  deadline: Date
  estimatedMinutes?: number
  priority: TaskPriority
  status: TaskStatus
  source: TaskSource
  sourceMessageId?: string
  sourceSnippet?: string
  confidence: number
  scheduledFor?: Date
  createdAt: Date
  updatedAt: Date
}

const taskSchema = new Schema<ITask>(
  {
    // userId is the Clerk ID string, not a mongoose ObjectId
    userId: {
      type: String,
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    description: {
      type: String,
      trim: true,
    },
    deadline: {
      type: Date,
      required: true,
      index: true,
    },
    estimatedMinutes: {
      type: Number,
      min: 0,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['todo', 'in_progress', 'done', 'dismissed'],
      default: 'todo',
      index: true,
    },
    source: {
      type: String,
      enum: ['gmail', 'canvas', 'slack', 'outlook', 'notion', 'discord', 'manual'],
      required: true,
    },
    // original message ID from the source platform — useful for deduplication
    sourceMessageId: {
      type: String,
    },
    sourceSnippet: {
      type: String,
      maxlength: 1000,
    },
    // confidence 1.0 for manual tasks since the user wrote them themselves
    confidence: {
      type: Number,
      default: 1.0,
      min: 0,
      max: 1,
    },
    scheduledFor: {
      type: Date,
    },
  },
  { timestamps: true }
)

// compound index so we can efficiently query "all tasks for user X with status Y"
taskSchema.index({ userId: 1, status: 1, deadline: 1 })

// prevents the AI from creating duplicate tasks from the same source message
taskSchema.index({ userId: 1, sourceMessageId: 1 }, { sparse: true })

export default mongoose.model<ITask>('Task', taskSchema)
