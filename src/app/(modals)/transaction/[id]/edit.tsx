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
import { useEditTransaction } from '@/features/transaction/hooks';
import { useGetCategories } from '@/features/categories/hooks';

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

  return (
    <StyledSafeAreaView noTopEdgeAndroid>
      <ModalHeader dismissVariant="close" title="Edit transaction" />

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

          <Numpad
            expression={expression || tx.amount.toString()}
            onExpressionChange={setExpression}
            onValue={setAmount}
          />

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
        <Button label="Save changes" onPress={handleSave} size="large" loading={saving} />
      </View>
    </StyledSafeAreaView>
  );
}
