import { router } from 'expo-router';
import { ChevronRightIcon as ChevronRight } from 'lucide-nativewind';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Card, Money, PressableScale, SectionHeader } from '@/components/ui';
import { haptics, TABULAR } from '@/lib';
import { useAppStore } from '@/stores';
import type { CategorySpend } from '../hooks/useDashboardData';
import { useWipeIn } from '../hooks/useWipeIn';

interface Props {
  categories: CategorySpend[];
  totalSpent: number;
  monthLabel: string;
  symbol: string;
  replayKey: number;
}

const SHOWN = 3;

/**
 * Where this month's money went, in one bar and three rows.
 *
 * Fills what used to be dead space under the list with the one thing the rest
 * of the screen does not say — which categories the spending is in — and each
 * row is a way into that category.
 */
export function TopCategoriesCard({
  categories,
  totalSpent,
  monthLabel,
  symbol,
  replayKey,
}: Props) {
  const hidden = useAppStore((s) => s.hideBalances);
  const [barWidth, setBarWidth] = useState(0);
  const wipe = useWipeIn(barWidth, replayKey, 200);

  if (totalSpent <= 0 || categories.length === 0) return null;

  const top = categories.slice(0, SHOWN);
  const rest = categories.slice(SHOWN).reduce((s, c) => s + c.amount, 0);
  const segments =
    rest > 0
      ? [...top, { id: null, name: 'Everything else', color: '#B0B0B0', amount: rest }]
      : top;
  const lead = top[0];
  const leadPct = Math.round((lead.amount / totalSpent) * 100);

  return (
    <View>
      <SectionHeader
        title="Where it went"
        action="Insights"
        onAction={() => {
          haptics.tap();
          router.push('/(tabs)/insights' as never);
        }}
      />
      <Card padding={0} radius={24}>
        <View className="px-4 pt-4">
          <Text className="text-[13.5px] font-geist text-text2 leading-[19px]">
            <Text className="font-geist-semibold text-text">{lead.name}</Text>
            {leadPct >= 100
              ? ` is all of ${monthLabel}'s spending so far.`
              : ` is ${leadPct}% of ${monthLabel}'s spending so far.`}
          </Text>

          <View
            className="h-[8px] rounded-full overflow-hidden bg-surface2 mt-3 mb-1"
            onLayout={(e) => setBarWidth(Math.round(e.nativeEvent.layout.width))}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Animated.View style={[{ flexDirection: 'row', flex: 1, gap: 2 }, wipe]}>
              {segments.map((s) => (
                <View
                  key={s.id ?? s.name}
                  style={{ flex: s.amount, backgroundColor: s.color, borderRadius: 4 }}
                />
              ))}
            </Animated.View>
          </View>
        </View>

        <View className="pt-1 pb-1">
          {top.map((c) => (
            <CategoryLine
              key={c.id ?? c.name}
              category={c}
              pct={Math.round((c.amount / totalSpent) * 100)}
              symbol={symbol}
              hidden={hidden}
            />
          ))}
        </View>
      </Card>
    </View>
  );
}

function CategoryLine({
  category,
  pct,
  symbol,
  hidden,
}: {
  category: CategorySpend;
  pct: number;
  symbol: string;
  hidden: boolean;
}) {
  const content = (
    <View className="flex-row items-center px-4 py-[11px]">
      <View
        className="w-[8px] h-[8px] rounded-full mr-3"
        style={{ backgroundColor: category.color }}
      />
      <Text className="flex-1 text-[14px] font-geist-medium text-text" numberOfLines={1}>
        {category.name}
      </Text>
      <Text className="text-[14px] font-geist-semibold text-text ml-3" style={TABULAR}>
        {hidden ? '••••' : <Money value={category.amount} symbol={symbol} short />}
      </Text>
      <Text className="w-[44px] text-right text-[12.5px] font-geist text-text3" style={TABULAR}>
        {pct}%
      </Text>
      {category.id ? (
        <ChevronRight size={14} className="text-text3 ml-1" strokeWidth={2} />
      ) : (
        <View className="w-[18px]" />
      )}
    </View>
  );

  // Uncategorised spend and privacy decoys have no category screen behind them.
  if (!category.id) return content;

  return (
    <PressableScale
      scaleTo={0.98}
      accessibilityRole="button"
      accessibilityLabel={`${category.name}, ${pct} percent of spending`}
      accessibilityHint="Opens the category"
      className="active:bg-surface2"
      onPress={() => {
        haptics.tap();
        router.push(`/(modals)/categories/${category.id}` as never);
      }}
    >
      {content}
    </PressableScale>
  );
}
