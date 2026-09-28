import React from 'react';
import { Text, View } from 'react-native';
import { currencySpacer, TransactionType } from '@/lib';
import { useAppStore } from '@/stores';

type Props = {
  expression: string;
  displayAmount: string;
  /** Controls the amount colour — red for expense, green for income. */
  transactionType: TransactionType.Expense | TransactionType.Income;
  label?: string;
  /** Shown in place of the expression — "3 items" on an itemised expense. */
  caption?: string;
};

/**
 * Large amount display shown above the numpad.
 * Renders the live calculator expression (if any) and the formatted amount.
 * Colour reflects the transaction type for instant visual feedback.
 */
function AmountDisplayBase({
  expression,
  displayAmount,
  transactionType,
  label = 'Amount',
  caption,
}: Props) {
  const isIncome = transactionType === TransactionType.Income;
  const symbol = useAppStore((s) => s.user?.currencySymbol) ?? '₦';

  return (
    <View className="items-center py-5">
      <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-2">
        {label}
      </Text>
      {caption ? (
        <Text className="text-[14px] font-geist text-text3 mb-1">{caption}</Text>
      ) : (
        expression.length > 0 && (
          <Text className="text-[14px] font-geist-mono text-text3 mb-1">{expression}</Text>
        )
      )}
      <View className="flex-row items-end">
        <Text
          className={`text-[28px] font-geist-mono leading-[66px] mb-2 ${isIncome ? 'text-pos' : 'text-neg'}`}
        >
          {symbol}
          {currencySpacer(symbol)}
        </Text>
        <Text
          className={`text-[60px] font-geist-mono-bold tracking-[-3px] leading-[68px] ${isIncome ? 'text-pos' : 'text-neg'}`}
        >
          {displayAmount}
        </Text>
      </View>
    </View>
  );
}

/** Memoised — only the amount and type change while the form is edited. */
export const AmountDisplay = React.memo(AmountDisplayBase);
