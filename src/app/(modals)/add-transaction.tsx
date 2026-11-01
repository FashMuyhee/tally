import React from 'react';
import { View } from 'react-native';
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { Button, ModalHeader, StyledSafeAreaView } from '@/components';
import { formatDisplayAmount, formatMoney, TransactionType } from '@/lib';
import { useAppStore } from '@/stores';
import {
  AmountDisplay,
  BudgetMonthPicker,
  CategoryGrid,
  EntryModeToggle,
  ItemListEditor,
  Numpad,
  ReceiptPicker,
  TransactionFieldsCard,
  TypeToggle,
} from '@/features/transaction/components';
import { useAddTransaction } from '@/features/transaction/hooks';
import { useLocalSearchParams } from 'expo-router';

/** Modal screen for adding an expense or income transaction. */
export default function AddTransaction() {
  const {
    scrollRef,
    transactionType,
    handleTypeChange,
    entryMode,
    handleEntryModeChange,
    itemList,
    typeCategories,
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
    saving,
    uploading,
    handleSave,
  } = useAddTransaction();

  const { category: catId, type: typeParam } = useLocalSearchParams<{
    category?: string;
    type?: string;
  }>();
  const symbol = useAppStore((s) => s.user?.currencySymbol) ?? '₦';

  const isIncome = transactionType === TransactionType.Income;
  const itemised = !isIncome && entryMode === 'items';
  const itemCount = itemList.items.length;
  const [composing, setComposing] = React.useState(false);
  // While an item is being typed the save button would sit on top of the price
  // row; it comes back the moment the keyboard is done with the list.
  const showSave = !(itemised && composing);

  const saveLabel = uploading
    ? 'Uploading photos…'
    : isIncome
      ? 'Add Income'
      : itemised && itemList.total > 0
        ? `Add Expense · ${formatMoney(itemList.total, symbol)}`
        : 'Add Expense';

  React.useEffect(() => {
    if (catId) {
      handleCategorySelect(catId);
    }
  }, [catId]);

  // Opened from somewhere that already knows which kind it is — the
  // dashboard's empty "Money in" page asks for income.
  React.useEffect(() => {
    if (typeParam === TransactionType.Income) handleTypeChange(TransactionType.Income);
  }, [typeParam]);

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
        bottomOffset={itemised ? 72 : 80}
      >
        {!isIncome && <EntryModeToggle value={entryMode} onChange={handleEntryModeChange} />}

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
            transactionType={transactionType}
          />
        ) : (
          <AmountDisplay
            expression={expression}
            displayAmount={displayAmount}
            transactionType={transactionType}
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

      {showSave && (
        <KeyboardStickyView offset={{ closed: 0, opened: 12 }}>
          <View className="px-5 pb-safe-offset-3 bg-bg">
            <Button label={saveLabel} onPress={handleSave} size="large" loading={saving} />
          </View>
        </KeyboardStickyView>
      )}
    </StyledSafeAreaView>
  );
}
