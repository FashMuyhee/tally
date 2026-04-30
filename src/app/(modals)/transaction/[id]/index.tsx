import { router, useLocalSearchParams } from 'expo-router';
import {
  PencilIcon as Pencil,
  Trash2Icon as Trash2,
} from 'lucide-nativewind';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { toast } from 'react-native-pretty-toast';
import { Screen } from '@/components/layout';
import { ConfirmSheet, ModalHeader } from '@/components/ui';
import { deleteTransaction } from '@/db/queries';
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
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (loading || !tx) return <View className="flex-1" />;

  async function doDelete() {
    haptics.error();
    await deleteTransaction(tx!.id);
    bumpMutation();
    toast.success('Transaction deleted');
    router.back();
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
      <ModalHeader dismissVariant="close" title="" right={{ icon: Pencil, onPress: handleEdit }} />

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

        <View className="flex-row gap-[10px] justify-center">
          <Pressable
            onPress={() => {
              haptics.tap();
              setConfirmOpen(true);
            }}
            className="w-[50%] h-12 rounded-2xl bg-neg-soft items-center justify-center flex-row gap-1.5 active:opacity-70"
          >
            <Trash2 size={15} className="text-neg" strokeWidth={2} />
            <Text className="text-[14px] font-geist-semibold text-neg">Delete</Text>
          </Pressable>
        </View>
      </View>

      <ConfirmSheet
        visible={confirmOpen}
        title="Delete transaction"
        message="This will permanently remove the transaction. This cannot be undone."
        confirmLabel="Delete"
        danger
        onConfirm={doDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </Screen>
  );
}
