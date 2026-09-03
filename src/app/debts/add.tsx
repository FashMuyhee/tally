import React from 'react';
import { Keyboard, Pressable, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { Button, ModalHeader, StyledSafeAreaView } from '@/components';
import { AppSwitch } from '@/components/ui';
import { TransactionDateTimePicker } from '@/features/transaction/components';
import { useCreateDebt } from '@/features/debts/hooks';
import { currencySpacer, DEBT_DIRECTION_LABELS, DebtDirection, haptics, useTheme } from '@/lib';
import { useAppStore } from '@/stores';

const DIRECTIONS = [DebtDirection.OwedToMe, DebtDirection.IOwe];

export default function AddDebt() {
  const {
    direction,
    setDirection,
    personName,
    setPersonName,
    amount,
    setAmount,
    note,
    setNote,
    hasDueDate,
    setHasDueDate,
    dueDate,
    setDueDate,
    saving,
    handleSave,
  } = useCreateDebt();

  const { tk } = useTheme();
  const symbol = useAppStore((s) => s.user?.currencySymbol) ?? '₦';

  return (
    <StyledSafeAreaView>
      <ModalHeader dismissVariant="close" title="New Debt" />

      <View className="flex-row bg-surface2 rounded-[14px] mx-5 p-1">
        {DIRECTIONS.map((d) => (
          <Pressable
            key={d}
            accessibilityRole="button"
            onPress={() => {
              haptics.select();
              setDirection(d);
            }}
            className={`flex-1 py-[10px] rounded-[11px] items-center ${
              direction === d ? 'bg-surface' : ''
            }`}
          >
            <Text
              className={`text-[14px] font-geist-semibold ${
                direction === d ? 'text-text' : 'text-text3'
              }`}
            >
              {DEBT_DIRECTION_LABELS[d]}
            </Text>
          </Pressable>
        ))}
      </View>

      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: 16 }}
        bottomOffset={80}
      >
        <View className="items-center py-7">
          <View className="flex-row items-end">
            <Text className="text-[24px] font-geist-mono text-text2 leading-[56px] mb-1">
              {symbol}
              {currencySpacer(symbol)}
            </Text>
            <TextInput
              value={amount}
              onChangeText={setAmount}
              placeholder="0"
              placeholderTextColor={tk.text3}
              keyboardType="numeric"
              returnKeyType="done"
              onSubmitEditing={() => Keyboard.dismiss()}
              accessibilityLabel="Debt amount"
              className="text-[48px] text-text font-geist-mono-bold tracking-[-2.5px] leading-[56px] p-0 min-w-[60px]"
              cursorColor={tk.accent}
            />
          </View>
        </View>

        <View className="bg-surface rounded-[18px] border border-border">
          <View className="p-[14px] border-b border-border">
            <TextInput
              value={personName}
              onChangeText={setPersonName}
              placeholder={
                direction === DebtDirection.OwedToMe ? 'Who owes you?' : 'Who do you owe?'
              }
              placeholderTextColor={tk.text3}
              returnKeyType="done"
              className="text-[15px] font-geist text-text p-0"
              cursorColor={tk.accent}
              selectionColor={tk.accent + '15'}
            />
          </View>

          <View className="p-[14px] border-b border-border">
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="What was it for? (optional)"
              placeholderTextColor={tk.text3}
              returnKeyType="done"
              className="text-[15px] font-geist text-text p-0"
              cursorColor={tk.accent}
              selectionColor={tk.accent + '15'}
            />
          </View>

          <View className="flex-row items-center p-[14px] gap-[10px]">
            <View className="flex-1">
              <Text className="text-[15px] font-geist text-text">Due date</Text>
              <Text className="text-[12px] font-geist text-text3 mt-[1px]">
                {hasDueDate ? 'Overdue ones rise to the top' : 'No date agreed'}
              </Text>
            </View>
            <AppSwitch value={hasDueDate} onValueChange={setHasDueDate} />
          </View>

          {hasDueDate && (
            <TransactionDateTimePicker
              date={dueDate}
              onDateChange={setDueDate}
              hideTime
              allowFuture
            />
          )}
        </View>
      </KeyboardAwareScrollView>

      <KeyboardStickyView offset={{ closed: 0, opened: 12 }}>
        <View className="px-5 pb-safe-offset-3 bg-bg">
          <Button label="Save" onPress={handleSave} size="large" loading={saving} />
        </View>
      </KeyboardStickyView>
    </StyledSafeAreaView>
  );
}
