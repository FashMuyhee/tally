import { router } from 'expo-router';
import { Trash2Icon as Trash2, XIcon as X } from 'lucide-nativewind';
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { AppSwitch, CatChip } from '@/components/ui';
import { Button, StyledSafeAreaView } from '@/components';
import { useEditBudget } from '@/features/budget/hooks';
import { formatAmountShort, haptics, useTheme } from '@/lib';

const ALERT_PRESETS = [0.5, 0.7, 0.8, 0.9];

export default function EditBudget() {
  const { tk } = useTheme();
  const {
    budget,
    loading,
    saving,
    deleting,
    amount,
    setAmount,
    alertThreshold,
    setAlertThreshold,
    rollOver,
    setRollOver,
    presets,
    handleSave,
    handleDelete,
  } = useEditBudget();

  if (loading || !budget) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator color={tk.accent} />
      </View>
    );
  }

  const sliderPct = Math.min(amount / 150_000, 1);
  const dailyAvg = amount / 30;

  return (
    <StyledSafeAreaView noTopEdgeAndroid>
      {/* Header */}
      <View className="flex-row items-center px-5 py-[14px]">
        <Pressable
          onPress={() => { haptics.tap(); router.back(); }}
          className="w-9 h-9 rounded-full bg-surface3 items-center justify-center"
        >
          <X size={16} className="text-text2" strokeWidth={2} />
        </Pressable>
        <Text className="flex-1 text-center text-[16px] font-geist-semibold text-text">
          Edit budget
        </Text>
        <Pressable
          onPress={handleDelete}
          disabled={deleting}
          className="w-9 h-9 rounded-full bg-neg-soft items-center justify-center"
        >
          {deleting
            ? <ActivityIndicator size="small" color={tk.neg} />
            : <Trash2 size={15} className="text-neg" strokeWidth={2} />
          }
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Category hero */}
        <View className="items-center py-5 gap-2">
          <CatChip
            icon={budget.categoryIcon ?? 'MoreHorizontal'}
            color={budget.categoryColor ?? '#999'}
            softColor={budget.categorySoftColor ?? 'rgba(128,128,128,0.1)'}
            size={56}
            radius={16}
          />
          <Text className="text-[16px] font-geist-semibold text-text">{budget.categoryName}</Text>
        </View>

        <View className="px-5">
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
              <View className="h-[6px] bg-text rounded-[3px]" style={{ width: `${sliderPct * 100}%` }} />
              <View
                className="absolute w-5 h-5 rounded-full bg-surface border-2 border-text ml-[-10px]"
                style={{ left: `${sliderPct * 100}%`, top: -7 }}
              />
            </View>
            <View className="flex-row justify-between">
              <Text className="text-[11px] font-geist-mono text-text3">₦0</Text>
              <Text className="text-[11px] font-geist-mono text-text3">₦150k</Text>
            </View>
          </View>

          {/* Amount presets */}
          <View className="flex-row flex-wrap gap-2 mb-6">
            {presets.map((p) => {
              const active = amount === p;
              return (
                <Pressable
                  key={p}
                  onPress={() => { haptics.select(); setAmount(p); }}
                  className={`px-[14px] py-2 rounded-full border ${active ? 'bg-text border-text' : 'bg-surface2 border-border'}`}
                >
                  <Text className={`text-[13px] font-geist-mono-semibold ${active ? 'text-bg' : 'text-text2'}`}>
                    {formatAmountShort(p)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Alert threshold */}
          <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-3">
            Alert me at
          </Text>
          <View className="flex-row gap-2 mb-5">
            {ALERT_PRESETS.map((p) => (
              <Pressable
                key={p}
                onPress={() => { haptics.select(); setAlertThreshold(p); }}
                className={`flex-1 py-2 rounded-[12px] items-center border ${alertThreshold === p ? 'bg-text border-text' : 'bg-surface border-border'}`}
              >
                <Text className={`text-[13px] font-geist-semibold ${alertThreshold === p ? 'text-bg' : 'text-text2'}`}>
                  {Math.round(p * 100)}%
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Roll over */}
          <View className="bg-surface rounded-[18px] border border-border">
            <View className="flex-row items-center p-[14px]">
              <View className="flex-1">
                <Text className="text-[14px] font-geist-medium text-text">Roll over unused</Text>
                <Text className="text-[12px] font-geist text-text3 mt-[2px]">Carry unspent amount to next month</Text>
              </View>
              <AppSwitch value={rollOver} onValueChange={setRollOver} />
            </View>
          </View>
        </View>
      </ScrollView>

      <View className="px-5 pb-safe-offset-3">
        <Button label="Save changes" onPress={handleSave} size="large" loading={saving} />
      </View>
    </StyledSafeAreaView>
  );
}
