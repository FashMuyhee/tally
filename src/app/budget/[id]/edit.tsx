import { Trash2Icon as Trash2 } from 'lucide-nativewind';
import React, { useState } from 'react';
import { View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { Button, ConfirmSheet, ModalHeader } from '@/components/ui';
import { StyledSafeAreaView } from '@/components';
import {
  AlertThresholdPicker,
  AmountPresets,
  BudgetAmountHero,
  BudgetSwitchRow,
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
    numericAmount,
    alertThreshold,
    setAlertThreshold,
    rollOver,
    setRollOver,
    repeatMonthly,
    setRepeatMonthly,
    presets,
    handleSave,
    handleDelete,
  } = useEditBudget();
  const [confirmOpen, setConfirmOpen] = useState(false);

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
          onPress: () => setConfirmOpen(true),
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
          amount={numericAmount}
          monthLabel={monthLabel}
          input={{ value: amount, onChangeText: setAmount }}
          categoryIcon={budget.categoryIcon ?? undefined}
          categoryColor={budget.categoryColor ?? undefined}
          categorySoftColor={budget.categorySoftColor ?? undefined}
          showDailyAvg
        />

        <View className="px-5 gap-5">
          <AmountPresets
            presets={presets}
            current={numericAmount}
            onSelect={(v) => setAmount(String(v))}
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
        <Button label="Save changes" onPress={handleSave} size="large" loading={saving} />
      </View>

      <ConfirmSheet
        visible={confirmOpen}
        title="Delete budget"
        message="Spending will no longer be tracked against this category for the month. This cannot be undone."
        confirmLabel="Delete"
        danger
        onConfirm={() => {
          setConfirmOpen(false);
          handleDelete();
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </StyledSafeAreaView>
  );
}
