import { router } from 'expo-router';
import { ArrowLeft, ArrowUpRight, Bell, RefreshCw, Sparkles, TrendingUp, TriangleAlert } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Screen } from '@/components/layout';
import { useTheme } from '@/lib';

const NOTIFICATIONS = [
  {
    id: '1',
    type: 'warn',
    icon: TriangleAlert,
    title: 'Rent & Utilities at 100%',
    time: '2h ago',
    body: "You've hit your monthly budget for Rent & Utilities.",
    unread: true,
  },
  {
    id: '2',
    type: 'info',
    icon: Sparkles,
    title: 'Weekend forecast',
    time: '5h ago',
    body: "At your current rate, you'll spend ₦42k this weekend.",
    unread: true,
  },
  {
    id: '3',
    type: 'pos',
    icon: TrendingUp,
    title: "You're ahead of goal",
    time: 'Yesterday',
    body: "You've saved ₦18k more than last month at this point.",
    unread: false,
  },
  {
    id: '4',
    type: 'info',
    icon: RefreshCw,
    title: 'Netflix renewed',
    time: 'Yesterday',
    body: 'Your Netflix subscription of ₦4,300 has been charged.',
    unread: false,
  },
  {
    id: '5',
    type: 'warn',
    icon: Bell,
    title: 'Bolt — unusual amount',
    time: '2 days ago',
    body: 'A Bolt charge of ₦12,400 is 3× your average ride.',
    unread: false,
  },
];

function NotificationItem({ n, index }: { n: typeof NOTIFICATIONS[0], index: number }) {
  const IconComp = n.icon;
  
  // Map types to tailwind classes
  const colorMap = {
    warn: { bg: 'bg-warn-soft', icon: 'text-warn' },
    pos: { bg: 'bg-pos-soft', icon: 'text-pos' },
    info: { bg: 'bg-accent-soft', icon: 'text-accent' },
  };
  const theme = colorMap[n.type as keyof typeof colorMap] || colorMap.info;

  return (
    <Animated.View entering={FadeInDown.delay(index * 50).duration(250)}>
      <View className="bg-surface rounded-[18px] p-4 border border-border flex-row gap-3">
        <View className={`w-[38px] h-[38px] rounded-xl items-center justify-center shrink-0 ${theme.bg}`}>
          <IconComp size={18} className={theme.icon} strokeWidth={2} />
        </View>
        <View className="flex-1">
          <View className="flex-row items-center mb-[3px]">
            <Text className="flex-1 text-[14px] font-geist-semibold text-text">
              {n.title}
            </Text>
            {n.unread && (
              <View className="w-[7px] h-[7px] rounded-full bg-accent ml-2" />
            )}
          </View>
          <Text className="text-[11px] font-geist text-text3 mb-[6px]">
            {n.time}
          </Text>
          <Text className="text-[13px] font-geist text-text2 leading-[18px]">
            {n.body}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}

export default function Notifications() {
  return (
    <Screen scroll padBottom={40}>
      {/* Header */}
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 items-center justify-center"
        >
          <ArrowLeft size={20} className="text-text" strokeWidth={2} />
        </Pressable>
        <View className="flex-1" />
        <Pressable>
          <Text className="text-[13px] font-geist-medium text-accent">Mark all read</Text>
        </Pressable>
      </View>

      <View className="px-5">
        <Text className="text-[28px] font-geist-bold text-text -tracking-[0.8px] mb-1">
          Notifications
        </Text>
        <Text className="text-[13px] font-geist text-text3 mb-6">
          5 new · this week
        </Text>

        <View className="gap-[10px]">
          {NOTIFICATIONS.map((n, i) => (
            <NotificationItem key={n.id} n={n} index={i} />
          ))}
        </View>
      </View>
    </Screen>
  );
}
