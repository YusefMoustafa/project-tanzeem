import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { colors, fonts, spacing, radius } from '../constants/theme'

const PLATFORMS = ['gmail', 'canvas', 'slack', 'outlook', 'notion', 'discord']
const PLATFORM_LABELS: Record<string, string> = {
  gmail: '📧 Gmail',
  canvas: '📚 Canvas',
  slack: '💬 Slack',
  outlook: '📨 Outlook',
  notion: '📝 Notion',
  discord: '🎮 Discord',
}

const PRIORITY_OPTIONS = ['low', 'medium', 'high'] as const

export default function AddTaskScreen() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [selectedPlatform, setSelectedPlatform] = useState('gmail')
  const [showPlatformPicker, setShowPlatformPicker] = useState(false)
  const [deadline, setDeadline] = useState('Mar 20, 2026')
  const [estimatedTime, setEstimatedTime] = useState('30')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')

  const handleAdd = () => {
    // TODO: actually save this task to state or backend
    router.back()
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      {/* drag handle */}
      <View style={styles.handle} />

      {/* header */}
      <View style={styles.header}>
        <Text style={styles.title}>Add Task Manually</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <Text style={styles.closeIcon}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* task title */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Task Title</Text>
          <TextInput
            style={styles.textInput}
            value={title}
            onChangeText={setTitle}
            placeholder="What do you need to do?"
            placeholderTextColor={colors.textSecondary}
            multiline
            maxLength={150}
            autoFocus
          />
        </View>

        {/* source platform */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Source Platform</Text>
          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => setShowPlatformPicker(prev => !prev)}
            activeOpacity={0.7}
          >
            <Text style={styles.dropdownValue}>{PLATFORM_LABELS[selectedPlatform]}</Text>
            <Text style={styles.dropdownChevron}>{showPlatformPicker ? '∧' : '∨'}</Text>
          </TouchableOpacity>

          {showPlatformPicker && (
            <View style={styles.platformOptions}>
              {PLATFORMS.map(p => (
                <TouchableOpacity
                  key={p}
                  style={[
                    styles.platformOption,
                    selectedPlatform === p && styles.platformOptionActive,
                  ]}
                  onPress={() => {
                    setSelectedPlatform(p)
                    setShowPlatformPicker(false)
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.platformOptionText}>{PLATFORM_LABELS[p]}</Text>
                  {selectedPlatform === p && (
                    <Text style={styles.platformOptionCheck}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* deadline */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Deadline</Text>
          <TextInput
            style={styles.textInput}
            value={deadline}
            onChangeText={setDeadline}
            placeholder="e.g. Mar 20, 2026"
            placeholderTextColor={colors.textSecondary}
            // TODO: replace with a real date picker
          />
        </View>

        {/* estimated time */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Estimated Time (minutes)</Text>
          <TextInput
            style={styles.textInput}
            value={estimatedTime}
            onChangeText={setEstimatedTime}
            placeholder="30"
            placeholderTextColor={colors.textSecondary}
            keyboardType="numeric"
          />
        </View>

        {/* priority */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Priority</Text>
          <View style={styles.priorityOptions}>
            {PRIORITY_OPTIONS.map(p => {
              const colorMap = {
                low: colors.urgencyGreen,
                medium: colors.urgencyYellow,
                high: colors.urgencyRed,
              }
              const isActive = priority === p
              return (
                <TouchableOpacity
                  key={p}
                  style={[
                    styles.priorityOption,
                    isActive && { borderColor: colorMap[p], backgroundColor: colorMap[p] + '20' },
                  ]}
                  onPress={() => setPriority(p)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.priorityDot, { backgroundColor: colorMap[p] }]} />
                  <Text style={[styles.priorityText, isActive && { color: colorMap[p] }]}>
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.addButton, !title.trim() && styles.addButtonDisabled]}
          onPress={handleAdd}
          disabled={!title.trim()}
          activeOpacity={0.8}
        >
          <Text style={styles.addButtonText}>Add Task</Text>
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
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    flex: 1,
    fontFamily: fonts.monoBold,
    fontSize: 16,
    color: colors.textPrimary,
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
    paddingTop: spacing.lg,
  },
  field: {
    marginBottom: spacing.lg,
    gap: 8,
  },
  fieldLabel: {
    fontFamily: fonts.monoBold,
    fontSize: 11,
    color: colors.textSecondary,
    letterSpacing: 1,
  },
  textInput: {
    backgroundColor: colors.bgTertiary,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    fontFamily: fonts.mono,
    fontSize: 14,
    color: colors.textPrimary,
    minHeight: 48,
  },
  dropdown: {
    backgroundColor: colors.bgTertiary,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownValue: {
    fontFamily: fonts.mono,
    fontSize: 14,
    color: colors.textPrimary,
  },
  dropdownChevron: {
    fontFamily: fonts.mono,
    fontSize: 14,
    color: colors.textSecondary,
  },
  platformOptions: {
    backgroundColor: colors.bgTertiary,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  platformOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  platformOptionActive: {
    backgroundColor: colors.accent + '15',
  },
  platformOptionText: {
    flex: 1,
    fontFamily: fonts.mono,
    fontSize: 14,
    color: colors.textPrimary,
  },
  platformOptionCheck: {
    fontFamily: fonts.monoBold,
    fontSize: 14,
    color: colors.accent,
  },
  priorityOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgTertiary,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  priorityText: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textSecondary,
  },
  footer: {
    paddingHorizontal: spacing.md,
    paddingBottom: 32,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  addButton: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: 16,
    alignItems: 'center',
  },
  addButtonDisabled: {
    opacity: 0.5,
  },
  addButtonText: {
    fontFamily: fonts.monoBold,
    fontSize: 15,
    color: '#fff',
  },
})
