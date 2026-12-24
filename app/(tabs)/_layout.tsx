import { Tabs } from 'expo-router';
import { useColorScheme } from '@/components/useColorScheme';
import { useClientOnlyValue } from '@/components/useClientOnlyValue';
import { Text } from 'react-native';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#6D7FF7',
        tabBarStyle: {
          backgroundColor: colorScheme === 'dark' ? 'rgba(17,18,26,0.94)' : 'rgba(255,255,255,0.92)',
          height: 68,
          borderTopWidth: 1,
          borderTopColor: colorScheme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.96)',
        },
        headerShown: useClientOnlyValue(false, true),
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color, focused }) => focused ? <Text style={{ color, fontSize: 20 }}>⌂</Text> : null }} />
      <Tabs.Screen name="reminders" options={{ title: 'Reminders', tabBarIcon: ({ color, focused }) => focused ? <Text style={{ color, fontSize: 20 }}>◉</Text> : null }} />
      <Tabs.Screen
        name="create"
        options={{
          title: 'Create',
          href: '/create',
          tabBarIcon: ({ color, focused }) => focused ? <Text style={{ color, fontSize: 28 }}>＋</Text> : null,
        }}
      />
      <Tabs.Screen name="two" options={{ title: 'History', tabBarIcon: ({ color, focused }) => focused ? <Text style={{ color, fontSize: 20 }}>◷</Text> : null }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: ({ color, focused }) => focused ? <Text style={{ color, fontSize: 20 }}>⚙</Text> : null }} />
    </Tabs>
  );
}
