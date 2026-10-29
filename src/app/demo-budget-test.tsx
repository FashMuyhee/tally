import { useState } from 'react';
import { Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { doc } from '@react-native-firebase/firestore';
import { Screen } from '@/components/layout';
import { Button, ModalHeader } from '@/components/ui';
import { budgetsRef, categoriesRef, transactionsRef, createBatch } from '@/db/client';
import type { BudgetDoc, CategoryDoc, TransactionDoc } from '@/db/schema';
import { useAppStore, useDataStore } from '@/stores';

const PREFIX = 'demo_bm_v1_';
export default function DemoBudgetTest() {
  const authUser = useAppStore((s) => s.authUser);
  const transactions = useDataStore((s) => s.transactions);
  const loaded = useDataStore((s) => s.loaded.transactions);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  if (!__DEV__) return <Redirect href="/" />;
  const exists = transactions.some((t) => t.id.startsWith(PREFIX));
  async function seed() {
    if (!authUser || !loaded || exists || busy) return;
    setBusy(true);
    try {
      const uid = authUser.uid;
      const createdAt = new Date().toISOString();
      const batch = createBatch();
      const categories: CategoryDoc[] = [
        ['food', 'Demo Food', 'Utensils', '#C2733B', 'expense'],
        ['transport', 'Demo Transport', 'Car', '#4B86B4', 'expense'],
        ['bills', 'Demo Bills', 'Receipt', '#9466BC', 'expense'],
        ['salary', 'Demo Salary', 'Wallet', '#2E8757', 'income'],
      ].map(([key, name, icon, color, type], index) => ({
        id: PREFIX + key,
        name,
        icon,
        color,
        softColor: color + '18',
        type,
        budgetAmount: null,
        sortOrder: 100 + index,
        isDefault: false,
        createdAt,
      }));
      for (const category of categories) batch.set(doc(categoriesRef(uid), category.id), category);
      const plans = [
        ['2026-09', 90000, 40000, 150000],
        ['2026-10', 100000, 40000, 160000],
        ['2026-11', 150000, 70000, 180000],
      ] as const;
      for (const [month, ...amounts] of plans) {
        ['food', 'transport', 'bills'].forEach((category, i) => {
          const record: BudgetDoc = {
            id: `${PREFIX}${month}_${category}`,
            categoryId: PREFIX + category,
            month,
            amount: amounts[i],
            alertThreshold: 0.8,
            rollOver: month === '2026-11' && category === 'food',
            repeatMonthly: false,
            createdAt,
          };
          batch.set(doc(budgetsRef(uid), record.id), record);
        });
      }
      const entries: [string, string, number, string, string, string | null][] = [
        ['sep_salary', 'salary', 280000, 'September salary', '2026-09-01', null],
        ['sep_food', 'food', 80000, 'September groceries', '2026-09-10', null],
        ['sep_transport', 'transport', 35000, 'September transport', '2026-09-15', null],
        ['sep_bills', 'bills', 130000, 'September bills', '2026-09-20', null],
        ['oct_salary', 'salary', 300000, 'October salary', '2026-10-01', null],
        ['oct_food_1', 'food', 25000, 'Weekly groceries', '2026-10-03', null],
        ['oct_food_2', 'food', 18000, 'Market shop', '2026-10-07', null],
        ['oct_food_3', 'food', 22000, 'Weekly groceries', '2026-10-11', null],
        ['oct_food_4', 'food', 15000, 'Lunches', '2026-10-16', null],
        ['oct_food_5', 'food', 12000, 'Pantry top-up', '2026-10-20', null],
        ['oct_food_6', 'food', 8000, 'Last October groceries', '2026-10-24', null],
        ['oct_transport_1', 'transport', 15000, 'Fuel', '2026-10-04', null],
        ['oct_transport_2', 'transport', 12000, 'Commute', '2026-10-10', null],
        ['oct_transport_3', 'transport', 8000, 'Ride fares', '2026-10-18', null],
        ['oct_transport_4', 'transport', 5000, 'Last October commute', '2026-10-24', null],
        ['oct_bills_1', 'bills', 100000, 'Rent', '2026-10-02', null],
        ['oct_bills_2', 'bills', 60000, 'Utilities and internet', '2026-10-21', null],
        ['nov_salary', 'salary', 450000, 'Early November salary', '2026-10-26', '2026-11'],
        ['nov_food_1', 'food', 25000, 'November groceries paid early', '2026-10-27', '2026-11'],
        ['nov_food_2', 'food', 18000, 'November pantry paid early', '2026-10-29', '2026-11'],
        [
          'nov_transport_1',
          'transport',
          12000,
          'November fuel paid early',
          '2026-10-27',
          '2026-11',
        ],
        [
          'nov_transport_2',
          'transport',
          8000,
          'November commute paid early',
          '2026-10-29',
          '2026-11',
        ],
        ['nov_bills', 'bills', 60000, 'November internet paid early', '2026-10-28', '2026-11'],
      ];
      for (const [key, category, amount, title, date, budgetMonth] of entries) {
        const record: TransactionDoc = {
          id: PREFIX + key,
          categoryId: PREFIX + category,
          type: category === 'salary' ? 'income' : 'expense',
          amount,
          merchant: 'Demo · ' + title,
          note: 'Synthetic demo data for testing budget-month assignment.',
          date,
          time: '12:00',
          budgetMonth,
          isRecurring: false,
          recurringPeriod: null,
          recurringNextDate: null,
          recurringSourceId: null,
          receipts: [],
          tags: ['demo-budget-month'],
          items: [],
          createdAt,
        };
        batch.set(doc(transactionsRef(uid), record.id), record);
      }
      await batch.commit();
      setStatus('Created 23 demo transactions, 9 budgets, and 4 categories.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Demo creation failed');
    } finally {
      setBusy(false);
    }
  }
  return (
    <Screen scroll padBottom={40}>
      <ModalHeader title="Budget demo data" />
      <View className="px-5 gap-4">
        <Text className="text-[20px] font-geist-semibold text-text">October → November test</Text>
        <Text className="text-[14px] font-geist text-text2">
          Adds 23 demo transactions, 9 budgets and 4 Demo categories to the signed-in account.
          Existing records are preserved.
        </Text>
        <Button
          label={exists ? 'Demo data added' : 'Add demo budget data'}
          onPress={seed}
          loading={busy}
          disabled={!authUser || !loaded || exists}
        />
        <Text className="text-[14px] font-geist text-text">{status}</Text>
        <Button label="Open budgets" variant="secondary" onPress={() => router.push('/budget')} />
      </View>
    </Screen>
  );
}
