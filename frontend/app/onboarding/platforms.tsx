import { useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { colors, fonts, spacing, radius } from '../../constants/theme'
import { getPlatformEmoji, getPlatformName } from '../../constants/mockData'

const PLATFORMS = ['gmail', 'canvas', 'slack', 'outlook', 'notion', 'discord']
// these three are "already connected" in the demo
const CONNECTED_PLATFORMS = new Set(['gmail', 'canvas', 'slack'])

export default function PlatformsScreen() {
  const router = useRouter()
  const [connected, setConnected] = useState(CONNECTED_PLATFORMS)

  const handleConnect = (platform: string) => {
    setConnected(prev => new Set([...prev, platform]))
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Where do your{'\n'}tasks live?</Text>
          <Text style={styles.subtitle}>
            Connect your platforms and we'll automatically extract tasks from your messages.
          </Text>
        </View>

        <View style={styles.grid}>
          {PLATFORMS.map(platform => {
            const isConnected = connected.has(platform)
            return (
              <View
                key={platform}
                style={[styles.platformCard, isConnected && styles.platformCardConnected]}
              >
                <Text style={styles.platformEmoji}>{getPlatformEmoji(platform)}</Text>
                <Text style={styles.platformName}>{getPlatformName(platform)}</Text>

                {isConnected ? (
                  <View style={styles.connectedBadge}>
                    <Text style={styles.connectedText}>✓ Connected</Text>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.connectButton}
                    onPress={() => handleConnect(platform)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.connectButtonText}>Connect</Text>
                  </TouchableOpacity>
                )}
              </View>
            )
          })}
        </View>

        <TouchableOpacity onPress={() => router.push('/onboarding/notifications')} style={styles.skipButton}>
          <Text style={styles.skipText}>Skip for now</Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.continueButton}
          onPress={() => router.push('/onboarding/notifications')}
          activeOpacity={0.8}
        >
          <Text style={styles.continueButtonText}>Start Extracting Tasks →</Text>
        </TouchableOpacity>
      </View>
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
    paddingBottom: 100,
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
    lineHeight: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: spacing.xl,
  },
  platformCard: {
    width: '47%',
    backgroundColor: colors.bgSecondary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    alignItems: 'center',
    gap: 8,
  },
  platformCardConnected: {
    borderColor: colors.urgencyGreen + '40',
    backgroundColor: colors.urgencyGreen + '08',
  },
  platformEmoji: {
    fontSize: 28,
  },
  platformName: {
    fontFamily: fonts.monoBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  connectedBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: colors.urgencyGreen + '20',
  },
  connectedText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.urgencyGreen,
  },
  connectButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.accent,
  },
  connectButtonText: {
    fontFamily: fonts.monoBold,
    fontSize: 12,
    color: '#fff',
  },
  skipButton: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  skipText: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.textSecondary,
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
