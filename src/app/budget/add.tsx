import { router } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Button, ModalHeader } from '@/components/ui';
import { StyledSafeAreaView } from '@/components';
import {
  AlertThresholdPicker,
  AmountPresets,
  CategoryRadioPicker,
  RollOverRow,
} from '@/features/budget/components';
import { useCreateBudget } from '@/features/budget/hooks';
import { useTheme } from '@/lib';

const AMOUNT_PRESETS = [20_000, 40_000, 60_000, 80_000, 100_000];

export default function AddBudget() {
  const { tk } = useTheme();
  const {
    availableCategories,
    selectedCatId,
    setSelectedCatId,
    amount,
    setAmount,
    alertThreshold,
    setAlertThreshold,
    rollOver,
    setRollOver,
    saving,
    loading,
    currentMonth,
    handleSave,
  } = useCreateBudget();

  const [year, month] = currentMonth.split('-');
  const monthLabel = new Date(Number(year), Number(month) - 1).toLocaleString('en', {
    month: 'long',
    year: 'numeric',
  });
  const numericAmount = parseFloat(amount) || 0;

  if (loading) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator color={tk.accent} />
      </View>
    );
  }

  if (availableCategories.length === 0) {
    return (
      <StyledSafeAreaView noTopEdgeAndroid>
        <ModalHeader dismissVariant="close" title="New budget" />
        <View className="flex-1 items-center justify-center px-5 gap-3">
          <Text className="text-[16px] font-geist-semibold text-text text-center">
            All categories budgeted
          </Text>
          <Text className="text-[14px] font-geist text-text3 text-center">
            Every expense category already has a budget for {monthLabel}.
          </Text>
          <Pressable
            onPress={() => router.back()}
            className="mt-2 px-5 py-3 bg-surface2 rounded-2xl"
          >
            <Text className="text-[14px] font-geist-semibold text-text2">Go back</Text>
          </Pressable>
        </View>
      </StyledSafeAreaView>
    );
  }

  return (
    <StyledSafeAreaView>
      <ModalHeader dismissVariant="close" title="New budget" />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          {/* Amount hero */}
          <View className="items-center py-5 gap-1">
            <Text className="text-[13px] font-geist text-text3 mt-2">{monthLabel}</Text>
            <View className="flex-row items-end mt-1">
              <Text className="text-[28px] font-geist-mono text-text2 leading-[68px] mb-1">₦</Text>
              <TextInput
                value={amount}
                onChangeText={setAmount}
                placeholder="0"
                placeholderTextColor={tk.text3}
                keyboardType="numeric"
                returnKeyType="done"
                onSubmitEditing={() => Keyboard.dismiss()}
                className="text-[60px] text-text font-geist-mono-bold tracking-[-3px] leading-[68px] p-0 min-w-[60px]"
                cursorColor={tk.accent}
              />
            </View>
          </View>

          <View className="px-5 gap-5">
            <AmountPresets
              presets={AMOUNT_PRESETS}
              current={numericAmount}
              onSelect={(v) => setAmount(String(v))}
            />

            <CategoryRadioPicker
              categories={availableCategories}
              selectedId={selectedCatId}
              onSelect={setSelectedCatId}
            />

            <AlertThresholdPicker value={alertThreshold} onChange={setAlertThreshold} />

            <RollOverRow value={rollOver} onChange={setRollOver} />
          </View>
        </ScrollView>

        <View className="px-5 pb-safe-offset-3">
          <Button label="Create budget" onPress={handleSave} size="large" loading={saving} />
        </View>
      </KeyboardAvoidingView>
    </StyledSafeAreaView>
  );
}
