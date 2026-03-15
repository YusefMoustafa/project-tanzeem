export type Platform = 
  | 'gmail' 
  | 'canvas' 
  | 'slack' 
  | 'outlook' 
  | 'notion' 
  | 'discord'

export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'dismissed'

export type Priority = 'low' | 'medium' | 'high'

export interface Task {
  id: string
  title: string
  description?: string
  deadline: Date
  estimatedMinutes: number
  priority: Priority
  status: TaskStatus
  source: Platform
  sourceMessageId: string      // original message ID from platform
  sourceSnippet: string        // original message preview text
  confidence: number           // 0-1, AI extraction confidence
  createdAt: Date
  updatedAt: Date
  scheduledFor?: Date          // AI suggested time block
  userId: string
}

export interface Integration {
  id: string
  platform: Platform
  userId: string
  accessToken: string          // encrypted
  refreshToken: string         // encrypted
  lastSyncedAt: Date
  tasksExtracted: number
  isActive: boolean
}

export interface User {
  id: string
  email: string
  name: string
  avatarUrl?: string
  notificationPreferences: NotificationPreferences
  aiConfidenceThreshold: number  // 0-1, user's sensitivity setting
}

export interface NotificationPreferences {
  morningDigest: boolean
  morningDigestTime: string      // "08:00"
  deadlineWarningHours: number   // 24, 48, or 72
  closingInAlert: boolean
  newTaskDetected: boolean
  lowConfidenceReview: boolean
  doNotDisturbStart: string      // "23:00"
  doNotDisturbEnd: string        // "07:00"
}