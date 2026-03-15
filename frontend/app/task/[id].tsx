import { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Animated,
} from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { colors, fonts, spacing, radius } from '../../constants/theme'
import {
  MOCK_TASKS,
  getDaysUntilDue,
  getPlatformEmoji,
  getPlatformName,
  formatDeadline,
  formatEstimatedTime,
} from '../../constants/mockData'

function getUrgencyColor(days: number): string {
  if (days < 0) return colors.urgencyRed
  if (days < 1) return colors.urgencyOrange
  if (days <= 3) return colors.urgencyYellow
  return colors.urgencyGrey
}

function getPriorityLabel(priority: string): string {
  return { high: '🔴 High', medium: '🟡 Medium', low: '🟢 Low' }[priority] ?? priority
}

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [isCompleted, setIsCompleted] = useState(false)

  // look up task by id from the shared mock store
  const task = MOCK_TASKS.find(t => t.id === id)

  if (!task) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Text style={styles.errorText}>Task not found</Text>
      </SafeAreaView>
    )
  }

  const days = getDaysUntilDue(task.deadline)
  const urgencyColor = getUrgencyColor(days)
  const confidencePercent = Math.round(task.confidence * 100)

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      {/* drag handle */}
      <View style={styles.handle} />

      {/* top row: platform + close */}
      <View style={styles.topRow}>
        <View style={styles.platformBadge}>
          <Text style={styles.platformEmoji}>{getPlatformEmoji(task.source)}</Text>
          <Text style={styles.platformName}>{getPlatformName(task.source)}</Text>
        </View>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <Text style={styles.closeIcon}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* title */}
        <Text style={styles.taskTitle}>{task.title}</Text>

        {/* metadata chips */}
        <View style={styles.chipsRow}>
          <View style={[styles.chip, { borderColor: urgencyColor + '60', backgroundColor: urgencyColor + '15' }]}>
            <Text style={[styles.chipText, { color: urgencyColor }]}>
              📅 {formatDeadline(task.deadline)}
            </Text>
          </View>
          <View style={styles.chip}>
            <Text style={styles.chipText}>⏱ {formatEstimatedTime(task.estimatedMinutes)}</Text>
          </View>
          <View style={styles.chip}>
            <Text style={styles.chipText}>{getPriorityLabel(task.priority)}</Text>
          </View>
        </View>

        {/* AI confidence section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI CONFIDENCE</Text>
          <View style={styles.confidenceCard}>
            <View style={styles.confidenceHeader}>
              <Text style={styles.confidencePercent}>{confidencePercent}%</Text>
              {/* confidence below 0.75 = user needs to verify, felt like a good threshold */}
              {task.confidence < 0.75 && (
                <View style={styles.reviewBadge}>
                  <Text style={styles.reviewBadgeText}>⚠ Needs Review</Text>
                </View>
              )}
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${confidencePercent}%`,
                    backgroundColor:
                      task.confidence >= 0.9
                        ? colors.urgencyGreen
                        : task.confidence >= 0.75
                        ? colors.accent
                        : colors.urgencyYellow,
                  },
                ]}
              />
            </View>
            <Text style={styles.confidenceDescription}>
              {task.confidence >= 0.9
                ? 'High confidence — AI is very sure this is a real task.'
                : task.confidence >= 0.75
                ? "Good confidence — looks like a task, but worth a glance."
                : 'Low confidence — please verify this is actually a task you need to do.'}
            </Text>
          </View>
        </View>

        {/* source message */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SOURCE MESSAGE</Text>
          <View style={styles.sourceCard}>
            <Text style={styles.sourceSnippet}>"{task.sourceSnippet}"</Text>
            <TouchableOpacity style={styles.viewOriginalRow}>
              <Text style={styles.viewOriginalText}>View original →</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* schedule it */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SCHEDULE IT</Text>
          <View style={styles.scheduleCard}>
            <Text style={styles.scheduleAiText}>
              ✦ Based on your calendar, the best time to work on this is{' '}
              <Text style={styles.scheduleHighlight}>
                {days < 0 ? 'as soon as possible' : 'this week before the deadline'}
              </Text>
              . Estimated {formatEstimatedTime(task.estimatedMinutes)} of focused work.
            </Text>
            <TouchableOpacity style={styles.calendarButton} activeOpacity={0.8}>
              <Text style={styles.calendarButtonText}>Add to Calendar</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* bottom actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.completeButton, isCompleted && styles.completedButton]}
          onPress={() => setIsCompleted(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.completeButtonText}>
            {isCompleted ? '✓ Completed' : '✓ Mark Complete'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.dismissButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Text style={styles.dismissButtonText}>Dismiss Task</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bgSecondary,
  },
  errorText: {
    fontFamily: fonts.mono,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 100,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  platformBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.bgTertiary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  platformEmoji: {
    fontSize: 14,
  },
  platformName: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textSecondary,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.bgTertiary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  closeIcon: {
    fontFamily: fonts.mono,
    fontSize: 14,
    color: colors.textSecondary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  taskTitle: {
    fontFamily: fonts.display,
    fontSize: 26,
    color: colors.textPrimary,
    lineHeight: 34,
    marginBottom: spacing.md,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.lg,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.bgTertiary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textSecondary,
  },
  section: {
    marginBottom: spacing.lg,
    gap: 8,
  },
  sectionTitle: {
    fontFamily: fonts.monoBold,
    fontSize: 11,
    color: colors.textSecondary,
    letterSpacing: 1.2,
    paddingLeft: 2,
  },
  confidenceCard: {
    backgroundColor: colors.bgTertiary,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  confidenceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  confidencePercent: {
    fontFamily: fonts.monoBold,
    fontSize: 22,
    color: colors.textPrimary,
  },
  reviewBadge: {
    backgroundColor: colors.urgencyYellow + '20',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  reviewBadgeText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.urgencyYellow,
  },
  progressTrack: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: 3,
  },
  confidenceDescription: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  sourceCard: {
    backgroundColor: colors.bgTertiary,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sourceSnippet: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  viewOriginalRow: {
    alignSelf: 'flex-start',
  },
  viewOriginalText: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.accent,
  },
  scheduleCard: {
    backgroundColor: colors.bgTertiary,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  scheduleAiText: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  scheduleHighlight: {
    color: colors.accent,
    fontFamily: fonts.monoBold,
  },
  calendarButton: {
    backgroundColor: colors.accent,
    borderRadius: radius.sm,
    paddingVertical: 12,
    alignItems: 'center',
  },
  calendarButtonText: {
    fontFamily: fonts.monoBold,
    fontSize: 14,
    color: '#fff',
  },
  actions: {
    paddingHorizontal: spacing.md,
    paddingBottom: 32,
    paddingTop: 12,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  completeButton: {
    backgroundColor: colors.urgencyGreen,
    borderRadius: radius.md,
    paddingVertical: 16,
    alignItems: 'center',
  },
  completedButton: {
    backgroundColor: colors.urgencyGreen + '80',
  },
  completeButtonText: {
    fontFamily: fonts.monoBold,
    fontSize: 15,
    color: '#fff',
  },
  dismissButton: {
    backgroundColor: colors.bgTertiary,
    borderRadius: radius.md,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  dismissButtonText: {
    fontFamily: fonts.mono,
    fontSize: 15,
    color: colors.textSecondary,
  },
})
