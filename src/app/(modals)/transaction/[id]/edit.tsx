import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { Button, ModalHeader, StyledSafeAreaView } from '@/components';
import {
  AmountDisplay,
  BudgetMonthPicker,
  CategoryGrid,
  EntryModeToggle,
  ItemListEditor,
  Numpad,
  ReceiptPicker,
  TransactionFieldsCard,
} from '@/features/transaction/components';
import { useEditTransaction } from '@/features/transaction/hooks';
import { formatDisplayAmount, TransactionType, useTheme } from '@/lib';

export default function EditTransaction() {
  const {
    tx,
    typeCategories,
    loading,
    saving,
    scrollRef,
    entryMode,
    handleEntryModeChange,
    itemList,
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
    budgetMonth,
    setBudgetMonth,
    receipts,
    uploading,
    handleSave,
  } = useEditTransaction();

  const { tk } = useTheme();
  const [composing, setComposing] = React.useState(false);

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
  const isExpense = txType !== TransactionType.Income;
  const itemised = isExpense && entryMode === 'items';
  const itemCount = itemList.items.length;
  const displayType = isExpense ? TransactionType.Expense : TransactionType.Income;

  return (
    <StyledSafeAreaView>
      <ModalHeader dismissVariant="close" title="Edit transaction" />

      <KeyboardAwareScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: 16 }}
        bottomOffset={itemised ? 72 : 80}
      >
        {isExpense && <EntryModeToggle value={entryMode} onChange={handleEntryModeChange} />}

        {itemised ? (
          <AmountDisplay
            label="Total"
            expression=""
            caption={
              itemCount === 0
                ? 'Adds up as you go'
                : `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`
            }
            displayAmount={formatDisplayAmount(String(itemList.total))}
            transactionType={displayType}
          />
        ) : (
          <AmountDisplay
            expression={expression}
            displayAmount={displayAmount}
            transactionType={displayType}
          />
        )}

        <BudgetMonthPicker date={date} value={budgetMonth} onChange={setBudgetMonth} />

        <CategoryGrid
          categories={typeCategories}
          selectedId={selectedCat}
          onSelect={handleCategorySelect}
        />

        {itemised ? (
          <ItemListEditor list={itemList} onFocusChange={setComposing} />
        ) : (
          <Numpad expression={expression} onExpressionChange={setExpression} onValue={setAmount} />
        )}

        <TransactionFieldsCard
          merchant={merchant}
          onMerchantChange={setMerchant}
          merchantSuggestions={merchantSuggestions}
          merchantPlaceholder={itemised ? 'Where did you shop? (optional)' : undefined}
          note={note}
          onNoteChange={setNote}
          tags={tags}
          onTagsChange={setTags}
          suggestTags={suggestTags}
          date={date}
          onDateChange={setDate}
          budgetMonth={budgetMonth}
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

      <View className={composing && itemised ? 'hidden' : 'px-5 pb-safe-offset-3'}>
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
