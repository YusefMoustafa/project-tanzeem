import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { colors, fonts, spacing, radius } from '../../constants/theme'

export default function AuthScreen() {
  const router = useRouter()

  // any auth method goes to platforms — backend handles actual auth later
  const handleAuth = () => router.push('/onboarding/platforms')

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Text style={styles.wordmark}>tanzeem</Text>
        <Text style={styles.tagline}>your tasks, extracted automatically</Text>
        <Text style={styles.subtitle}>
          Connect your platforms once. We'll handle the rest.
        </Text>
      </View>

      <View style={styles.authButtons}>
        <TouchableOpacity style={styles.authCard} onPress={handleAuth} activeOpacity={0.7}>
          <Text style={styles.authIcon}>🔵</Text>
          <Text style={styles.authLabel}>Continue with Google</Text>
          <Text style={styles.authArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.authCard} onPress={handleAuth} activeOpacity={0.7}>
          <Text style={styles.authIcon}>🍎</Text>
          <Text style={styles.authLabel}>Continue with Apple</Text>
          <Text style={styles.authArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.authCard} onPress={handleAuth} activeOpacity={0.7}>
          <Text style={styles.authIcon}>✉️</Text>
          <Text style={styles.authLabel}>Continue with Email</Text>
          <Text style={styles.authArrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.terms}>
          By continuing, you agree to our{' '}
          <Text style={styles.termsLink}>Terms of Service</Text>
          {' '}and{' '}
          <Text style={styles.termsLink}>Privacy Policy</Text>
        </Text>
        <TouchableOpacity onPress={handleAuth}>
          <Text style={styles.signIn}>Already have an account? Sign in</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
    paddingHorizontal: spacing.xl,
    justifyContent: 'space-between',
    paddingTop: 80,
    paddingBottom: 48,
  },
  header: {
    gap: 12,
  },
  wordmark: {
    fontFamily: fonts.display,
    fontSize: 44,
    color: colors.textPrimary,
    letterSpacing: -1,
  },
  tagline: {
    fontFamily: fonts.mono,
    fontSize: 14,
    color: colors.accent,
  },
  subtitle: {
    fontFamily: fonts.mono,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
    marginTop: 4,
  },
  authButtons: {
    gap: 12,
  },
  authCard: {
    backgroundColor: colors.bgSecondary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 18,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  authIcon: {
    fontSize: 20,
  },
  authLabel: {
    flex: 1,
    fontFamily: fonts.mono,
    fontSize: 15,
    color: colors.textPrimary,
  },
  authArrow: {
    fontFamily: fonts.mono,
    fontSize: 20,
    color: colors.textSecondary,
  },
  footer: {
    alignItems: 'center',
    gap: 16,
  },
  terms: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  termsLink: {
    color: colors.accent,
  },
  signIn: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.accent,
  },
})
