import { Tabs } from 'expo-router';
import React from 'react';
import { TabBar } from '@/components/layout';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      // No freezeOnBlur: leaving Insights while its bars and entering
      // animations were still running left Android re-committing the frozen
      // tree several times a second, the JS thread pinned for as long as the
      // app stayed open.
      screenOptions={{ headerShown: false, animation: 'none', lazy: true }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="activity" />
      <Tabs.Screen name="insights" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
