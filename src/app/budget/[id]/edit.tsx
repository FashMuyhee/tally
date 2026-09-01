import { Trash2Icon as Trash2 } from 'lucide-nativewind';
import React from 'react';
import { View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { Button, ModalHeader } from '@/components/ui';
import { StyledSafeAreaView } from '@/components';
import {
  AlertThresholdPicker,
  AmountPresets,
  BudgetAmountHero,
  RollOverRow,
  BudgetDetailSkeleton,
} from '@/features/budget/components';
import { useEditBudget } from '@/features/budget/hooks';

export default function EditBudget() {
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
      <StyledSafeAreaView>
        <ModalHeader dismissVariant="close" title="Edit budget" />
        <BudgetDetailSkeleton />
      </StyledSafeAreaView>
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
    <StyledSafeAreaView>
      <ModalHeader
        dismissVariant="close"
        title="Edit budget"
        right={{
          icon: Trash2,
          accessibilityLabel: 'Delete budget',
          onPress: handleDelete,
          loading: deleting,
          destructive: true,
        }}
      />

      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 16 }}
        bottomOffset={80}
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
      </KeyboardAwareScrollView>

      <View className="px-5 pb-safe-offset-3">
        <Button label="Save changes" onPress={handleSave} size="large" loading={saving} />
      </View>
    </StyledSafeAreaView>
  );
}
