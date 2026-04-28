import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ArrowLeft, Camera, Copy, Pencil, Trash2 } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Screen } from '../../../components/layout/Screen';
import { CatChip } from '../../../components/ui/CatChip';
import { deleteTransaction, getTransaction, TransactionWithCategory } from '../../../db/queries/transactions';
import { formatAmount, formatDate, formatTime } from '../../../lib/format';
import { useTheme } from '../../../lib/theme';

const META_ROWS = [
  { key: 'category', label: 'Category' },
  { key: 'payment', label: 'Payment' },
  { key: 'note', label: 'Note' },
  { key: 'repeat', label: 'Repeat' },
];

export default function TransactionDetail() {
  const { tk } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [tx, setTx] = useState<TransactionWithCategory | null>(null);

  useEffect(() => {
    if (id) getTransaction(id).then(setTx);
  }, [id]);

  if (!tx) return <View style={{ flex: 1 }} />;

  const isIncome = tx.type === 'income';
  const amountColor = isIncome ? tk.pos : tk.text;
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
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}>
        <Pressable
          onPress={() => router.back()}
          style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
        >
          <ArrowLeft size={20} color={tk.text} strokeWidth={2} />
        </Pressable>
        <View style={{ flex: 1 }} />
        <Pressable
          style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: tk.surface2, alignItems: 'center', justifyContent: 'center' }}
        >
          <Pencil size={15} color={tk.text2} strokeWidth={2} />
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        {/* Hero */}
        <View style={{ alignItems: 'center', paddingVertical: 24, gap: 10 }}>
          <CatChip
            icon={tx.categoryIcon ?? 'MoreHorizontal'}
            color={tx.categoryColor ?? '#999'}
            softColor={tx.categorySoftColor ?? 'rgba(128,128,128,0.1)'}
            size={64}
            radius={20}
          />
          <Text style={{ fontSize: 22, fontFamily: 'Geist-Bold', color: tk.text, letterSpacing: -0.5 }}>
            {tx.merchant}
          </Text>
          <Text style={{ fontSize: 52, fontFamily: 'GeistMono-Bold', color: amountColor, letterSpacing: -2.4 }}>
            {prefix}{formatAmount(tx.amount)}
          </Text>
          <Text style={{ fontSize: 14, fontFamily: 'Geist-Regular', color: tk.text3 }}>
            {formatDate(tx.date ?? '')} {tx.time ? `at ${formatTime(tx.time)}` : ''}
          </Text>
        </View>

        {/* Meta card */}
        <View style={{ backgroundColor: tk.surface, borderRadius: 20, borderWidth: 1, borderColor: tk.border, marginBottom: 16, overflow: 'hidden' }}>
          {[
            { label: 'Category', value: tx.categoryName ?? 'Other' },
            { label: 'Payment', value: 'Cash' },
            { label: 'Note', value: tx.note ?? '—' },
            { label: 'Repeat', value: tx.isRecurring ? (tx.recurringPeriod ?? 'Yes') : 'No' },
          ].map((row, i, arr) => (
            <View
              key={row.label}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingHorizontal: 16,
                paddingVertical: 14,
                borderBottomWidth: i < arr.length - 1 ? 1 : 0,
                borderBottomColor: tk.border,
              }}
            >
              <Text style={{ fontSize: 14, fontFamily: 'Geist-Regular', color: tk.text3 }}>{row.label}</Text>
              <Text style={{ fontSize: 14, fontFamily: 'Geist-SemiBold', color: tk.text }}>{row.value}</Text>
            </View>
          ))}
        </View>

        {/* Receipt card */}
        <View style={{ backgroundColor: tk.surface, borderRadius: 20, borderWidth: 1, borderColor: tk.border, padding: 16, marginBottom: 24 }}>
          <Text style={{ fontSize: 11, fontFamily: 'Geist-SemiBold', color: tk.text3, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12 }}>
            Receipt
          </Text>
          <Pressable
            style={{
              height: 100,
              borderRadius: 12,
              borderWidth: 1.5,
              borderColor: tk.border2,
              borderStyle: 'dashed',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Camera size={20} color={tk.text3} strokeWidth={2} />
            <Text style={{ fontSize: 13, fontFamily: 'Geist-Medium', color: tk.text3 }}>+ Attach photo</Text>
          </Pressable>
        </View>

        {/* Action row */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable
            style={({ pressed }) => ({
              flex: 1,
              height: 48,
              borderRadius: 14,
              backgroundColor: pressed ? tk.surface2 : tk.surface,
              borderWidth: 1,
              borderColor: tk.border,
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
              gap: 6,
            })}
          >
            <Copy size={15} color={tk.text2} strokeWidth={2} />
            <Text style={{ fontSize: 14, fontFamily: 'Geist-Medium', color: tk.text2 }}>Duplicate</Text>
          </Pressable>
          <Pressable
            onPress={handleDelete}
            style={({ pressed }) => ({
              flex: 1,
              height: 48,
              borderRadius: 14,
              backgroundColor: tk.negSoft,
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
              gap: 6,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Trash2 size={15} color={tk.neg} strokeWidth={2} />
            <Text style={{ fontSize: 14, fontFamily: 'Geist-SemiBold', color: tk.neg }}>Delete</Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}
