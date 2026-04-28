import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Sparkles, TrendingDown } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Screen } from '../../components/layout/Screen';
import { TabBar } from '../../components/layout/TabBar';
import { Card } from '../../components/ui/Card';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { BarChart } from '../../components/charts/BarChart';
import { DonutChart } from '../../components/charts/DonutChart';
import { useTheme } from '../../lib/theme';
import { useAppStore } from '../../stores/useAppStore';
import { SAMPLE } from '../../lib/tokens';
import { formatAmountShort } from '../../lib/format';

const PERIODS = ['Week', 'Month', 'Year', 'All'] as const;
type Period = typeof PERIODS[number];

const WEEKLY_DATA = [
  { label: 'Mon', value: 18400 },
  { label: 'Tue', value: 9200 },
  { label: 'Wed', value: 24600 },
  { label: 'Thu', value: 14800 },
  { label: 'Fri', value: 31200 },
  { label: 'Sat', value: 42500, active: true },
  { label: 'Sun', value: 11800 },
];

const INSIGHTS = [
  'You spend 3× more on weekends than weekdays. Setting a Saturday limit could save you ₦18k/month.',
  'Your transport costs have dropped 12% this month — great job!',
  'Groceries are your biggest category at 35% of monthly spend.',
];

export default function Insights() {
  const { tk } = useTheme();
  const period = useAppStore((s) => s.insightsPeriod);
  const setPeriod = useAppStore((s) => s.setInsightsPeriod);
  const [activePeriod, setActivePeriod] = useState<Period>('Month');

  const symbol = '₦';
  const spent = SAMPLE.spent;
  const lastMonthSpent = 187300;
  const pctChange = ((spent - lastMonthSpent) / lastMonthSpent * 100).toFixed(1);
  const isDown = spent < lastMonthSpent;

  const catSegments = SAMPLE.categories
    .filter((c) => c.type === 'expense' && c.budget)
    .slice(0, 5)
    .map((c) => ({ value: c.budget ?? 0, color: c.color, name: c.name }));

  const totalCat = catSegments.reduce((s, c) => s + c.value, 0);

  return (
    <View style={{ flex: 1, backgroundColor: tk.bg }}>
      <Screen scroll padBottom={120}>
        {/* Header */}
        <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}>
          <Text style={{ fontSize: 32, fontFamily: 'Geist-Bold', color: tk.text, letterSpacing: -1 }}>
            Insights
          </Text>
        </View>

        <View style={{ paddingHorizontal: 16, gap: 16 }}>
          {/* Period selector */}
          <Animated.View entering={FadeInDown.delay(50).duration(250)}>
            <View
              style={{
                flexDirection: 'row',
                backgroundColor: tk.surface2,
                borderRadius: 14,
                padding: 4,
              }}
            >
              {PERIODS.map((p) => {
                const active = activePeriod === p;
                return (
                  <Pressable
                    key={p}
                    onPress={() => setActivePeriod(p)}
                    style={{
                      flex: 1,
                      paddingVertical: 8,
                      borderRadius: 10,
                      alignItems: 'center',
                      backgroundColor: active ? tk.surface : 'transparent',
                      shadowColor: active ? '#000' : 'transparent',
                      shadowOpacity: active ? 0.06 : 0,
                      shadowRadius: 4,
                      shadowOffset: { width: 0, height: 2 },
                      elevation: active ? 2 : 0,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        fontFamily: active ? 'Geist-SemiBold' : 'Geist-Regular',
                        color: active ? tk.text : tk.text3,
                      }}
                    >
                      {p}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>

          {/* Spend chart card */}
          <Animated.View entering={FadeInDown.delay(100).duration(300)}>
            <Card padding={20}>
              <Text style={{ fontSize: 11, fontFamily: 'Geist-SemiBold', letterSpacing: 0.8, color: tk.text3, textTransform: 'uppercase', marginBottom: 6 }}>
                Spent This Month
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                <Text style={{ fontSize: 36, fontFamily: 'GeistMono-Bold', color: tk.text, letterSpacing: -2 }}>
                  {formatAmountShort(spent, symbol)}
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: tk.posSoft,
                    borderRadius: 20,
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    gap: 3,
                  }}
                >
                  <TrendingDown size={12} color={tk.pos} strokeWidth={2.5} />
                  <Text style={{ fontSize: 12, fontFamily: 'Geist-SemiBold', color: tk.pos }}>
                    {Math.abs(Number(pctChange))}%
                  </Text>
                </View>
              </View>
              <Text style={{ fontSize: 12, fontFamily: 'Geist-Regular', color: tk.text3, marginBottom: 20 }}>
                vs {formatAmountShort(lastMonthSpent, symbol)} last month
              </Text>
              <BarChart data={WEEKLY_DATA} height={100} symbol={symbol} />
            </Card>
          </Animated.View>

          {/* By category donut */}
          <Animated.View entering={FadeInDown.delay(150).duration(300)}>
            <Card padding={20}>
              <SectionHeader title="By Category" />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
                <DonutChart segments={catSegments} size={110} strokeWidth={14} />
                <View style={{ flex: 1, gap: 8 }}>
                  {catSegments.map((seg) => {
                    const pct = totalCat > 0 ? Math.round((seg.value / totalCat) * 100) : 0;
                    return (
                      <View key={seg.name} style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: seg.color, marginRight: 8 }} />
                        <Text style={{ flex: 1, fontSize: 12, fontFamily: 'Geist-Regular', color: tk.text2 }} numberOfLines={1}>
                          {seg.name}
                        </Text>
                        <Text style={{ fontSize: 12, fontFamily: 'GeistMono-SemiBold', color: tk.text3 }}>
                          {pct}%
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            </Card>
          </Animated.View>

          {/* AI Insight card */}
          <Animated.View entering={FadeInDown.delay(200).duration(300)}>
            <View
              style={{
                borderRadius: 20,
                backgroundColor: tk.accentSoft,
                borderWidth: 1,
                borderColor: tk.accent + '30',
                padding: 18,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    backgroundColor: tk.accent,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Sparkles size={16} color={tk.accentText} strokeWidth={2} />
                </View>
                <Text style={{ fontSize: 11, fontFamily: 'Geist-SemiBold', color: tk.accent, letterSpacing: 0.8, textTransform: 'uppercase' }}>
                  Insight
                </Text>
              </View>
              <Text style={{ fontSize: 14, fontFamily: 'Geist-Regular', color: tk.text, lineHeight: 21 }}>
                {INSIGHTS[0]}
              </Text>
            </View>
          </Animated.View>
        </View>
      </Screen>
      <TabBar />
    </View>
  );
}
