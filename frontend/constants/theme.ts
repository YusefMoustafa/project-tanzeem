export const colors = {
  // Backgrounds
  bgPrimary: '#0A0A0F',
  bgSecondary: '#111118',
  bgTertiary: '#1A1A24',

  // Text
  textPrimary: '#F2F2F7',
  textSecondary: '#8E8EA0',

  // Brand
  accent: '#5E5CE6',

  // Urgency system
  urgencyRed: '#FF3B30',
  urgencyOrange: '#FF9500',
  urgencyYellow: '#FFD60A',
  urgencyGreen: '#30D158',
  urgencyGrey: '#48484A',

  // Borders
  border: '#2A2A3A',
} as const

export const fonts = {
  display: 'DMSerifDisplay_400Regular',
  mono: 'IBMPlexMono_400Regular',
  monoBold: 'IBMPlexMono_700Bold',
} as const

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const

export const radius = {
  sm: 8,
  md: 12,
  lg: 24,
} as const

// Urgency system - maps deadline proximity to color
export const getUrgencyColor = (daysUntilDue: number): string => {
  if (daysUntilDue < 0) return colors.urgencyRed      // overdue
  if (daysUntilDue < 1) return colors.urgencyOrange   // due today
  if (daysUntilDue <= 3) return colors.urgencyYellow  // due soon
  return colors.urgencyGrey                            // upcoming
}

export type UrgencyLevel = 'overdue' | 'urgent' | 'soon' | 'upcoming'