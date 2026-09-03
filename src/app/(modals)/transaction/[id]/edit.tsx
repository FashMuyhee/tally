import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { Button, ModalHeader, StyledSafeAreaView } from '@/components';
import {
  AmountDisplay,
  CategoryGrid,
  Numpad,
  ReceiptPicker,
  TransactionFieldsCard,
} from '@/features/transaction/components';
import { useEditTransaction } from '@/features/transaction/hooks';
import { TransactionType, useTheme } from '@/lib';

export default function EditTransaction() {
  const {
    tx,
    typeCategories,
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
    tags,
    setTags,
    merchantSuggestions,
    suggestTags,
    recurring,
    setRecurring,
    recurringPeriod,
    setRecurringPeriod,
    date,
    setDate,
    receipts,
    uploading,
    handleSave,
  } = useEditTransaction();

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
          categories={typeCategories}
          selectedId={selectedCat}
          onSelect={handleCategorySelect}
        />

        <Numpad expression={expression} onExpressionChange={setExpression} onValue={setAmount} />

        <TransactionFieldsCard
          merchant={merchant}
          onMerchantChange={setMerchant}
          merchantSuggestions={merchantSuggestions}
          note={note}
          onNoteChange={setNote}
          tags={tags}
          onTagsChange={setTags}
          suggestTags={suggestTags}
          date={date}
          onDateChange={setDate}
          recurring={recurring}
          onRecurringChange={setRecurring}
          recurringPeriod={recurringPeriod}
          onRecurringPeriodChange={setRecurringPeriod}
        />

        <ReceiptPicker
          items={receipts.items}
          remaining={receipts.remaining}
          busy={receipts.busy}
          onAddFromCamera={receipts.addFromCamera}
          onAddFromLibrary={receipts.addFromLibrary}
          onRemove={receipts.remove}
        />
      </KeyboardAwareScrollView>

      <View className="px-5 pb-safe-offset-3">
        <Button
          label={uploading ? 'Uploading photos…' : 'Save changes'}
          onPress={handleSave}
          size="large"
          loading={saving}
        />
      </View>
    </StyledSafeAreaView>
  );
}
