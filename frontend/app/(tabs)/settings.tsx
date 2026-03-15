import { useState, useRef } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  PanResponder,
  Dimensions,
} from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { colors, fonts, spacing, radius } from '../../constants/theme'

type CalendarView = 'Month' | 'Week' | 'Day'
type Theme = 'Dark' | 'Light'

const SLIDER_WIDTH = Dimensions.get('window').width - spacing.md * 2 - spacing.md * 2 - 24 * 2

export default function SettingsScreen() {
  const [theme, setTheme] = useState<Theme>('Dark')
  const [calView, setCalView] = useState<CalendarView>('Week')
  // 0-1, slider value for AI aggressiveness
  const [aiSlider, setAiSlider] = useState(0.75)
  const sliderRef = useRef<View>(null)

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gs) => {
        // clamp between 0-1
        const newVal = Math.max(0, Math.min(1, gs.moveX / SLIDER_WIDTH - 0.05))
        setAiSlider(newVal)
      },
    })
  ).current

  const confidencePercent = Math.round(aiSlider * 100)

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        <Text style={styles.pageTitle}>Settings</Text>

        {/* profile card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>U</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>User Name</Text>
            <Text style={styles.profileEmail}>user@example.com</Text>
          </View>
          <TouchableOpacity style={styles.editButton}>
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* preferences */}
        <SectionLabel label="PREFERENCES" />
        <View style={styles.card}>
          {/* theme toggle */}
          <View style={styles.prefRow}>
            <Text style={styles.prefLabel}>Theme</Text>
            <View style={styles.segmented}>
              {(['Dark', 'Light'] as Theme[]).map(t => (
                <TouchableOpacity
                  key={t}
                  onPress={() => setTheme(t)}
                  style={[styles.segmentOption, theme === t && styles.segmentOptionActive]}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      theme === t && styles.segmentTextActive,
                    ]}
                  >
                    {t === 'Dark' ? '🌙 Dark' : '☀️ Light'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.rowDivider} />

          {/* AI aggressiveness slider */}
          <View style={styles.sliderRow}>
            <View style={styles.sliderLabels}>
              <Text style={styles.prefLabel}>AI Aggressiveness</Text>
              <Text style={styles.sliderPercent}>{confidencePercent}%</Text>
            </View>
            <View style={styles.sliderLabelsRow}>
              <Text style={styles.sliderHint}>Conservative</Text>
              <Text style={styles.sliderHint}>Aggressive</Text>
            </View>
            {/* custom slider — no external package needed */}
            <View
              ref={sliderRef}
              style={styles.sliderTrack}
              {...panResponder.panHandlers}
            >
              <View style={[styles.sliderFill, { width: `${confidencePercent}%` }]} />
              <View style={[styles.sliderKnob, { left: `${confidencePercent}%` }]} />
            </View>
            {/* confidence below 0.75 = user needs to verify, felt like a good threshold */}
            <Text style={styles.sliderNote}>
              Currently: adds tasks above {confidencePercent}% confidence
            </Text>
          </View>

          <View style={styles.rowDivider} />

          {/* default calendar view */}
          <View style={styles.prefRow}>
            <Text style={styles.prefLabel}>Default Calendar View</Text>
            <View style={styles.segmented}>
              {(['Month', 'Week', 'Day'] as CalendarView[]).map(v => (
                <TouchableOpacity
                  key={v}
                  onPress={() => setCalView(v)}
                  style={[styles.segmentOption, calView === v && styles.segmentOptionActive]}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      calView === v && styles.segmentTextActive,
                    ]}
                  >
                    {v}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* notifications */}
        <SectionLabel label="NOTIFICATIONS" />
        <View style={styles.card}>
          <LinkRow label="Notification Settings" />
        </View>

        {/* integrations */}
        <SectionLabel label="INTEGRATIONS" />
        <View style={styles.card}>
          <LinkRow label="Manage Integrations" />
        </View>

        {/* account */}
        <SectionLabel label="ACCOUNT" />
        <View style={styles.card}>
          <LinkRow label="Export my data" />
          <View style={styles.rowDivider} />
          <LinkRow label="Delete all tasks" />
          <View style={styles.rowDivider} />
          <LinkRow label="Delete account" destructive />
        </View>

        <Text style={styles.version}>Tanzeem v1.0.0</Text>
        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  )
}

function SectionLabel({ label }: { label: string }) {
  return (
    <View style={styles.sectionLabelRow}>
      <Text style={styles.sectionLabelText}>{label}</Text>
    </View>
  )
}

function LinkRow({ label, destructive = false }: { label: string; destructive?: boolean }) {
  return (
    <TouchableOpacity style={styles.linkRow} activeOpacity={0.7}>
      <Text style={[styles.linkLabel, destructive && styles.linkLabelDestructive]}>{label}</Text>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  scroll: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  pageTitle: {
    fontFamily: fonts.display,
    fontSize: 30,
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  profileCard: {
    backgroundColor: colors.bgSecondary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fonts.monoBold,
    fontSize: 18,
    color: '#fff',
  },
  profileInfo: {
    flex: 1,
    gap: 2,
  },
  profileName: {
    fontFamily: fonts.monoBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  profileEmail: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textSecondary,
  },
  editButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  editButtonText: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textSecondary,
  },
  sectionLabelRow: {
    paddingHorizontal: 4,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  sectionLabelText: {
    fontFamily: fonts.monoBold,
    fontSize: 11,
    color: colors.textSecondary,
    letterSpacing: 1.2,
  },
  card: {
    backgroundColor: colors.bgSecondary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    gap: 12,
  },
  prefLabel: {
    fontFamily: fonts.monoBold,
    fontSize: 14,
    color: colors.textPrimary,
    flex: 1,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.bgTertiary,
    borderRadius: radius.sm,
    padding: 2,
  },
  segmentOption: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  segmentOptionActive: {
    backgroundColor: colors.accent,
  },
  segmentText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textSecondary,
  },
  segmentTextActive: {
    color: '#fff',
    fontFamily: fonts.monoBold,
  },
  rowDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
  },
  sliderRow: {
    padding: spacing.md,
    gap: 8,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sliderPercent: {
    fontFamily: fonts.monoBold,
    fontSize: 14,
    color: colors.accent,
  },
  sliderLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sliderHint: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.textSecondary,
  },
  sliderTrack: {
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    position: 'relative',
    justifyContent: 'center',
  },
  sliderFill: {
    height: 4,
    backgroundColor: colors.accent,
    borderRadius: 2,
  },
  sliderKnob: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#fff',
    marginLeft: -9,
    top: -7,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  sliderNote: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  linkLabel: {
    flex: 1,
    fontFamily: fonts.mono,
    fontSize: 14,
    color: colors.textPrimary,
  },
  linkLabelDestructive: {
    color: colors.urgencyRed,
  },
  chevron: {
    fontFamily: fonts.mono,
    fontSize: 18,
    color: colors.textSecondary,
  },
  version: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
})
