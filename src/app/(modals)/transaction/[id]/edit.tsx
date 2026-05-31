import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { Button, ModalHeader, StyledSafeAreaView } from '@/components';
import {
  AmountDisplay,
  CategoryGrid,
  Numpad,
  TransactionFieldsCard,
} from '@/features/transaction/components';
import { useEditTransaction } from '@/features/transaction/hooks';
import { useGetCategories } from '@/features/categories/hooks';
import { TransactionType, useTheme } from '@/lib';

export default function EditTransaction() {
  const {
    tx,
    loading,
    saving,
    scrollRef,
    expression,
    setExpression,
    setAmount,
    displayAmount,
    selectedCat,
    handleCategorySelect,
    merchant,
    setMerchant,
    note,
    setNote,
    recurring,
    setRecurring,
    date,
    setDate,
    handleSave,
  } = useEditTransaction();

  const { categories } = useGetCategories();
  const { tk } = useTheme();

  if (loading || !tx) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <View className="rounded-md bg-surface px-4 py-4 mb-4 items-center justify-center">
          <ActivityIndicator color={tk.accent} />
        </View>
      </View>
    );
  }

  const txType = tx.type as TransactionType;
  const relevantCats = categories?.filter((c) => c.type === txType) ?? categories ?? [];

  return (
    <StyledSafeAreaView>
      <ModalHeader dismissVariant="close" title="Edit transaction" />

      <KeyboardAwareScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: 16 }}
        bottomOffset={80}
      >
        <AmountDisplay
          expression={expression}
          displayAmount={displayAmount}
          transactionType={
            txType === TransactionType.Income ? TransactionType.Income : TransactionType.Expense
          }
        />

        <CategoryGrid
          categories={relevantCats}
          selectedId={selectedCat}
          onSelect={handleCategorySelect}
        />

        <Numpad
          expression={expression || tx.amount.toString()}
          onExpressionChange={setExpression}
          onValue={setAmount}
        />

        <TransactionFieldsCard
          merchant={merchant}
          onMerchantChange={setMerchant}
          note={note}
          onNoteChange={setNote}
          date={date}
          onDateChange={setDate}
          recurring={recurring}
          onRecurringChange={setRecurring}
        />
      </KeyboardAwareScrollView>

      <View className="px-5 pb-safe-offset-3">
        <Button label="Save changes" onPress={handleSave} size="large" loading={saving} />
      </View>
    </StyledSafeAreaView>
  );
}
