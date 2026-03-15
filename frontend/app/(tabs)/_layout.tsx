import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Tabs, useRouter } from 'expo-router'
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import { colors, fonts } from '../../constants/theme'

// had to use a fully custom tab bar bc the center add button needs to float above the bar
function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const router = useRouter()

  const leftTabs = [
    { name: 'index', label: 'Home', icon: '⌂', iconActive: '⌂' },
    { name: 'calendar', label: 'Calendar', icon: '◫', iconActive: '◫' },
  ]
  const rightTabs = [
    { name: 'integrations', label: 'Tasks', icon: '⌘', iconActive: '⌘' },
    { name: 'settings', label: 'Settings', icon: '◎', iconActive: '◎' },
  ]

  const renderTab = (tab: { name: string; label: string; icon: string; iconActive: string }) => {
    const routeIndex = state.routes.findIndex(r => r.name === tab.name)
    const isFocused = state.index === routeIndex
    const color = isFocused ? colors.accent : colors.urgencyGrey

    return (
      <TouchableOpacity
        key={tab.name}
        onPress={() => navigation.navigate(tab.name)}
        style={styles.tabButton}
        activeOpacity={0.7}
      >
        <Text style={[styles.tabIcon, { color }]}>{isFocused ? tab.iconActive : tab.icon}</Text>
        <Text style={[styles.tabLabel, { color }]}>{tab.label}</Text>
      </TouchableOpacity>
    )
  }

  return (
    <View style={styles.tabBarContainer}>
      {leftTabs.map(renderTab)}

      {/* center add button floats above the bar */}
      <TouchableOpacity
        onPress={() => router.push('/add')}
        style={styles.addButtonWrapper}
        activeOpacity={0.8}
      >
        <View style={styles.addButton}>
          <Text style={styles.addIcon}>+</Text>
        </View>
      </TouchableOpacity>

      {rightTabs.map(renderTab)}
    </View>
  )
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar' }} />
      <Tabs.Screen name="integrations" options={{ title: 'Integrations' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  )
}

const styles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: 'row',
    backgroundColor: colors.bgPrimary,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: 24,
    paddingTop: 8,
    alignItems: 'center',
    height: 80,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingTop: 4,
  },
  tabIcon: {
    fontSize: 20,
  },
  tabLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
  },
  addButtonWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    // glow effect
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
    marginTop: -20,
  },
  addIcon: {
    fontSize: 28,
    color: '#fff',
    lineHeight: 32,
    marginTop: -2,
  },
})
