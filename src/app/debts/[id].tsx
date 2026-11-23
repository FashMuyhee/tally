import { useLocalSearchParams } from 'expo-router';
import { CheckIcon as Check, Trash2Icon as Trash2, UndoIcon as Undo } from 'lucide-nativewind';
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { Screen } from '@/components/layout';
import { Card, ConfirmSheet, ModalHeader, Money, Progress, SectionHeader } from '@/components/ui';
import { RepaymentSheet } from '@/features/debts/components';
import { useDebtDetail } from '@/features/debts/hooks';
import {
  DEBT_DIRECTION_LABELS,
  DebtDirection,
  debtSettledOn,
  formatDate,
  formatLongDate,
  haptics,
  useTheme,
} from '@/lib';
import type { DebtPayment } from '@/db/schema';
import { useAppStore } from '@/stores';

export default function DebtDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const d = useDebtDetail(id);
  const { tk } = useTheme();
  const symbol = useAppStore((s) => s.user?.currencySymbol) ?? '₦';

  if (d.loading || !d.debt) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator color={tk.accent} />
      </View>
    );
  }

  const { debt } = d;
  const isOwedToMe = debt.direction === DebtDirection.OwedToMe;
  const payments = [...(debt.payments ?? [])].sort((a, b) => b.date.localeCompare(a.date));
  const archived = [...(debt.archivedPayments ?? [])].sort((a, b) => b.date.localeCompare(a.date));
  const settledOn = debtSettledOn(debt);

  const timeline: { label: string; value: string }[] = [
    { label: isOwedToMe ? 'Lent on' : 'Borrowed on', value: formatLongDate(debt.createdAt) },
    { label: 'Due', value: debt.dueDate ? formatLongDate(debt.dueDate) : 'No date agreed' },
  ];
  if (debt.reopenedAt) timeline.push({ label: 'Reopened', value: formatLongDate(debt.reopenedAt) });
  if (settledOn) timeline.push({ label: 'Settled on', value: formatLongDate(settledOn) });

  return (
    <Screen scroll={false} padBottom={0}>
      <ModalHeader
        right={{
          icon: Trash2,
          accessibilityLabel: 'Delete debt',
          onPress: () => {
            haptics.tap();
            d.openConfirm();
          },
        }}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View className="items-center py-5 px-5 gap-[6px]">
          <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[1px]">
            {DEBT_DIRECTION_LABELS[debt.direction as DebtDirection]}
          </Text>
          <Text className="text-[22px] font-geist-bold text-text tracking-[-0.5px]">
            {debt.personName}
          </Text>
          <Text
            className={`text-[44px] font-geist-mono-bold tracking-[-2px] ${
              d.isSettled ? 'text-text3' : isOwedToMe ? 'text-pos' : 'text-neg'
            }`}
          >
            <Money value={d.isSettled ? debt.amount : d.outstanding} symbol={symbol} />
          </Text>
          <Text className="text-[13px] font-geist text-text3">
            {d.isSettled ? (
              settledOn ? (
                `Settled ${formatLongDate(settledOn)}`
              ) : (
                'Settled'
              )
            ) : d.paid > 0 ? (
              <>
                <Money value={d.paid} symbol={symbol} short /> of{' '}
                <Money value={debt.amount} symbol={symbol} short /> back
              </>
            ) : debt.dueDate ? (
              `Due ${formatDate(debt.dueDate)}`
            ) : (
              'No date agreed'
            )}
          </Text>
        </View>

        {d.paid > 0 && !d.isSettled && (
          <View className="px-5 mb-5">
            <Progress value={d.progress} color={tk.accent} height={6} radius={3} />
          </View>
        )}

        {!!debt.note && (
          <View className="px-5 mb-5">
            <Card padding={16}>
              <Text className="text-[14px] font-geist text-text2">{debt.note}</Text>
            </Card>
          </View>
        )}

        <View className="px-5 flex-row gap-[10px] mb-6">
          {!d.isSettled && (
            <Pressable
              accessibilityRole="button"
              onPress={d.openSheet}
              className="flex-1 h-12 rounded-2xl bg-text items-center justify-center active:opacity-80"
            >
              <Text className="text-[14px] font-geist-semibold text-bg">
                {isOwedToMe ? 'Record repayment' : 'Record payment'}
              </Text>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            onPress={d.toggleSettled}
            className={`${d.isSettled ? 'flex-1' : ''} h-12 px-4 rounded-2xl bg-surface2 border border-border items-center justify-center flex-row gap-1.5 active:opacity-70`}
          >
            {d.isSettled ? (
              <Undo size={15} className="text-text2" strokeWidth={2} />
            ) : (
              <Check size={15} className="text-text2" strokeWidth={2} />
            )}
            <Text className="text-[14px] font-geist-semibold text-text2">
              {d.isSettled ? 'Reopen' : 'Settle'}
            </Text>
          </Pressable>
        </View>

        <View className="px-4 mb-5">
          <SectionHeader title="Record" />
          <Card padding={0}>
            {timeline.map((row, i) => (
              <View
                key={row.label}
                className={`flex-row items-center justify-between px-4 py-3 ${
                  i < timeline.length - 1 ? 'border-b border-border' : ''
                }`}
              >
                <Text className="text-[14px] font-geist text-text2">{row.label}</Text>
                <Text className="text-[14px] font-geist-medium text-text">{row.value}</Text>
              </View>
            ))}
          </Card>
        </View>

        {payments.length > 0 && (
          <View className="px-4 mb-5">
            <SectionHeader
              title={`${payments.length} ${payments.length === 1 ? 'Payment' : 'Payments'}`}
            />
            <PaymentList payments={payments} symbol={symbol} />
          </View>
        )}

        {archived.length > 0 && (
          <View className="px-4">
            <SectionHeader title="Before it was reopened" />
            <PaymentList payments={archived} symbol={symbol} muted />
          </View>
        )}
      </ScrollView>

      <RepaymentSheet
        visible={d.sheetOpen}
        onClose={d.closeSheet}
        personName={debt.personName}
        direction={debt.direction}
        outstanding={d.outstanding}
        amount={d.amount}
        onAmountChange={d.setAmount}
        alsoRecord={d.alsoRecord}
        onAlsoRecordChange={d.setAlsoRecord}
        saving={d.saving}
        onSave={d.handleRecordPayment}
      />

      <ConfirmSheet
        visible={d.confirmOpen}
        title="Delete debt"
        message="This removes the record and its payment history. Any transactions you recorded alongside it stay."
        confirmLabel="Delete"
        danger
        onConfirm={d.handleDelete}
        onCancel={d.closeConfirm}
      />
    </Screen>
  );
}

function PaymentList({
  payments,
  symbol,
  muted = false,
}: {
  payments: DebtPayment[];
  symbol: string;
  muted?: boolean;
}) {
  return (
    <Card padding={0}>
      {payments.map((p, i) => (
        <View
          key={p.id}
          className={`flex-row items-center justify-between px-4 py-3 ${
            i < payments.length - 1 ? 'border-b border-border' : ''
          }`}
        >
          <View>
            <Text className={`text-[14px] font-geist ${muted ? 'text-text3' : 'text-text'}`}>
              {formatDate(p.date)}
            </Text>
            {!!p.transactionId && (
              <Text className="text-[11px] font-geist text-text3 mt-[1px]">
                Also in your transactions
              </Text>
            )}
          </View>
          <Text
            className={`text-[14px] font-geist-mono-semibold tracking-[-0.3px] ${
              muted ? 'text-text3' : 'text-text'
            }`}
          >
            <Money value={p.amount} symbol={symbol} />
          </Text>
        </View>
      ))}
    </Card>
  );
}
