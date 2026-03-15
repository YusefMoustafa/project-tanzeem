import { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { colors, fonts, spacing, radius } from '../../constants/theme'

const DAYS = [
  { label: 'M', date: 9 },
  { label: 'T', date: 10 },
  { label: 'W', date: 11 },
  { label: 'T', date: 12 },
  { label: 'F', date: 13 },
  { label: 'S', date: 14 },
  { label: 'S', date: 15 }, // today
]

// time slots 7am - 11pm
const TIME_SLOTS = Array.from({ length: 17 }, (_, i) => {
  const h = i + 7
  return h < 12 ? `${h}am` : h === 12 ? '12pm' : `${h - 12}pm`
})

type ViewMode = 'Month' | 'Week' | 'Day'

export default function CalendarScreen() {
  const [viewMode, setViewMode] = useState<ViewMode>('Week')

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      {/* header */}
      <View style={styles.header}>
        <Text style={styles.monthTitle}>March 2026</Text>
        <TouchableOpacity>
          <Text style={styles.todayButton}>Today</Text>
        </TouchableOpacity>
      </View>

      {/* view mode toggle */}
      <View style={styles.toggleRow}>
        {(['Month', 'Week', 'Day'] as ViewMode[]).map(mode => (
          <TouchableOpacity
            key={mode}
            style={[styles.togglePill, viewMode === mode && styles.togglePillActive]}
            onPress={() => setViewMode(mode)}
            activeOpacity={0.7}
          >
            <Text style={[styles.toggleText, viewMode === mode && styles.toggleTextActive]}>
              {mode}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* day column headers */}
      <View style={styles.dayHeaders}>
        {/* spacer for time labels */}
        <View style={styles.timeLabel} />
        {DAYS.map((day, i) => {
          const isToday = day.date === 15
          return (
            <View key={i} style={styles.dayHeader}>
              <Text style={[styles.dayLetter, isToday && styles.dayActive]}>{day.label}</Text>
              <View style={[styles.dayNumber, isToday && styles.dayNumberActive]}>
                <Text style={[styles.dayNumberText, isToday && styles.dayNumberTextActive]}>
                  {day.date}
                </Text>
              </View>
            </View>
          )
        })}
      </View>

      {/* time grid */}
      <ScrollView style={styles.gridScroll} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          {TIME_SLOTS.map((time, rowIdx) => (
            <View key={time} style={styles.gridRow}>
              <Text style={styles.timeLabel}>{time}</Text>
              {DAYS.map((day, colIdx) => {
                // Tuesday March 10 at ~1pm → row index for 1pm = 6 (7am=0, 8=1, 9=2, 10=3, 11=4, 12=5, 1pm=6)
                const isResearchPaper = colIdx === 1 && rowIdx === 6
                // Wednesday March 11 at 8am → row index 1
                const isAiSuggestion = colIdx === 2 && rowIdx === 1
                const isToday = day.date === 15

                return (
                  <View
                    key={colIdx}
                    style={[styles.gridCell, isToday && styles.gridCellToday]}
                  >
                    {isResearchPaper && (
                      <View style={styles.taskBlock}>
                        <Text style={styles.taskBlockText} numberOfLines={2}>
                          Submit Research Paper
                        </Text>
                      </View>
                    )}
                    {isAiSuggestion && (
                      <View style={[styles.taskBlock, styles.aiBlock]}>
                        <Text style={[styles.taskBlockText, styles.aiBlockText]} numberOfLines={2}>
                          ✦ AI Suggestion
                        </Text>
                      </View>
                    )}
                  </View>
                )
              })}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* unscheduled tasks card */}
      <View style={styles.bottomCard}>
        <View style={styles.bottomCardLeft}>
          <Text style={styles.bottomCardTitle}>3 unscheduled tasks</Text>
          <Text style={styles.bottomCardSub}>overdue tasks need to be rescheduled</Text>
        </View>
        <TouchableOpacity style={styles.aiScheduleButton} activeOpacity={0.8}>
          <Text style={styles.aiScheduleText}>Let AI schedule them →</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  monthTitle: {
    fontFamily: fonts.display,
    fontSize: 26,
    color: colors.textPrimary,
  },
  todayButton: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.accent,
  },
  toggleRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    gap: 6,
  },
  togglePill: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.bgSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  togglePillActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  toggleText: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textSecondary,
  },
  toggleTextActive: {
    color: '#fff',
  },
  dayHeaders: {
    flexDirection: 'row',
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 8,
  },
  dayHeader: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  dayLetter: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  dayActive: {
    color: colors.accent,
  },
  dayNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumberActive: {
    backgroundColor: colors.accent,
  },
  dayNumberText: {
    fontFamily: fonts.monoBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  dayNumberTextActive: {
    color: '#fff',
  },
  gridScroll: {
    flex: 1,
  },
  grid: {
    paddingHorizontal: spacing.sm,
  },
  gridRow: {
    flexDirection: 'row',
    height: 52,
    borderBottomWidth: 1,
    borderBottomColor: colors.border + '40',
  },
  timeLabel: {
    width: 40,
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.textSecondary,
    paddingTop: 4,
    textAlign: 'right',
    paddingRight: 6,
  },
  gridCell: {
    flex: 1,
    borderLeftWidth: 1,
    borderLeftColor: colors.border + '30',
    padding: 2,
  },
  gridCellToday: {
    backgroundColor: colors.accent + '08',
  },
  taskBlock: {
    backgroundColor: colors.urgencyOrange + '30',
    borderLeftWidth: 2,
    borderLeftColor: colors.urgencyOrange,
    borderRadius: 4,
    padding: 3,
    flex: 1,
  },
  taskBlockText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.urgencyOrange,
    lineHeight: 12,
  },
  aiBlock: {
    backgroundColor: colors.accent + '20',
    borderLeftColor: colors.accent,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: colors.accent + '60',
  },
  aiBlockText: {
    color: colors.accent,
  },
  bottomCard: {
    backgroundColor: colors.bgSecondary,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bottomCardLeft: {
    gap: 2,
  },
  bottomCardTitle: {
    fontFamily: fonts.monoBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  bottomCardSub: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textSecondary,
  },
  aiScheduleButton: {
    backgroundColor: colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.sm,
  },
  aiScheduleText: {
    fontFamily: fonts.monoBold,
    fontSize: 12,
    color: '#fff',
  },
})
