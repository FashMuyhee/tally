import {
  PlusIcon as Plus,
  RepeatIcon,
  StickyNoteIcon as StickyNote,
  StoreIcon as Store,
} from 'lucide-nativewind';
import React, { useRef, useState } from 'react';
import { Keyboard, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { addMonths, format, parseISO } from 'date-fns';
import { AppSwitch, MonthSelector } from '@/components/ui';
import { TransactionDateTimePicker } from './TransactionDateTimePicker';
import { RecurringPeriodPicker } from './RecurringPeriodPicker';
import { TagField } from './TagField';
import { RecurringPeriod, useTheme } from '@/lib';

type Props = {
  merchant: string;
  onMerchantChange: (v: string) => void;
  /** Past merchants matching what has been typed. */
  merchantSuggestions: string[];
  merchantPlaceholder?: string;
  note: string;
  onNoteChange: (v: string) => void;
  tags: string[];
  onTagsChange: (tags: string[]) => void;
  suggestTags: (query: string) => string[];
  date: Date;
  budgetMonth: string | null;
  onBudgetMonthChange: (month: string | null) => void;
  onDateChange: (d: Date) => void;
  recurring: boolean;
  onRecurringChange: (v: boolean) => void;
  recurringPeriod: RecurringPeriod;
  onRecurringPeriodChange: (p: RecurringPeriod) => void;
};

/**
 * The secondary transaction fields: what it was for, tags, date, and repeat.
 *
 * The description used to be labelled "Merchant or title", which asked the user
 * to classify before typing — "Uber to the airport" is neither. It is one field
 * now, and the note that sat permanently open beneath it is folded away: it was
 * the only field that never appeared anywhere afterwards, so everything went
 * into the description instead. What people were really writing there was a
 * recurring qualifier, which is what tags are for.
 */
export function TransactionFieldsCard({
  merchant,
  onMerchantChange,
  merchantSuggestions,
  merchantPlaceholder = 'What was it for?',
  note,
  onNoteChange,
  tags,
  onTagsChange,
  suggestTags,
  date,
  onDateChange,
  budgetMonth,
  onBudgetMonthChange,
  recurring,
  onRecurringChange,
  recurringPeriod,
  onRecurringPeriodChange,
}: Props) {
  const { tk } = useTheme();
  const noteRef = useRef<TextInput>(null);
  // An existing note keeps the field open, so an older transaction never hides
  // text the user cannot see they still have.
  const [noteOpen, setNoteOpen] = useState(() => note.trim().length > 0);
  const [merchantFocused, setMerchantFocused] = useState(false);

  const showSuggestions = merchantFocused && merchantSuggestions.length > 0;

  return (
    <View className="bg-surface rounded-[18px] border border-border mb-5 mt-5">
      <View className="border-b border-border">
        <View className="flex-row items-center p-[14px] gap-[10px]">
          <Store size={16} className="text-text3" strokeWidth={2} />
          <TextInput
            value={merchant}
            onChangeText={onMerchantChange}
            onFocus={() => setMerchantFocused(true)}
            onBlur={() => setMerchantFocused(false)}
            placeholder={merchantPlaceholder}
            placeholderTextColor={tk.text3}
            returnKeyType="done"
            onSubmitEditing={() => Keyboard.dismiss()}
            className="flex-1 text-[15px] font-geist text-text p-0"
            cursorColor={tk.accent}
            selectionColor={tk.accent + '15'}
          />
        </View>

        {showSuggestions && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ gap: 6, paddingHorizontal: 14, paddingBottom: 12 }}
          >
            {merchantSuggestions.map((m) => (
              <Pressable
                key={m}
                accessibilityRole="button"
                onPress={() => {
                  onMerchantChange(m);
                  Keyboard.dismiss();
                }}
                className="px-[10px] py-[5px] rounded-full bg-surface2 border border-border active:opacity-70"
              >
                <Text className="text-[12px] font-geist text-text2">{m}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}
      </View>

      <TagField tags={tags} onChange={onTagsChange} suggest={suggestTags} />

      {noteOpen ? (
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
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setNoteOpen(true);
            requestAnimationFrame(() => noteRef.current?.focus());
          }}
          className="flex-row items-center p-[14px] border-b border-border gap-[10px] active:opacity-70"
        >
          <Plus size={16} className="text-text3" strokeWidth={2} />
          <Text className="text-[15px] font-geist text-text3">Add a note</Text>
        </Pressable>
      )}

      <TransactionDateTimePicker date={date} onDateChange={onDateChange} />
      <View className="px-[14px] pt-3 border-b border-border">
        <Text className="text-[13px] font-geist-semibold text-text">Budget month</Text>
        <Text className="text-[12px] font-geist text-text3 mt-1 mb-2">
          Choose which month this income or expense belongs to. The actual date stays the same.
        </Text>
        <View className="flex-row gap-2 mb-2">
          {[
            { label: 'Transaction month', value: null },
            {
              label: 'Next month',
              value: format(addMonths(parseISO(`${format(date, 'yyyy-MM')}-01`), 1), 'yyyy-MM'),
            },
          ].map((option) => (
            <Pressable
              key={option.label}
              accessibilityRole="button"
              accessibilityState={{ selected: budgetMonth === option.value }}
              onPress={() => onBudgetMonthChange(option.value)}
              className={`px-3 py-2 rounded-full ${budgetMonth === option.value ? 'bg-accentSoft' : 'bg-surface2'}`}
            >
              <Text className="text-[12px] font-geist-medium text-text2">{option.label}</Text>
            </Pressable>
          ))}
        </View>
        <MonthSelector
          value={budgetMonth ?? format(date, 'yyyy-MM')}
          onChange={onBudgetMonthChange}
        />
      </View>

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
        <>
          <RecurringPeriodPicker value={recurringPeriod} onChange={onRecurringPeriodChange} />
          {budgetMonth && budgetMonth !== format(date, 'yyyy-MM') && (
            <Text className="px-[14px] pb-3 text-[12px] font-geist text-text3">
              Repeats keep the same gap between the transaction month and budget month.
            </Text>
          )}
        </>
      )}
    </View>
  );
}
