import { Stack } from 'expo-router'

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        // fade feels right for onboarding — less jarring than slide
        animation: 'fade',
        contentStyle: { backgroundColor: '#0A0A0F' },
      }}
    />
  )
}
