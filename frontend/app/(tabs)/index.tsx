import { useRef, useEffect, useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
  StyleSheet,
  SafeAreaView,
} from 'react-native'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { colors, fonts, spacing, radius } from '../../constants/theme'
import {
  MOCK_TASKS,
  getDaysUntilDue,
  getPlatformEmoji,
  getPlatformName,
  formatDeadline,
  formatEstimatedTime,
  groupTasksBySection,
} from '../../constants/mockData'
import type { Task } from '../../types'

const TODAY_STR = 'Sun, Mar 15'

export default function HomeScreen() {
  const router = useRouter()
  const [upcomingExpanded, setUpcomingExpanded] = useState(false)

  const groups = groupTasksBySection(MOCK_TASKS)

  // one animation value per task, keyed by id
  const animations = useRef(
    Object.fromEntries(MOCK_TASKS.map(t => [t.id, new Animated.Value(0)]))
  ).current

  useEffect(() => {
    // stagger each card in by 50ms
    const orderedTasks = [
      ...groups.overdue,
      ...groups.today,
      ...groups.tomorrow,
      ...groups.upcoming,
    ]
    Animated.stagger(
      50,
      orderedTasks.map(t =>
        Animated.timing(animations[t.id], {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        })
      )
    ).start()
  }, [])

  const overdueCount = groups.overdue.length
  const todayCount = groups.today.length
  const summaryText =
    overdueCount > 0
      ? `${todayCount} tasks due today · ${overdueCount} overdue`
      : `${todayCount} tasks due today`

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      {/* top bar */}
      <View style={styles.topBar}>
        <Text style={styles.appName}>tanzeem</Text>
        <View style={styles.topBarRight}>
          <TouchableOpacity style={styles.iconButton}>
            <Text style={styles.iconEmoji}>🔔</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.avatarButton}>
            <Text style={styles.avatarText}>U</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* date + summary */}
      <View style={styles.dateRow}>
        <Text style={styles.dateText}>{TODAY_STR}</Text>
        <Text style={styles.summaryText}>{summaryText}</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {groups.overdue.length > 0 && (
          <Section
            label="OVERDUE"
            labelColor={colors.urgencyRed}
            tasks={groups.overdue}
            animations={animations}
            onTaskPress={id => router.push(`/task/${id}`)}
          />
        )}

        {groups.today.length > 0 && (
          <Section
            label="TODAY"
            labelColor={colors.urgencyOrange}
            tasks={groups.today}
            animations={animations}
            onTaskPress={id => router.push(`/task/${id}`)}
          />
        )}

        {groups.tomorrow.length > 0 && (
          <Section
            label="TOMORROW"
            labelColor={colors.urgencyYellow}
            tasks={groups.tomorrow}
            animations={animations}
            onTaskPress={id => router.push(`/task/${id}`)}
          />
        )}

        {groups.upcoming.length > 0 && (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.sectionHeader}
              onPress={() => setUpcomingExpanded(prev => !prev)}
              activeOpacity={0.7}
            >
              <Text style={[styles.sectionLabel, { color: colors.urgencyGrey }]}>UPCOMING</Text>
              <Text style={[styles.sectionChevron, { color: colors.urgencyGrey }]}>
                {upcomingExpanded ? '∧' : '∨'}
              </Text>
              <Text style={styles.sectionCount}>{groups.upcoming.length}</Text>
            </TouchableOpacity>
            {upcomingExpanded &&
              groups.upcoming.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  anim={animations[task.id]}
                  onPress={() => router.push(`/task/${task.id}`)}
                />
              ))}
          </View>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  )
}

function Section({
  label,
  labelColor,
  tasks,
  animations,
  onTaskPress,
}: {
  label: string
  labelColor: string
  tasks: Task[]
  animations: Record<string, Animated.Value>
  onTaskPress: (id: string) => void
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionLabel, { color: labelColor }]}>{label}</Text>
        <View style={[styles.sectionDot, { backgroundColor: labelColor }]} />
      </View>
      {tasks.map(task => (
        <TaskCard
          key={task.id}
          task={task}
          anim={animations[task.id]}
          onPress={() => onTaskPress(task.id)}
        />
      ))}
    </View>
  )
}

function TaskCard({
  task,
  anim,
  onPress,
}: {
  task: Task
  anim: Animated.Value
  onPress: () => void
}) {
  const days = getDaysUntilDue(task.deadline)
  const urgencyColor = getUrgencyColor(days)
  const showReview = task.confidence < 0.75

  return (
    <Animated.View
      style={[
        styles.cardWrapper,
        {
          opacity: anim,
          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [12, 0],
              }),
            },
          ],
        },
      ]}
    >
      <TouchableOpacity
        style={[styles.card, { borderLeftColor: urgencyColor }]}
        onPress={onPress}
        activeOpacity={0.75}
      >
        <View style={styles.cardMain}>
          <View style={styles.cardTop}>
            <Text style={styles.cardTitle} numberOfLines={2}>
              {task.title}
            </Text>
            <TouchableOpacity style={styles.moreButton}>
              <Text style={styles.moreIcon}>⋯</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.cardMeta}>
            <Text style={styles.cardSource}>
              {getPlatformEmoji(task.source)} {getPlatformName(task.source)} ·{' '}
              {formatDeadline(task.deadline)}
            </Text>
          </View>

          <View style={styles.cardChips}>
            <View style={styles.chip}>
              <Text style={styles.chipText}>⏱ {formatEstimatedTime(task.estimatedMinutes)}</Text>
            </View>
            {/* low confidence = user should double-check the AI extraction */}
            {showReview && (
              <View style={[styles.chip, styles.reviewChip]}>
                <Text style={[styles.chipText, styles.reviewChipText]}>⚠ Review</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  )
}

function getUrgencyColor(days: number): string {
  if (days < 0) return colors.urgencyRed
  if (days < 1) return colors.urgencyOrange
  if (days <= 3) return colors.urgencyYellow
  return colors.urgencyGrey
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  appName: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.textPrimary,
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconEmoji: {
    fontSize: 20,
  },
  avatarButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fonts.monoBold,
    fontSize: 14,
    color: '#fff',
  },
  dateRow: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    gap: 2,
  },
  dateText: {
    fontFamily: fonts.monoBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  summaryText: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textSecondary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
  },
  section: {
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  sectionLabel: {
    fontFamily: fonts.monoBold,
    fontSize: 11,
    letterSpacing: 1.2,
  },
  sectionDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  sectionChevron: {
    fontFamily: fonts.mono,
    fontSize: 14,
  },
  sectionCount: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textSecondary,
    marginLeft: 'auto',
  },
  cardWrapper: {
    marginBottom: 8,
  },
  card: {
    backgroundColor: colors.bgSecondary,
    borderRadius: radius.md,
    borderLeftWidth: 3,
    padding: spacing.md,
  },
  cardMain: {
    gap: 8,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontFamily: fonts.monoBold,
    fontSize: 15,
    color: colors.textPrimary,
    lineHeight: 21,
  },
  moreButton: {
    padding: 2,
    marginTop: -2,
  },
  moreIcon: {
    fontSize: 18,
    color: colors.textSecondary,
    letterSpacing: -2,
  },
  cardMeta: {},
  cardSource: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textSecondary,
  },
  cardChips: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  chip: {
    backgroundColor: colors.bgTertiary,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  chipText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textSecondary,
  },
  reviewChip: {
    backgroundColor: colors.urgencyYellow + '20',
  },
  reviewChipText: {
    color: colors.urgencyYellow,
  },
})
