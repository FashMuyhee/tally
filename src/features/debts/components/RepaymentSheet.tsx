import { HandCoinsIcon as HandCoins } from 'lucide-nativewind';
import React from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Keyboard,
  Modal,
  Pressable,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { AppSwitch, Money } from '@/components/ui';
import { useBottomSheet, useCommittedText, useKeyboardLift } from '@/hooks';
import { currencySpacer, DebtDirection, useTheme } from '@/lib';
import { useAppStore } from '@/stores';

const ANIM_MS = 240;
/** Matches the sheet's `pb-10`. */
const SHEET_BOTTOM_PADDING = 40;
const SCREEN_HEIGHT = Dimensions.get('screen').height;

interface Props {
  visible: boolean;
  onClose: () => void;
  personName: string;
  direction: string;
  outstanding: number;
  amount: string;
  onAmountChange: (v: string) => void;
  alsoRecord: boolean;
  onAlsoRecordChange: (v: boolean) => void;
  saving: boolean;
  onSave: (amount: string) => Promise<boolean>;
}

/**
 * Records money changing hands against a debt.
 *
 * The "also record as a transaction" toggle is off by default. Lending someone
 * ₦20k is not spending it, and forcing every debt through the ledger would
 * distort the month for anyone who keeps the two apart — but plenty of people
 * do want it counted, so it is offered rather than decided.
 */
export function RepaymentSheet({
  visible,
  onClose,
  personName,
  direction,
  outstanding,
  amount,
  onAmountChange,
  alsoRecord,
  onAlsoRecordChange,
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

  const isOwedToMe = direction === DebtDirection.OwedToMe;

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
        <Animated.View className="bg-surface rounded-t-[28px] pb-10 pt-3" style={sheetStyle}>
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
              <HandCoins size={16} color={tk.accent} strokeWidth={2} />
            </View>
            <View className="flex-1">
              <Text className="text-[17px] font-geist-bold text-text">
                {isOwedToMe ? 'Record repayment' : 'Record payment'}
              </Text>
              <Text className="text-[12px] font-geist text-text3" numberOfLines={1}>
                {personName} · <Money value={outstanding} symbol={symbol} short /> outstanding
              </Text>
            </View>
          </View>

          <View className="px-5 gap-5">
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
                  accessibilityLabel="Repayment amount"
                  className="text-[48px] text-text font-geist-mono-bold tracking-[-2.5px] leading-[56px] p-0 min-w-[60px]"
                  cursorColor={tk.accent}
                />
              </View>
            </View>

            <View className="bg-surface2 rounded-[16px] border border-border">
              <View className="flex-row items-center p-[14px] gap-3">
                <View className="flex-1">
                  <Text className="text-[14px] font-geist-medium text-text">
                    Also record as {isOwedToMe ? 'income' : 'an expense'}
                  </Text>
                  <Text className="text-[12px] font-geist text-text3 mt-[2px]">
                    Off by default — a debt is a ledger, not spending
                  </Text>
                </View>
                <AppSwitch value={alsoRecord} onValueChange={onAlsoRecordChange} />
              </View>
            </View>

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
                <Text className="text-[15px] font-geist-semibold text-bg">Record it</Text>
              )}
            </Pressable>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
