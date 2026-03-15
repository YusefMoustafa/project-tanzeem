import type { Task } from '../types'

// fixed reference so the demo always looks the same
export const TODAY = new Date('2026-03-15T12:00:00')

export const MOCK_TASKS: Task[] = [
  {
    id: '1',
    title: 'Submit Final Project Presentation',
    source: 'canvas',
    deadline: new Date('2026-03-08T23:59:00'),
    estimatedMinutes: 240,
    priority: 'high',
    status: 'todo',
    confidence: 0.95,
    sourceSnippet:
      'Final project presentations are due March 8th at 11:59 PM. Please submit your slides and recorded video presentation through Canvas.',
    sourceMessageId: 'canvas-msg-001',
    userId: 'mock-user-1',
    createdAt: new Date('2026-03-01'),
    updatedAt: new Date('2026-03-01'),
  },
  {
    id: '2',
    title: 'Review Q1 Budget Report',
    source: 'gmail',
    deadline: new Date('2026-03-09T17:00:00'),
    estimatedMinutes: 60,
    priority: 'medium',
    status: 'todo',
    confidence: 0.88,
    sourceSnippet:
      'Hi, please review the Q1 budget report attached and send your feedback by EOD Monday.',
    sourceMessageId: 'gmail-msg-002',
    userId: 'mock-user-1',
    createdAt: new Date('2026-03-07'),
    updatedAt: new Date('2026-03-07'),
  },
  {
    id: '3',
    title: 'Submit Research Paper Draft',
    source: 'gmail',
    deadline: new Date('2026-03-10T15:00:00'),
    estimatedMinutes: 180,
    priority: 'high',
    status: 'todo',
    confidence: 0.92,
    sourceSnippet:
      'Reminder: Research paper first drafts are due next Tuesday at 3PM. Submit via the course portal.',
    sourceMessageId: 'gmail-msg-003',
    userId: 'mock-user-1',
    createdAt: new Date('2026-03-05'),
    updatedAt: new Date('2026-03-05'),
  },
  {
    id: '4',
    title: 'Complete Problem Set 4',
    source: 'canvas',
    deadline: new Date('2026-03-10T23:59:00'),
    estimatedMinutes: 90,
    priority: 'medium',
    status: 'todo',
    confidence: 0.97,
    sourceSnippet: 'Problem Set 4 is now available. Due date: March 10th 11:59PM.',
    sourceMessageId: 'canvas-msg-004',
    userId: 'mock-user-1',
    createdAt: new Date('2026-03-07'),
    updatedAt: new Date('2026-03-07'),
  },
  {
    id: '5',
    title: 'Reply to team update thread',
    source: 'slack',
    deadline: new Date('2026-03-16T17:00:00'),
    estimatedMinutes: 20,
    priority: 'low',
    status: 'todo',
    // confidence below 0.75 = user needs to verify, felt like a good threshold
    confidence: 0.61,
    sourceSnippet:
      'Hey team, can everyone reply to this thread with their weekly update by Friday?',
    sourceMessageId: 'slack-msg-005',
    userId: 'mock-user-1',
    createdAt: new Date('2026-03-13'),
    updatedAt: new Date('2026-03-13'),
  },
  {
    id: '6',
    title: 'Schedule advisor meeting',
    source: 'gmail',
    deadline: new Date('2026-03-20T12:00:00'),
    estimatedMinutes: 15,
    priority: 'low',
    status: 'todo',
    confidence: 0.74,
    sourceSnippet:
      'Please schedule a meeting with your academic advisor before the end of March.',
    sourceMessageId: 'gmail-msg-006',
    userId: 'mock-user-1',
    createdAt: new Date('2026-03-14'),
    updatedAt: new Date('2026-03-14'),
  },
]

// days from TODAY — negative = overdue
export function getDaysUntilDue(deadline: Date): number {
  return (deadline.getTime() - TODAY.getTime()) / (1000 * 60 * 60 * 24)
}

export function getPlatformEmoji(platform: string): string {
  const map: Record<string, string> = {
    gmail: '📧',
    canvas: '📚',
    slack: '💬',
    notion: '📝',
    discord: '🎮',
    outlook: '📨',
  }
  return map[platform] ?? '📌'
}

export function getPlatformName(platform: string): string {
  const map: Record<string, string> = {
    gmail: 'Gmail',
    canvas: 'Canvas',
    slack: 'Slack',
    notion: 'Notion',
    discord: 'Discord',
    outlook: 'Outlook',
  }
  return map[platform] ?? platform
}

export function formatDeadline(deadline: Date): string {
  const days = getDaysUntilDue(deadline)
  if (days < -1) return `${Math.abs(Math.floor(days))}d overdue`
  if (days < 0) return 'Yesterday'
  if (days < 1) return 'Due today'
  if (days < 2) return 'Due tomorrow'
  return deadline.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function formatEstimatedTime(minutes: number): string {
  if (minutes < 60) return `${minutes}m`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

// groups tasks for the home feed sections
export function groupTasksBySection(tasks: Task[]) {
  const overdue: Task[] = []
  const today: Task[] = []
  const tomorrow: Task[] = []
  const upcoming: Task[] = []

  for (const task of tasks) {
    if (task.status === 'done' || task.status === 'dismissed') continue
    const days = getDaysUntilDue(task.deadline)
    if (days < 0) overdue.push(task)
    else if (days < 1) today.push(task)
    else if (days < 2) tomorrow.push(task)
    else upcoming.push(task)
  }

  return { overdue, today, tomorrow, upcoming }
}
