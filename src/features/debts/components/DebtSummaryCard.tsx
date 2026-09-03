import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card, Money } from '@/components/ui';
import type { DebtTotals } from '@/lib';

type Props = {
  totals: DebtTotals;
  symbol: string;
};

/**
 * The two sides and what they come to.
 *
 * Deliberately not folded into the dashboard's balance: a debt is not spending,
 * and quietly mixing the two would change what every other figure in the app
 * means.
 */
export function DebtSummaryCard({ totals, symbol }: Props) {
  const { owedToMe, iOwe, net } = totals;

  return (
    <Animated.View entering={FadeInDown.delay(100).duration(300)}>
      <Card padding={0}>
        <View className="flex-row">
          {[
            { label: 'Owed to you', value: owedToMe, color: 'text-pos' },
            { label: 'You owe', value: iOwe, color: 'text-neg' },
          ].map((cell, i) => (
            <View
              key={cell.label}
              className={`flex-1 items-center py-[16px] ${i === 0 ? 'border-r border-border' : ''}`}
            >
              <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.6px] mb-[4px]">
                {cell.label}
              </Text>
              <Text className={`text-[18px] font-geist-mono-bold tracking-[-0.8px] ${cell.color}`}>
                <Money value={cell.value} symbol={symbol} short />
              </Text>
            </View>
          ))}
        </View>

        {(owedToMe > 0 || iOwe > 0) && (
          <View className="px-4 py-[10px] border-t border-border bg-surface2">
            <Text className="text-[12px] font-geist text-text2 text-center">
              {net === 0 ? (
                'Square, all told'
              ) : (
                <>
                  {net > 0 ? 'Net ' : 'Net owed '}
                  <Text className={net > 0 ? 'text-pos' : 'text-neg'}>
                    <Money value={Math.abs(net)} symbol={symbol} short />
                  </Text>
                  {net > 0 ? ' in your favour' : ' against you'}
                </>
              )}
            </Text>
          </View>
        )}
      </Card>
    </Animated.View>
  );
}
