import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ArrowLeft, Camera, Copy, Pencil, Trash2 } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Screen } from '@/components/layout';
import { CatChip } from '@/components/ui';
import { deleteTransaction, getTransaction, TransactionWithCategory } from '@/db/queries';
import { formatAmount, formatDate, formatTime, useTheme } from '@/lib';

const META_ROWS = [
  { key: 'category', label: 'Category' },
  { key: 'payment', label: 'Payment' },
  { key: 'note', label: 'Note' },
  { key: 'repeat', label: 'Repeat' },
];

export default function TransactionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [tx, setTx] = useState<TransactionWithCategory | null>(null);

  useEffect(() => {
    if (id) getTransaction(id).then(setTx);
  }, [id]);

  if (!tx) return <View className="flex-1" />;

  const isIncome = tx.type === 'income';
  const amountClass = isIncome ? 'text-pos' : 'text-text';
  const prefix = isIncome ? '+' : '-';

  function handleDelete() {
    Alert.alert('Delete transaction', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await deleteTransaction(tx!.id);
          router.back();
        },
      },
    ]);
  }

  return (
    <Screen scroll padBottom={40}>
      {/* Header */}
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 items-center justify-center"
        >
          <ArrowLeft size={20} className="text-text" strokeWidth={2} />
        </Pressable>
        <View className="flex-1" />
        <Pressable
          className="w-9 h-9 rounded-[10px] bg-surface2 items-center justify-center"
        >
          <Pencil size={15} className="text-text2" strokeWidth={2} />
        </Pressable>
      </View>

      <View className="px-5">
        {/* Hero */}
        <View className="items-center py-6 gap-[10px]">
          <CatChip
            icon={tx.categoryIcon ?? 'MoreHorizontal'}
            color={tx.categoryColor ?? '#999'}
            softColor={tx.categorySoftColor ?? 'rgba(128,128,128,0.1)'}
            size={64}
            radius={20}
          />
          <Text className="text-[22px] font-geist-bold text-text -tracking-[0.5px]">
            {tx.merchant}
          </Text>
          <Text className={`text-[52px] font-geist-mono-bold -tracking-[2.4px] ${amountClass}`}>
            {prefix}{formatAmount(tx.amount)}
          </Text>
          <Text className="text-[14px] font-geist text-text3">
            {formatDate(tx.date ?? '')} {tx.time ? `at ${formatTime(tx.time)}` : ''}
          </Text>
        </View>

        {/* Meta card */}
        <View className="bg-surface rounded-[20px] border border-border mb-4 overflow-hidden">
          {[
            { label: 'Category', value: tx.categoryName ?? 'Other' },
            { label: 'Payment', value: 'Cash' },
            { label: 'Note', value: tx.note ?? '—' },
            { label: 'Repeat', value: tx.isRecurring ? (tx.recurringPeriod ?? 'Yes') : 'No' },
          ].map((row, i, arr) => (
            <View
              key={row.label}
              className={`flex-row justify-between items-center px-4 py-3.5 ${i < arr.length - 1 ? 'border-b border-border' : ''}`}
            >
              <Text className="text-[14px] font-geist text-text3">{row.label}</Text>
              <Text className="text-[14px] font-geist-semibold text-text">{row.value}</Text>
            </View>
          ))}
        </View>

        {/* Receipt card */}
        <View className="bg-surface rounded-[20px] border border-border p-4 mb-6">
          <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-3">
            Receipt
          </Text>
          <Pressable
            className="h-[100px] rounded-xl border-[1.5px] border-border2 border-dashed items-center justify-center gap-1.5"
          >
            <Camera size={20} className="text-text3" strokeWidth={2} />
            <Text className="text-[13px] font-geist-medium text-text3">+ Attach photo</Text>
          </Pressable>
        </View>

        {/* Action row */}
        <View className="flex-row gap-[10px]">
          <Pressable
            className="flex-1 h-12 rounded-2xl bg-surface border border-border items-center justify-center flex-row gap-1.5 active:bg-surface2"
          >
            <Copy size={15} className="text-text2" strokeWidth={2} />
            <Text className="text-[14px] font-geist-medium text-text2">Duplicate</Text>
          </Pressable>
          <Pressable
            onPress={handleDelete}
            className="flex-1 h-12 rounded-2xl bg-neg-soft items-center justify-center flex-row gap-1.5 active:opacity-70"
          >
            <Trash2 size={15} className="text-neg" strokeWidth={2} />
            <Text className="text-[14px] font-geist-semibold text-neg">Delete</Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}
