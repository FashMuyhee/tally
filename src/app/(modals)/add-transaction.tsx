import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Button, ModalHeader, StyledSafeAreaView } from '@/components';
import { TransactionType } from '@/lib';
import {
  AmountDisplay,
  CategoryGrid,
  Numpad,
  TransactionFieldsCard,
  TypeToggle,
} from '@/features/transaction/components';
import { useAddTransaction } from '@/features/transaction/hooks';
import { useGetCategories } from '@/features/categories/hooks';

/** Modal screen for adding an expense or income transaction. */
export default function AddTransaction() {
  const {
    scrollRef,
    transactionType,
    handleTypeChange,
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
    saving,
    handleSave,
  } = useAddTransaction();

  const { categories } = useGetCategories();

  // Filter categories by the active transaction type so the grid stays relevant.
  const filteredCategories = categories?.filter((c) => c.type === transactionType) ?? [];

  const isIncome = transactionType === TransactionType.Income;

  return (
    <StyledSafeAreaView >
      <ModalHeader dismissVariant="close" title={isIncome ? 'New Income' : 'New Expense'} />

      <TypeToggle value={transactionType} onChange={handleTypeChange} />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
      >
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          className="px-5"
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          <AmountDisplay
            expression={expression}
            displayAmount={displayAmount}
            transactionType={transactionType}
          />

          <CategoryGrid
            categories={filteredCategories}
            selectedId={selectedCat}
            onSelect={handleCategorySelect}
          />

          <Numpad expression={expression} onExpressionChange={setExpression} onValue={setAmount} />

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

        <View className="px-5 pb-safe-offset-3">
          <Button
            label={isIncome ? 'Add Income' : 'Add Expense'}
            onPress={handleSave}
            size="large"
            loading={saving}
          />
        </View>
      </KeyboardAvoidingView>
    </StyledSafeAreaView>
  );
}
