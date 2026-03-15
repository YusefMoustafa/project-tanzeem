import { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { colors, fonts, spacing, radius } from '../../constants/theme'
import { getPlatformEmoji, getPlatformName } from '../../constants/mockData'

type SyncFrequency = '15min' | '1hr' | '6hrs'

const CONNECTED = [
  { platform: 'gmail', tasks: 12, syncedAgo: '4m ago' },
  { platform: 'canvas', tasks: 8, syncedAgo: '4m ago' },
  { platform: 'slack', tasks: 3, syncedAgo: '4m ago' },
]

const AVAILABLE = ['outlook', 'notion', 'discord']

export default function IntegrationsScreen() {
  const [syncFreq, setSyncFreq] = useState<SyncFrequency>('1hr')

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        <Text style={styles.pageTitle}>Integrations</Text>

        {/* connected section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>CONNECTED</Text>
          <View style={styles.connectedDot} />
        </View>

        <View style={styles.card}>
          {CONNECTED.map((item, i) => (
            <View
              key={item.platform}
              style={[styles.integrationRow, i < CONNECTED.length - 1 && styles.rowBorder]}
            >
              <Text style={styles.platformEmoji}>{getPlatformEmoji(item.platform)}</Text>
              <View style={styles.integrationInfo}>
                <View style={styles.integrationTop}>
                  <Text style={styles.integrationName}>{getPlatformName(item.platform)}</Text>
                  <Text style={styles.syncedAgo}>Synced {item.syncedAgo}</Text>
                </View>
                <Text style={styles.tasksExtracted}>{item.tasks} tasks extracted</Text>
                {/* progress bar shows extraction health */}
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${Math.min(100, (item.tasks / 15) * 100)}%` },
                    ]}
                  />
                </View>
              </View>
              <TouchableOpacity>
                <Text style={styles.manageLink}>Manage</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* add more section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>ADD MORE</Text>
        </View>

        <View style={styles.card}>
          {AVAILABLE.map((platform, i) => (
            <View
              key={platform}
              style={[styles.integrationRow, i < AVAILABLE.length - 1 && styles.rowBorder]}
            >
              <Text style={styles.platformEmoji}>{getPlatformEmoji(platform)}</Text>
              <View style={styles.integrationInfo}>
                <Text style={styles.integrationName}>{getPlatformName(platform)}</Text>
                <Text style={styles.integrationDescription}>
                  Connect to extract tasks automatically
                </Text>
              </View>
              <TouchableOpacity style={styles.connectButton} activeOpacity={0.7}>
                <Text style={styles.connectButtonText}>Connect</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* sync frequency */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>SYNC FREQUENCY</Text>
        </View>

        <View style={[styles.card, styles.syncCard]}>
          <Text style={styles.syncLabel}>Check for new tasks every...</Text>
          <View style={styles.syncOptions}>
            {(['15min', '1hr', '6hrs'] as SyncFrequency[]).map(freq => (
              <TouchableOpacity
                key={freq}
                style={[styles.syncOption, syncFreq === freq && styles.syncOptionActive]}
                onPress={() => setSyncFreq(freq)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.syncOptionText,
                    syncFreq === freq && styles.syncOptionTextActive,
                  ]}
                >
                  {freq}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.syncNote}>
            More frequent sync uses more battery. Every hour is a good balance.
          </Text>
        </View>

        {/* last sync info */}
        <TouchableOpacity style={styles.syncNowButton} activeOpacity={0.7}>
          <Text style={styles.syncNowText}>⟳ Sync Now</Text>
        </TouchableOpacity>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  sectionTitle: {
    fontFamily: fonts.monoBold,
    fontSize: 11,
    color: colors.textSecondary,
    letterSpacing: 1.2,
  },
  connectedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.urgencyGreen,
  },
  card: {
    backgroundColor: colors.bgSecondary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  integrationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  platformEmoji: {
    fontSize: 24,
    width: 32,
    textAlign: 'center',
  },
  integrationInfo: {
    flex: 1,
    gap: 3,
  },
  integrationTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  integrationName: {
    fontFamily: fonts.monoBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  syncedAgo: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textSecondary,
  },
  tasksExtracted: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textSecondary,
  },
  integrationDescription: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textSecondary,
  },
  progressTrack: {
    height: 3,
    backgroundColor: colors.border,
    borderRadius: 2,
    marginTop: 4,
  },
  progressFill: {
    height: 3,
    backgroundColor: colors.urgencyGreen,
    borderRadius: 2,
  },
  manageLink: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.accent,
  },
  connectButton: {
    backgroundColor: colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  connectButtonText: {
    fontFamily: fonts.monoBold,
    fontSize: 12,
    color: '#fff',
  },
  syncCard: {
    padding: spacing.md,
    gap: 12,
  },
  syncLabel: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.textSecondary,
  },
  syncOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  syncOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.sm,
    backgroundColor: colors.bgTertiary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  syncOptionActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  syncOptionText: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.textSecondary,
  },
  syncOptionTextActive: {
    color: '#fff',
    fontFamily: fonts.monoBold,
  },
  syncNote: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 17,
  },
  syncNowButton: {
    backgroundColor: colors.bgSecondary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  syncNowText: {
    fontFamily: fonts.monoBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
})
