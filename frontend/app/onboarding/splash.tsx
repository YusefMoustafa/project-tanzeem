import { useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Animated } from 'react-native'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { colors, fonts } from '../../constants/theme'

export default function SplashScreen() {
  const router = useRouter()
  // three dots that pulse in sequence
  const dot1 = useRef(new Animated.Value(0.3)).current
  const dot2 = useRef(new Animated.Value(0.3)).current
  const dot3 = useRef(new Animated.Value(0.3)).current

  useEffect(() => {
    // stagger the dots so they pulse one after another
    const pulseDot = (dot: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0.3, duration: 400, useNativeDriver: true }),
          Animated.delay(800),
        ])
      )

    const anim1 = pulseDot(dot1, 0)
    const anim2 = pulseDot(dot2, 200)
    const anim3 = pulseDot(dot3, 400)
    anim1.start()
    anim2.start()
    anim3.start()

    // auto-advance — 2s is enough to feel intentional
    const timer = setTimeout(() => router.replace('/onboarding/auth'), 2000)

    return () => {
      clearTimeout(timer)
      anim1.stop()
      anim2.stop()
      anim3.stop()
    }
  }, [])

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.center}>
        <Text style={styles.wordmark}>tanzeem</Text>
        <Text style={styles.tagline}>your tasks, extracted automatically</Text>
        <View style={styles.dots}>
          <Animated.View style={[styles.dot, { opacity: dot1 }]} />
          <Animated.View style={[styles.dot, { opacity: dot2 }]} />
          <Animated.View style={[styles.dot, { opacity: dot3 }]} />
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
    gap: 16,
  },
  wordmark: {
    fontFamily: fonts.display,
    fontSize: 52,
    color: colors.textPrimary,
    letterSpacing: -1,
  },
  tagline: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 32,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
})
