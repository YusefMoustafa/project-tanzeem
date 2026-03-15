import { useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Animated } from 'react-native'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { colors, fonts } from '../../constants/theme'

const PLATFORM_ICONS = ['📧', '📚', '💬', '📝', '🎮', '📨']

// positions around a center point (radius ~80)
const ICON_POSITIONS = [
  { x: 0, y: -90 },
  { x: 78, y: -45 },
  { x: 78, y: 45 },
  { x: 0, y: 90 },
  { x: -78, y: 45 },
  { x: -78, y: -45 },
]

export default function LoadingScreen() {
  const router = useRouter()
  const pulseAnims = useRef(PLATFORM_ICONS.map(() => new Animated.Value(1))).current
  const lineAnims = useRef(PLATFORM_ICONS.map(() => new Animated.Value(0))).current
  const centerPulse = useRef(new Animated.Value(1)).current

  useEffect(() => {
    // pulse each icon and animate convergence lines
    pulseAnims.forEach((anim, i) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 150),
          Animated.timing(anim, { toValue: 1.2, duration: 500, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 1, duration: 500, useNativeDriver: true }),
          Animated.delay(600),
        ])
      ).start()
    })

    // lines grow from icons toward center
    lineAnims.forEach((anim, i) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 150),
          Animated.timing(anim, { toValue: 1, duration: 600, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.delay(750),
        ])
      ).start()
    })

    // center wordmark pulses too
    Animated.loop(
      Animated.sequence([
        Animated.timing(centerPulse, { toValue: 1.05, duration: 800, useNativeDriver: true }),
        Animated.timing(centerPulse, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    ).start()

    // advance to main app after 3s
    const timer = setTimeout(() => router.replace('/(tabs)'), 3000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.orbitContainer}>
        {/* converging line dots */}
        {lineAnims.map((anim, i) => {
          const pos = ICON_POSITIONS[i]
          // dots travel from icon toward center, so they shrink in translation
          return (
            <Animated.View
              key={`line-${i}`}
              style={[
                styles.lineDot,
                {
                  opacity: anim,
                  transform: [
                    {
                      translateX: anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [pos.x * 0.5, 0],
                      }),
                    },
                    {
                      translateY: anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [pos.y * 0.5, 0],
                      }),
                    },
                  ],
                },
              ]}
            />
          )
        })}

        {/* platform icons orbiting */}
        {PLATFORM_ICONS.map((emoji, i) => {
          const pos = ICON_POSITIONS[i]
          return (
            <Animated.View
              key={`icon-${i}`}
              style={[
                styles.orbitIcon,
                {
                  transform: [
                    { translateX: pos.x },
                    { translateY: pos.y },
                    { scale: pulseAnims[i] },
                  ],
                },
              ]}
            >
              <Text style={styles.orbitEmoji}>{emoji}</Text>
            </Animated.View>
          )
        })}

        {/* center wordmark */}
        <Animated.View style={[styles.centerMark, { transform: [{ scale: centerPulse }] }]}>
          <Text style={styles.centerText}>t</Text>
        </Animated.View>
      </View>

      <Text style={styles.loadingText}>Pulling in your tasks...</Text>
      <Text style={styles.loadingSubtext}>scanning Gmail, Canvas, Slack</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 40,
  },
  orbitContainer: {
    width: 240,
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  lineDot: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
  orbitIcon: {
    position: 'absolute',
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgTertiary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  orbitEmoji: {
    fontSize: 20,
  },
  centerMark: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    // glow
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 10,
  },
  centerText: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: '#fff',
  },
  loadingText: {
    fontFamily: fonts.monoBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  loadingSubtext: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: -32,
  },
})
