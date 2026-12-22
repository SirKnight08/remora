import { Tabs } from 'expo-router';
import { useColorScheme } from '@/components/useColorScheme';
import { useClientOnlyValue } from '@/components/useClientOnlyValue';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#6D7FF7',
        tabBarStyle: { backgroundColor: colorScheme === 'dark' ? '#11121A' : '#FFFFFF', height: 68 },
        headerShown: useClientOnlyValue(false, true),
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: () => null }} />
      <Tabs.Screen name="reminders" options={{ title: 'Reminders', tabBarIcon: () => null }} />
      <Tabs.Screen name="create" options={{ title: 'Create', href: '/create', tabBarIcon: () => null }} />
      <Tabs.Screen name="two" options={{ title: 'History', tabBarIcon: () => null }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: () => null }} />
    </Tabs>
  );
}
