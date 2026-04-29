import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeftIcon as ArrowLeft,
  CopyIcon as Copy,
  PencilIcon as Pencil,
  Trash2Icon as Trash2,
} from 'lucide-nativewind';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { Text } from 'react-native';
import { toast } from 'react-native-pretty-toast';
import { Screen } from '@/components/layout';
import { deleteTransaction, getTransaction, TransactionWithCategory } from '@/db/queries';
import { haptics } from '@/lib';
import { useAppStore } from '@/stores';
import {
  ReceiptCard,
  TransactionHero,
  TransactionMetaCard,
} from '@/features/transaction/components';
import { useGetTransactionById } from '@/features/transaction/hooks';

export default function TransactionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bumpMutation = useAppStore((s) => s.bumpMutation);
  const { transaction: tx, loading } = useGetTransactionById({ id });

  if (loading || !tx) return <View className="flex-1" />;

  function handleDelete() {
    Alert.alert('Delete transaction', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          haptics.error();
          await deleteTransaction(tx!.id);
          bumpMutation();
          toast.success('Transaction deleted');
          router.back();
        },
      },
    ]);
  }

  function handleEdit() {
    haptics.tap();
    router.push(`/(modals)/transaction/${id}/edit` as never);
  }

  const metaRows = [
    { label: 'Category', value: tx?.categoryName ?? 'Other' },
    { label: 'Payment', value: 'Cash' },
    { label: 'Note', value: tx?.note ?? '—' },
    { label: 'Repeat', value: tx?.isRecurring ? (tx?.recurringPeriod ?? 'Yes') : 'No' },
  ];

  return (
    <Screen scroll padBottom={40} noTopEdgeAndroid>
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <Pressable
          onPress={() => {
            haptics.tap();
            router.back();
          }}
          className="w-10 bg-surface2 rounded-[10px] h-10 items-center justify-center"
        >
          <ArrowLeft size={20} className="text-text" strokeWidth={2} />
        </Pressable>
        <View className="flex-1" />
        <Pressable
          onPress={handleEdit}
          className="w-9 h-9 rounded-[10px] bg-surface2 items-center justify-center"
        >
          <Pencil size={15} className="text-text2" strokeWidth={2} />
        </Pressable>
      </View>

      <View className="px-5">
        <TransactionHero
          icon={tx?.categoryIcon ?? 'MoreHorizontal'}
          color={tx?.categoryColor ?? '#999'}
          softColor={tx?.categorySoftColor ?? 'rgba(128,128,128,0.1)'}
          merchant={tx?.merchant ?? ''}
          amount={tx?.amount ?? 0}
          type={tx?.type ?? ''}
          date={tx?.date ?? ''}
          time={tx?.time ?? ''}
        />

        <TransactionMetaCard rows={metaRows} />

        <ReceiptCard />

        <View className="flex-row gap-[10px]">
          <Pressable
            onPress={() => haptics.tap()}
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
