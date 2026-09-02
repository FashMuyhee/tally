import { RepeatIcon, StoreIcon as Store, StickyNoteIcon as StickyNote } from 'lucide-nativewind';
import React, { useRef } from 'react';
import { Keyboard, Text, TextInput, View } from 'react-native';
import { AppSwitch } from '@/components/ui';
import { TransactionDateTimePicker } from './TransactionDateTimePicker';
import { RecurringPeriodPicker } from './RecurringPeriodPicker';
import { RecurringPeriod, useTheme } from '@/lib';

type Props = {
  merchant: string;
  onMerchantChange: (v: string) => void;
  note: string;
  onNoteChange: (v: string) => void;
  date: Date;
  onDateChange: (d: Date) => void;
  recurring: boolean;
  onRecurringChange: (v: boolean) => void;
  recurringPeriod: RecurringPeriod;
  onRecurringPeriodChange: (p: RecurringPeriod) => void;
};

/**
 * Card containing the secondary transaction fields:
 * merchant/title, note, date/time, and recurring toggle.
 */
export function TransactionFieldsCard({
  merchant,
  onMerchantChange,
  note,
  onNoteChange,
  date,
  onDateChange,
  recurring,
  onRecurringChange,
  recurringPeriod,
  onRecurringPeriodChange,
}: Props) {
  const { tk } = useTheme();
  const noteRef = useRef<TextInput>(null);

  return (
    <View className="bg-surface rounded-[18px] border border-border mb-5 mt-5">
      <View className="flex-row items-center p-[14px] border-b border-border gap-[10px]">
        <Store size={16} className="text-text3" strokeWidth={2} />
        <TextInput
          value={merchant}
          onChangeText={onMerchantChange}
          placeholder="Merchant or title…"
          placeholderTextColor={tk.text3}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => noteRef.current?.focus()}
          className="flex-1 text-[15px] font-geist text-text p-0"
          cursorColor={tk.accent}
          selectionColor={tk.accent + '15'}
        />
      </View>
      <View className="flex-row items-center p-[14px] border-b border-border gap-[10px]">
        <StickyNote size={16} className="text-text3" strokeWidth={2} />
        <TextInput
          ref={noteRef}
          value={note}
          onChangeText={onNoteChange}
          placeholder="Add a note…"
          placeholderTextColor={tk.text3}
          returnKeyType="done"
          onSubmitEditing={() => Keyboard.dismiss()}
          className="flex-1 text-[15px] font-geist text-text p-0"
          cursorColor={tk.accent}
          selectionColor={tk.accent + '15'}
        />
      </View>

      <TransactionDateTimePicker date={date} onDateChange={onDateChange} />

      <View className="flex-row items-center p-[14px] gap-[10px]">
        <RepeatIcon size={16} className="text-text3" strokeWidth={2} />
        <View className="flex-1">
          <Text className="text-[15px] font-geist text-text">Repeat this</Text>
          <Text className="text-[12px] font-geist text-text3 mt-[1px]">
            {recurring
              ? 'Tally will add it again automatically'
              : 'For rent, salary, subscriptions'}
          </Text>
        </View>
        <AppSwitch value={recurring} onValueChange={onRecurringChange} />
      </View>

      {recurring && (
        <RecurringPeriodPicker value={recurringPeriod} onChange={onRecurringPeriodChange} />
      )}
    </View>
  );
}
