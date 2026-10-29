import { router } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { Button, ModalHeader, MonthSelector } from '@/components/ui';
import { StyledSafeAreaView } from '@/components';
import {
  AlertThresholdPicker,
  AmountPresets,
  BudgetAmountHero,
  BudgetSwitchRow,
  CategoryRadioPicker,
} from '@/features/budget/components';
import { budgetPresets } from '@/features/budget/constants';
import { useCreateBudget } from '@/features/budget/hooks';
import { useTheme } from '@/lib';
import { useAppStore } from '@/stores';

export default function AddBudget() {
  const { tk } = useTheme();
  const {
    availableCategories,
    selectedCatId,
    setSelectedCatId,
    amount,
    setAmount,
    alertThreshold,
    setAlertThreshold,
    rollOver,
    setRollOver,
    repeatMonthly,
    setRepeatMonthly,
    saving,
    loading,
    currentMonth,
    setCurrentMonth,
    handleSave,
  } = useCreateBudget();

  const [year, month] = currentMonth.split('-');
  const monthLabel = new Date(Number(year), Number(month) - 1).toLocaleString('en', {
    month: 'long',
    year: 'numeric',
  });
  const numericAmount = parseFloat(amount) || 0;
  const currency = useAppStore((s) => s.user?.currency);

  if (loading) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator color={tk.accent} />
      </View>
    );
  }

  if (availableCategories.length === 0) {
    return (
      <StyledSafeAreaView noTopEdgeAndroid>
        <ModalHeader dismissVariant="close" title="New budget" />
        <View className="flex-1 items-center justify-center px-5 gap-3">
          <Text className="text-[16px] font-geist-semibold text-text text-center">
            All categories budgeted
          </Text>
          <Text className="text-[14px] font-geist text-text3 text-center">
            Every expense category already has a budget for {monthLabel}.
          </Text>
          <MonthSelector value={currentMonth} onChange={setCurrentMonth} />
          <Pressable
            onPress={() => router.back()}
            className="mt-2 px-5 py-3 bg-surface2 rounded-2xl"
          >
            <Text className="text-[14px] font-geist-semibold text-text2">Go back</Text>
          </Pressable>
        </View>
      </StyledSafeAreaView>
    );
  }

  return (
    <StyledSafeAreaView>
      <ModalHeader dismissVariant="close" title="New budget" />

      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 16 }}
        bottomOffset={80}
      >
        <View className="px-5">
          <MonthSelector value={currentMonth} onChange={setCurrentMonth} />
        </View>
        <BudgetAmountHero
          amount={numericAmount}
          monthLabel={monthLabel}
          input={{ value: amount, onChangeText: setAmount }}
        />

        <View className="px-5 gap-5">
          <AmountPresets
            presets={budgetPresets(currency)}
            current={numericAmount}
            onSelect={(v) => setAmount(String(v))}
          />

          <CategoryRadioPicker
            categories={availableCategories}
            selectedId={selectedCatId}
            onSelect={setSelectedCatId}
          />

          <AlertThresholdPicker value={alertThreshold} onChange={setAlertThreshold} />

          <BudgetSwitchRow
            title="Repeat every month"
            subtitle="Recreate this budget automatically on the 1st"
            value={repeatMonthly}
            onChange={setRepeatMonthly}
          />

          <BudgetSwitchRow
            title="Roll over unused"
            subtitle="Carry what you don't spend into next month"
            value={rollOver}
            onChange={setRollOver}
          />
        </View>
      </KeyboardAwareScrollView>

      <View className="px-5 pb-safe-offset-3">
        <Button label="Create budget" onPress={handleSave} size="large" loading={saving} />
      </View>
    </StyledSafeAreaView>
  );
}
