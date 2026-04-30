import { router } from 'expo-router';
import { XIcon as X } from 'lucide-nativewind';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button, ModalHeader, StyledSafeAreaView } from '@/components';
import { haptics } from '@/lib';
import {
  AmountDisplay,
  CategoryGrid,
  ExpenseFieldsCard,
  Numpad,
} from '@/features/expense/components';
import { useAddExpense } from '@/features/expense/hooks';
import { useGetCategories } from '@/features/categories/hooks';

export default function AddExpense() {
  const {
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
    saving,
    handleSave,
  } = useAddExpense();

  const { categories } = useGetCategories();

  return (
    <StyledSafeAreaView noTopEdgeAndroid>
      <ModalHeader dismissVariant="close" title="New Expense" />

      <View className="px-5 pb-safe-offset-3 flex-1">
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          <AmountDisplay expression={expression} displayAmount={displayAmount} />

          <CategoryGrid
            categories={categories}
            selectedId={selectedCat}
            onSelect={handleCategorySelect}
          />

          <Numpad expression={expression} onExpressionChange={setExpression} onValue={setAmount} />

          <ExpenseFieldsCard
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
        <Button label="Add Expense" onPress={handleSave} size="large" loading={saving} />
      </View>
    </StyledSafeAreaView>
  );
}
