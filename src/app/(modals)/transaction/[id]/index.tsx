import { format, parseISO } from 'date-fns';
import { router, useLocalSearchParams } from 'expo-router';
import { PencilIcon as Pencil, Trash2Icon as Trash2 } from 'lucide-nativewind';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { toast } from 'sonner-native';
import { Screen } from '@/components/layout';
import { ConfirmSheet, ModalHeader } from '@/components/ui';
import { deleteTransaction } from '@/db/queries';
import {
  transactionBudgetMonth,
  deleteReceiptFiles,
  haptics,
  isRecurringPeriod,
  RECURRING_PERIOD_LABELS,
  pushOnce,
} from '@/lib';
import { useAppStore } from '@/stores';
import {
  ItemBreakdown,
  ReceiptGallery,
  TransactionHero,
  TransactionMetaCard,
  TransactionDetailSkeleton,
} from '@/features/transaction/components';
import { useGetTransactionById } from '@/features/transaction/hooks';

export default function TransactionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const authUser = useAppStore((s) => s.authUser);
  const { transaction: tx, loading } = useGetTransactionById({ id });
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (loading || !tx)
    return (
      <Screen scroll padBottom={40}>
        <ModalHeader dismissVariant="close" title="" />
        <TransactionDetailSkeleton />
      </Screen>
    );

  async function doDelete() {
    haptics.error();
    setConfirmOpen(false);
    const attached = tx!.receipts ?? [];
    await deleteTransaction(authUser!.uid, tx!.id);
    // Best effort, after the row is gone: an orphaned photo in Storage is
    // cheaper than a delete that appears to fail.
    if (attached.length > 0) void deleteReceiptFiles(attached);
    toast.success('Transaction removed successfully');
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/activity');
  }

  function handleEdit() {
    haptics.tap();
    pushOnce(`/(modals)/transaction/${id}/edit` as never);
  }

  const metaRows = [
    {
      label: 'Budget month',
      value: format(parseISO(`${transactionBudgetMonth(tx)}-01`), 'MMMM yyyy'),
      onPress: handleEdit,
    },
    {
      label: 'Category',
      value: tx?.categoryName ?? 'Other',
      onPress: tx.categoryId
        ? () => {
            haptics.tap();
            pushOnce(`/(modals)/categories/${tx.categoryId}` as never);
          }
        : undefined,
    },
    ...(tx.tags?.length ? [{ label: 'Tags', value: tx.tags.join(' · ') }] : []),
    ...(tx.note?.trim() ? [{ label: 'Note', value: tx.note }] : []),
    {
      label: 'Repeat',
      value: tx.isRecurring
        ? isRecurringPeriod(tx.recurringPeriod)
          ? RECURRING_PERIOD_LABELS[tx.recurringPeriod]
          : 'Yes'
        : tx.recurringSourceId
          ? 'Added automatically'
          : 'No',
    },
  ];

  return (
    <Screen scroll padBottom={40}>
      <ModalHeader
        dismissVariant="close"
        title=""
        right={{ icon: Pencil, onPress: handleEdit, accessibilityLabel: 'Edit transaction' }}
      />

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
          categoryId={tx.categoryId || ''}
        />

        <ItemBreakdown items={tx.items ?? []} />

        <TransactionMetaCard rows={metaRows} />

        <ReceiptGallery receipts={tx.receipts ?? []} />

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
