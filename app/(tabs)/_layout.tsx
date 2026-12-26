import { Tabs } from 'expo-router';
import { useClientOnlyValue } from '@/components/useClientOnlyValue';
import { Text } from 'react-native';
import { useAppTheme } from '@/src/services/appTheme';

export default function TabLayout() {
  const { colors } = useAppTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.subtle,
        tabBarStyle: {
          backgroundColor: colors.surfaceSolid,
          height: 68,
          borderTopWidth: 1,
          borderTopColor: colors.border,
        },
        headerShown: useClientOnlyValue(false, true),
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color, focused }) => <Text style={{ color, opacity: focused ? 1 : 0.72, fontSize: 20 }}>⌂</Text> }} />
      <Tabs.Screen name="reminders" options={{ title: 'Reminders', tabBarIcon: ({ color, focused }) => <Text style={{ color, opacity: focused ? 1 : 0.72, fontSize: 20 }}>◉</Text> }} />
      <Tabs.Screen
        name="create"
        options={{
          title: 'Create',
          headerShown: false,
          tabBarIcon: ({ color, focused }) => <Text style={{ color, opacity: focused ? 1 : 0.72, fontSize: 28 }}>＋</Text>,
        }}
      />
      <Tabs.Screen name="two" options={{ title: 'History', tabBarIcon: ({ color, focused }) => <Text style={{ color, opacity: focused ? 1 : 0.72, fontSize: 20 }}>◷</Text> }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: ({ color, focused }) => <Text style={{ color, opacity: focused ? 1 : 0.72, fontSize: 20 }}>⚙</Text> }} />
    </Tabs>
  );
}
