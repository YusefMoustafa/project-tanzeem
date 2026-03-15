import { useState } from 'react'
import { View, Text, TouchableOpacity, Switch, ScrollView, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { colors, fonts, spacing, radius } from '../../constants/theme'

type WarningOption = 24 | 48 | 72

export default function NotificationsScreen() {
  const router = useRouter()

  // defaults match the design
  const [morningDigest, setMorningDigest] = useState(true)
  const [closingAlert, setClosingAlert] = useState(true)
  const [newTaskDetected, setNewTaskDetected] = useState(true)
  const [lowConfidence, setLowConfidence] = useState(true)
  const [dndEnabled, setDndEnabled] = useState(true)
  const [warningHours, setWarningHours] = useState<WarningOption>(24)

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>How should we{'\n'}alert you?</Text>
          <Text style={styles.subtitle}>
            You can change these anytime in settings.
          </Text>
        </View>

        <View style={styles.section}>
          <ToggleRow
            label="Morning Digest"
            description="Daily summary of upcoming tasks at 8am"
            value={morningDigest}
            onToggle={setMorningDigest}
          />

          {/* deadline warning uses a segmented picker instead of a toggle */}
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Text style={styles.rowLabel}>Deadline Warning</Text>
              <Text style={styles.rowDescription}>Remind me before deadline</Text>
            </View>
            <View style={styles.warningPicker}>
              {([24, 48, 72] as WarningOption[]).map(h => (
                <TouchableOpacity
                  key={h}
                  onPress={() => setWarningHours(h)}
                  style={[styles.warningOption, warningHours === h && styles.warningOptionActive]}
                >
                  <Text
                    style={[
                      styles.warningOptionText,
                      warningHours === h && styles.warningOptionTextActive,
                    ]}
                  >
                    {h}h
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <ToggleRow
            label='"Closing In" Alert'
            description="Push when a task is < 2hrs away"
            value={closingAlert}
            onToggle={setClosingAlert}
          />
          <ToggleRow
            label="New Task Detected"
            description="Notify when AI extracts a new task"
            value={newTaskDetected}
            onToggle={setNewTaskDetected}
          />
          <ToggleRow
            label="Low Confidence Review"
            description="Flag tasks that need your verification"
            value={lowConfidence}
            onToggle={setLowConfidence}
          />
          <ToggleRow
            label="Do Not Disturb"
            description="Silence from 11pm – 7am"
            value={dndEnabled}
            onToggle={setDndEnabled}
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.continueButton}
          onPress={() => router.push('/onboarding/loading')}
          activeOpacity={0.8}
        >
          <Text style={styles.continueButtonText}>Take me to my tasks →</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

function ToggleRow({
  label,
  description,
  value,
  onToggle,
}: {
  label: string
  description: string
  value: boolean
  onToggle: (v: boolean) => void
}) {
  return (
    <View style={styles.row}>
      <View style={styles.rowLeft}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowDescription}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: colors.bgTertiary, true: colors.accent }}
        thumbColor="#fff"
        ios_backgroundColor={colors.bgTertiary}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingTop: 64,
    paddingBottom: 120,
  },
  header: {
    marginBottom: spacing.xl,
    gap: 12,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 36,
    color: colors.textPrimary,
    lineHeight: 44,
  },
  subtitle: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.textSecondary,
  },
  section: {
    backgroundColor: colors.bgSecondary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  rowLeft: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    fontFamily: fonts.monoBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  rowDescription: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textSecondary,
  },
  warningPicker: {
    flexDirection: 'row',
    gap: 4,
  },
  warningOption: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: colors.bgTertiary,
  },
  warningOptionActive: {
    backgroundColor: colors.accent,
  },
  warningOptionText: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textSecondary,
  },
  warningOptionTextActive: {
    color: '#fff',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.xl,
    paddingBottom: 40,
    paddingTop: 16,
    backgroundColor: colors.bgPrimary,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  continueButton: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: 16,
    alignItems: 'center',
  },
  continueButtonText: {
    fontFamily: fonts.monoBold,
    fontSize: 15,
    color: '#fff',
  },
})
