import { router } from 'expo-router';
import { ArrowLeft, ArrowUpRight, Bell, RefreshCw, Sparkles, TrendingUp, TriangleAlert } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Screen } from '../../components/layout/Screen';
import { useTheme } from '../../lib/theme';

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

function getColors(type: string, tk: ReturnType<typeof useTheme>['tk']) {
  switch (type) {
    case 'warn': return { bg: tk.warnSoft, icon: tk.warn };
    case 'pos': return { bg: tk.posSoft, icon: tk.pos };
    default: return { bg: tk.accentSoft, icon: tk.accent };
  }
}

export default function Notifications() {
  const { tk } = useTheme();

  return (
    <Screen scroll padBottom={40}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}>
        <Pressable
          onPress={() => router.back()}
          style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
        >
          <ArrowLeft size={20} color={tk.text} strokeWidth={2} />
        </Pressable>
        <View style={{ flex: 1 }} />
        <Pressable>
          <Text style={{ fontSize: 13, fontFamily: 'Geist-Medium', color: tk.accent }}>Mark all read</Text>
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        <Text style={{ fontSize: 28, fontFamily: 'Geist-Bold', color: tk.text, letterSpacing: -0.8, marginBottom: 4 }}>
          Notifications
        </Text>
        <Text style={{ fontSize: 13, fontFamily: 'Geist-Regular', color: tk.text3, marginBottom: 24 }}>
          5 new · this week
        </Text>

        <View style={{ gap: 10 }}>
          {NOTIFICATIONS.map((n, i) => {
            const colors = getColors(n.type, tk);
            const IconComp = n.icon;
            return (
              <Animated.View key={n.id} entering={FadeInDown.delay(i * 50).duration(250)}>
                <View
                  style={{
                    backgroundColor: tk.surface,
                    borderRadius: 18,
                    padding: 16,
                    borderWidth: 1,
                    borderColor: tk.border,
                    flexDirection: 'row',
                    gap: 12,
                  }}
                >
                  <View
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      backgroundColor: colors.bg,
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <IconComp size={18} color={colors.icon} strokeWidth={2} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 3 }}>
                      <Text style={{ flex: 1, fontSize: 14, fontFamily: 'Geist-SemiBold', color: tk.text }}>
                        {n.title}
                      </Text>
                      {n.unread && (
                        <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: tk.accent, marginLeft: 8 }} />
                      )}
                    </View>
                    <Text style={{ fontSize: 11, fontFamily: 'Geist-Regular', color: tk.text3, marginBottom: 6 }}>
                      {n.time}
                    </Text>
                    <Text style={{ fontSize: 13, fontFamily: 'Geist-Regular', color: tk.text2, lineHeight: 18 }}>
                      {n.body}
                    </Text>
                  </View>
                </View>
              </Animated.View>
            );
          })}
        </View>
      </View>
    </Screen>
  );
}
