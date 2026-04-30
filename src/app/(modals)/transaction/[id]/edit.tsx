import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Button, ModalHeader, StyledSafeAreaView } from '@/components';
import {
  AmountDisplay,
  CategoryGrid,
  Numpad,
  TransactionFieldsCard,
} from '@/features/transaction/components';
import { useEditTransaction } from '@/features/transaction/hooks';
import { useGetCategories } from '@/features/categories/hooks';
import { TransactionType } from '@/lib';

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

  if (loading || !tx) return <View className="flex-1 bg-bg" />;

  // Keep category grid scoped to the transaction's original type.
  const txType = tx.type as TransactionType;
  const relevantCats = categories?.filter((c) => c.type === txType) ?? categories ?? [];

  return (
    <StyledSafeAreaView>
      <ModalHeader dismissVariant="close" title="Edit transaction" />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
      >
        <View className="px-5 pb-safe-offset-3 flex-1">
          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 40 }}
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
          </ScrollView>
          <Button label="Save changes" onPress={handleSave} size="large" loading={saving} />
        </View>
      </KeyboardAvoidingView>
    </StyledSafeAreaView>
  );
}
