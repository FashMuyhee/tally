import { Trash2Icon as Trash2 } from 'lucide-nativewind';
import React from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Button, ModalHeader } from '@/components/ui';
import { StyledSafeAreaView } from '@/components';
import {
  AlertThresholdPicker,
  AmountPresets,
  BudgetAmountHero,
  RollOverRow,
} from '@/features/budget/components';
import { useEditBudget } from '@/features/budget/hooks';
import { useTheme } from '@/lib';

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

  const [year, month] = (budget.month ?? '').split('-');
  const monthLabel =
    year && month
      ? new Date(Number(year), Number(month) - 1).toLocaleString('en', {
          month: 'long',
          year: 'numeric',
        })
      : '';

  return (
    <StyledSafeAreaView >
      <ModalHeader
        dismissVariant="close"
        title="Edit budget"
        right={{
          icon: Trash2,
          onPress: handleDelete,
          loading: deleting,
          destructive: true,
        }}
      />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
      >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <BudgetAmountHero
          amount={amount}
          monthLabel={monthLabel}
          categoryIcon={budget.categoryIcon ?? undefined}
          categoryColor={budget.categoryColor ?? undefined}
          categorySoftColor={budget.categorySoftColor ?? undefined}
          showDailyAvg
        />

        <View className="px-5 gap-5">
          <AmountPresets presets={presets} current={amount} onSelect={setAmount} />
          <AlertThresholdPicker value={alertThreshold} onChange={setAlertThreshold} />
          <RollOverRow value={rollOver} onChange={setRollOver} />
        </View>
      </ScrollView>

      <View className="px-5 pb-safe-offset-3">
        <Button label="Save changes" onPress={handleSave} size="large" loading={saving} />
      </View>
      </KeyboardAvoidingView>
    </StyledSafeAreaView>
  );
}
