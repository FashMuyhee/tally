import { router, useLocalSearchParams } from 'expo-router';
import { XIcon as X } from 'lucide-nativewind';
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AppSwitch, CatChip } from '@/components/ui';
import { getBudget, BudgetWithCategory } from '@/db/queries';
import { formatAmountShort, useTheme } from '@/lib';
import { StyledSafeAreaView } from '@/components';

const PRESETS = [40000, 60000, 80000, 100000];

export default function EditBudget() {
  const { tk } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [budget, setBudget] = useState<BudgetWithCategory | null>(null);
  const [amount, setAmount] = useState(60000);
  const [rollOver, setRollOver] = useState(false);

  useEffect(() => {
    if (id) {
      getBudget(id).then((b) => {
        if (b) {
          setBudget(b);
          setAmount(b.amount);
          setRollOver(!!b.rollOver);
        }
      });
    }
  }, [id]);

  if (!budget) return null;

  const sliderPct = Math.min(amount / 125000, 1);
  const dailyAvg = amount / 30;

  return (
    <StyledSafeAreaView className="flex-1 bg-bg" noTopEdgeAndroid>
      {/* Header */}
      <View className="flex-row items-center px-5 py-[14px]">
        <Pressable
          onPress={() => router.back()}
          className="w-9 h-9 rounded-full bg-surface2 items-center justify-center"
        >
          <X size={16} className="text-text2" strokeWidth={2} />
        </Pressable>
        <Text className="flex-1 text-center text-[16px] font-geist-semibold text-text">
          Edit budget
        </Text>
        <Pressable onPress={() => router.back()}>
          <Text className="text-[15px] font-geist-semibold text-accent">Save</Text>
        </Pressable>
      </View>

      <View className="flex-1 px-5">
        {/* Category hero */}
        <View className="items-center py-5 gap-2">
          <CatChip
            icon={budget.categoryIcon ?? 'MoreHorizontal'}
            color={budget.categoryColor ?? '#999'}
            softColor={(budget.categoryColor ?? '#999') + '20'}
            size={56}
            radius={16}
          />
          <Text className="text-[16px] font-geist-semibold text-text">{budget.categoryName}</Text>
        </View>

        {/* Amount display */}
        <View className="items-center mb-6">
          <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-2">
            Monthly Budget
          </Text>
          <View className="flex-row items-end">
            <Text className="text-[28px] font-geist-mono text-text2 leading-[70px] mb-1">₦</Text>
            <Text className="text-[64px] font-geist-mono-bold text-text tracking-[-3px] leading-[72px]">
              {amount.toLocaleString('en-NG')}
            </Text>
          </View>
          <Text className="text-[13px] font-geist-mono text-text3 mt-1">
            ≈ {formatAmountShort(dailyAvg)} per day
          </Text>
        </View>

        {/* Slider */}
        <View className="mb-6">
          <View className="h-[6px] bg-surface3 rounded-[3px] mb-2 relative">
            <View
              className="h-[6px] bg-text rounded-[3px]"
              style={{ width: `${sliderPct * 100}%` }}
            />
            <View
              className="absolute w-5 h-5 rounded-full bg-surface border-2 border-text ml-[-10px] shadow-sm shadow-black/15"
              style={{
                left: `${sliderPct * 100}%`,
                top: -7,
              }}
            />
          </View>
          <View className="flex-row justify-between">
            <Text className="text-[11px] font-geist-mono text-text3">₦0</Text>
            <Text className="text-[11px] font-geist-mono text-text3">₦125k</Text>
          </View>
        </View>

        {/* Presets */}
        <View className="flex-row flex-wrap gap-2 mb-6">
          {PRESETS.map((p) => {
            const active = amount === p;
            return (
              <Pressable
                key={p}
                onPress={() => setAmount(p)}
                className={`px-[14px] py-2 rounded-full border ${active ? 'bg-text border-text' : 'bg-surface2 border-border'}`}
              >
                <Text
                  className={`text-[13px] font-geist-mono-semibold ${active ? 'text-bg' : 'text-text2'}`}
                >
                  {formatAmountShort(p)}
                </Text>
              </Pressable>
            );
          })}
          <Pressable className="px-[14px] py-2 rounded-full bg-surface2 border border-border">
            <Text className="text-[13px] font-geist-medium text-text3">Last month</Text>
          </Pressable>
        </View>

        {/* Options */}
        <View className="bg-surface rounded-[18px] border border-border overflow-hidden">
          <View className="flex-row items-center p-[14px] border-b border-border">
            <Text className="flex-1 text-[14px] font-geist text-text">Alert me at</Text>
            <Text className="text-[14px] font-geist-semibold text-text2">80%</Text>
          </View>
          <View className="flex-row items-center p-[14px]">
            <Text className="flex-1 text-[14px] font-geist text-text">Roll over unused</Text>
            <AppSwitch value={rollOver} onValueChange={setRollOver} />
          </View>
        </View>
      </View>
    </StyledSafeAreaView>
  );
}
