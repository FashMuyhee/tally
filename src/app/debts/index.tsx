import { router } from 'expo-router';
import { HandCoinsIcon as HandCoins, PlusIcon as Plus } from 'lucide-nativewind';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Screen } from '@/components/layout';
import { Card, ModalHeader, SectionHeader } from '@/components/ui';
import { DebtRowItem, DebtSummaryCard } from '@/features/debts/components';
import { useDebtList } from '@/features/debts/hooks';
import { haptics, useTheme } from '@/lib';
import type { DebtRow } from '@/features/debts/hooks';

export default function Debts() {
  const { owed, owing, settled, totals, symbol, hasAny, loading } = useDebtList();
  const { tk } = useTheme();

  return (
    <Screen scroll={false} padBottom={0}>
      <ModalHeader
        right={{
          icon: Plus,
          accessibilityLabel: 'Add a debt',
          onPress: () => {
            haptics.tap();
            router.push('/debts/add' as never);
          },
        }}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View className="px-5 pt-1 pb-4">
          <Text className="text-[32px] font-geist-bold text-text tracking-[-1px]">Debts</Text>
          <Text className="text-[13px] font-geist text-text3 mt-[2px]">
            Money lent and borrowed
          </Text>
        </View>

        {loading ? null : !hasAny ? (
          <View className="px-4">
            <Card padding={28}>
              <View className="items-center gap-3">
                <View className="w-12 h-12 rounded-[16px] bg-accent-soft items-center justify-center">
                  <HandCoins size={22} color={tk.accent} strokeWidth={2} />
                </View>
                <Text className="text-[16px] font-geist-semibold text-text text-center">
                  Nothing outstanding
                </Text>
                <Text className="text-[13px] font-geist text-text3 text-center">
                  Keep track of what you&rsquo;ve lent out and what you still owe, without it
                  touching your spending.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    haptics.tap();
                    router.push('/debts/add' as never);
                  }}
                  className="h-11 px-5 mt-1 rounded-[14px] bg-text items-center justify-center active:opacity-80"
                >
                  <Text className="text-[14px] font-geist-semibold text-bg">Add the first one</Text>
                </Pressable>
              </View>
            </Card>
          </View>
        ) : (
          <View className="px-4 gap-5">
            <DebtSummaryCard totals={totals} symbol={symbol} />

            <DebtGroup title="Owed to you" rows={owed} symbol={symbol} />
            <DebtGroup title="You owe" rows={owing} symbol={symbol} />
            <DebtGroup title="Settled" rows={settled} symbol={symbol} />
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

function DebtGroup({ title, rows, symbol }: { title: string; rows: DebtRow[]; symbol: string }) {
  if (rows.length === 0) return null;

  return (
    <View>
      <SectionHeader title={title} />
      <Card padding={0}>
        {rows.map((debt, i) => (
          <DebtRowItem key={debt.id} debt={debt} symbol={symbol} showBorder={i < rows.length - 1} />
        ))}
      </Card>
    </View>
  );
}
