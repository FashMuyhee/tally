import React from 'react';
import { View } from 'react-native';
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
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
import { useLocalSearchParams } from 'expo-router';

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
  const { category: catId } = useLocalSearchParams<{ category?: string }>();

  const filteredCategories = categories?.filter((c) => c.type === transactionType) ?? [];
  const isIncome = transactionType === TransactionType.Income;

  React.useEffect(() => {
    if (catId) {
      handleCategorySelect(catId);
    }
  }, [catId]);

  return (
    <StyledSafeAreaView>
      <ModalHeader dismissVariant="close" title={isIncome ? 'New Income' : 'New Expense'} />

      <TypeToggle value={transactionType} onChange={handleTypeChange} />

      <KeyboardAwareScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: 16 }}
        bottomOffset={80}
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
      </KeyboardAwareScrollView>

      <KeyboardStickyView offset={{ closed: 0, opened: 12 }}>
        <View className="px-5 pb-safe-offset-3 bg-bg">
          <Button
            label={isIncome ? 'Add Income' : 'Add Expense'}
            onPress={handleSave}
            size="large"
            loading={saving}
          />
        </View>
      </KeyboardStickyView>
    </StyledSafeAreaView>
  );
}
