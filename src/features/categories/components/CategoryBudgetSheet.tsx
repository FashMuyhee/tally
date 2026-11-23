import { WalletIcon as Wallet } from 'lucide-nativewind';
import React from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { useBottomSheet, useCommittedText, useKeyboardLift } from '@/hooks';
import { currencySpacer, useTheme } from '@/lib';
import { useAppStore } from '@/stores';
import { AlertThresholdPicker, AmountPresets, BudgetSwitchRow } from '@/features/budget/components';
import { budgetPresets } from '@/features/budget/constants';

const ANIM_MS = 240;
/** Matches the sheet's `pb-10`. */
const SHEET_BOTTOM_PADDING = 40;
const SCREEN_HEIGHT = Dimensions.get('screen').height;

interface Props {
  visible: boolean;
  onClose: () => void;
  categoryName: string;
  monthLabel: string;
  /** Whether a budget document already exists for this month. */
  editing: boolean;
  currency?: string;
  amount: string;
  onAmountChange: (v: string) => void;
  alertThreshold: number;
  onAlertThresholdChange: (v: number) => void;
  rollOver: boolean;
  onRollOverChange: (v: boolean) => void;
  repeatMonthly: boolean;
  onRepeatMonthlyChange: (v: boolean) => void;
  saving: boolean;
  /** Resolves true when the write succeeded, which is when the sheet closes. */
  onSave: (amount: string) => Promise<boolean>;
}

/**
 * Sets or adjusts a category's budget without leaving the category screen.
 *
 * Deliberately offers no delete — removing a budget stays on the budget
 * screens, so this never becomes a second route into the edit screen's own
 * teardown path.
 */
export function CategoryBudgetSheet({
  visible,
  onClose,
  categoryName,
  monthLabel,
  editing,
  currency,
  amount,
  onAmountChange,
  alertThreshold,
  onAlertThresholdChange,
  rollOver,
  onRollOverChange,
  repeatMonthly,
  onRepeatMonthlyChange,
  saving,
  onSave,
}: Props) {
  const { mounted, dismiss, sheetStyle, backdropStyle } = useBottomSheet(
    visible,
    onClose,
    ANIM_MS,
    SCREEN_HEIGHT,
  );
  const keyboardLift = useKeyboardLift(SHEET_BOTTOM_PADDING);
  const amountField = useCommittedText(amount, onAmountChange);
  const { tk } = useTheme();
  const symbol = useAppStore((s) => s.user?.currencySymbol) ?? '₦';

  if (!mounted) return null;

  const presets = budgetPresets(currency);
  const numericAmount = parseFloat(amount) || 0;

  /** A failed write keeps the sheet open so the amount is not lost. */
  async function handleSavePress() {
    const committed = await amountField.commit();
    if (await onSave(committed)) dismiss(onClose);
  }

  return (
    <Modal transparent visible={visible} statusBarTranslucent animationType="none">
      <TouchableWithoutFeedback onPress={() => dismiss(onClose)}>
        <Animated.View
          className="absolute inset-0"
          style={[{ backgroundColor: 'rgba(0,0,0,0.45)' }, backdropStyle]}
        />
      </TouchableWithoutFeedback>
      <Animated.View className="absolute bottom-0 left-0 right-0" style={keyboardLift}>
        <Animated.View
          className="bg-surface rounded-t-[28px] pb-10 pt-3"
          style={[{ maxHeight: SCREEN_HEIGHT * 0.85 }, sheetStyle]}
        >
          {/* Surface behind the keyboard: the reported keyboard height can
              include a bar above the keys (iOS 26's floating Done), and the
              backdrop would otherwise show through between sheet and keys. */}
          <View
            pointerEvents="none"
            className="absolute left-0 right-0 top-full h-[600px] bg-surface"
          />
          <View className="items-center mb-5">
            <View className="w-9 h-1 rounded-full bg-surface3" />
          </View>

          <View className="flex-row items-center px-5 mb-4 gap-3">
            <View className="w-9 h-9 rounded-[12px] bg-accent-soft items-center justify-center">
              <Wallet size={16} className="text-accent" strokeWidth={2} />
            </View>
            <View className="flex-1">
              <Text className="text-[17px] font-geist-bold text-text">
                {editing ? 'Adjust budget' : 'Set a budget'}
              </Text>
              <Text className="text-[12px] font-geist text-text3" numberOfLines={1}>
                {categoryName} · {monthLabel}
              </Text>
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            bounces={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingHorizontal: 20, gap: 18, paddingBottom: 20 }}
          >
            <View className="items-center">
              <View className="flex-row items-end">
                <Text className="text-[24px] font-geist-mono text-text2 leading-[56px] mb-1">
                  {symbol}
                  {currencySpacer(symbol)}
                </Text>
                <TextInput
                  value={amount}
                  {...amountField.inputProps}
                  placeholder="0"
                  placeholderTextColor={tk.text3}
                  keyboardType="numeric"
                  returnKeyType="done"
                  onSubmitEditing={() => Keyboard.dismiss()}
                  accessibilityLabel="Budget amount"
                  className="text-[48px] text-text font-geist-mono-bold tracking-[-2.5px] leading-[56px] p-0 min-w-[60px]"
                  cursorColor={tk.accent}
                />
              </View>
            </View>

            <AmountPresets
              presets={presets}
              current={numericAmount}
              onSelect={(v) => amountField.set(String(v))}
            />

            <AlertThresholdPicker value={alertThreshold} onChange={onAlertThresholdChange} />

            <BudgetSwitchRow
              title="Roll over"
              subtitle="Carry any unspent amount into next month"
              value={rollOver}
              onChange={onRollOverChange}
            />

            <BudgetSwitchRow
              title="Repeat monthly"
              subtitle="Recreate this budget automatically each month"
              value={repeatMonthly}
              onChange={onRepeatMonthlyChange}
            />
          </ScrollView>

          <View className="px-5 pt-2">
            <Pressable
              accessibilityRole="button"
              onPress={handleSavePress}
              disabled={saving}
              className="h-14 rounded-[28px] bg-text items-center justify-center"
              style={({ pressed }) => ({ opacity: pressed || saving ? 0.8 : 1 })}
            >
              {saving ? (
                <ActivityIndicator color={tk.bg} />
              ) : (
                <Text className="text-[15px] font-geist-semibold text-bg">
                  {editing ? 'Save changes' : 'Set budget'}
                </Text>
              )}
            </Pressable>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
