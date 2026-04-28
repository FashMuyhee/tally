import { router } from 'expo-router';
import { Search, X } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../components/ui/Card';
import { FilterChip } from '../../components/ui/FilterChip';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { TxRow } from '../../components/ui/TxRow';
import { getTransactions, TransactionWithCategory } from '../../db/queries/transactions';
import { useTheme } from '../../lib/theme';

const RECENT_SEARCHES = ['Bolt', 'Netflix', 'Shoprite', 'IKEDC', 'Uber'];
const PERIODS = ['7d', '30d', 'All'] as const;

export default function SearchModal() {
  const { tk } = useTheme();
  const [query, setQuery] = useState('');
  const [period, setPeriod] = useState<'7d' | '30d' | 'All'>('30d');
  const [transactions, setTransactions] = useState<TransactionWithCategory[]>([]);

  useEffect(() => {
    getTransactions().then(setTransactions);
  }, []);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return transactions.filter((t) =>
      t.merchant.toLowerCase().includes(query.toLowerCase()) ||
      (t.note ?? '').toLowerCase().includes(query.toLowerCase())
    );
  }, [query, transactions]);

  const totalAmount = results.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tk.bg }} edges={['top']}>
      {/* Search bar */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, gap: 10 }}>
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: tk.surface2,
            borderRadius: 14,
            paddingHorizontal: 12,
            paddingVertical: 10,
            gap: 8,
            borderWidth: 1.5,
            borderColor: query ? tk.text : 'transparent',
          }}
        >
          <Search size={16} color={tk.text3} strokeWidth={2} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search transactions"
            placeholderTextColor={tk.text3}
            autoFocus
            style={{ flex: 1, fontSize: 15, fontFamily: 'Geist-Regular', color: tk.text }}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')}>
              <X size={16} color={tk.text3} strokeWidth={2} />
            </Pressable>
          )}
        </View>
        <Pressable onPress={() => router.back()}>
          <Text style={{ fontSize: 14, fontFamily: 'Geist-Medium', color: tk.accent }}>Cancel</Text>
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {query.length > 0 && results.length > 0 && (
          <View style={{ paddingHorizontal: 16, gap: 14 }}>
            {/* Summary card */}
            <Card padding={16}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <Text style={{ fontSize: 11, fontFamily: 'Geist-SemiBold', color: tk.text3, textTransform: 'uppercase', letterSpacing: 0.8 }}>
                  {results.length} Match{results.length !== 1 ? 'es' : ''}
                </Text>
                <Text style={{ fontSize: 16, fontFamily: 'GeistMono-SemiBold', color: tk.text }}>
                  ₦{totalAmount.toLocaleString('en-NG')}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {PERIODS.map((p) => (
                  <FilterChip key={p} label={p} active={period === p} onPress={() => setPeriod(p)} />
                ))}
              </View>
            </Card>

            <SectionHeader title="Results" />
            <Card padding={0}>
              {results.map((tx, i) => (
                <TxRow
                  key={tx.id}
                  id={tx.id}
                  merchant={tx.merchant}
                  categoryName={tx.categoryName ?? 'Other'}
                  categoryIcon={tx.categoryIcon ?? 'MoreHorizontal'}
                  categoryColor={tx.categoryColor ?? '#999'}
                  categorySoftColor={tx.categorySoftColor ?? 'rgba(128,128,128,0.1)'}
                  amount={tx.amount}
                  type={tx.type}
                  time={tx.time}
                  showBorder={i < results.length - 1}
                />
              ))}
            </Card>
          </View>
        )}

        {query.length === 0 && (
          <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
            <Text style={{ fontSize: 11, fontFamily: 'Geist-SemiBold', color: tk.text3, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12 }}>
              Recent Searches
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {RECENT_SEARCHES.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => setQuery(s)}
                  style={{ paddingHorizontal: 14, paddingVertical: 7, backgroundColor: tk.surface2, borderRadius: 20, borderWidth: 1, borderColor: tk.border }}
                >
                  <Text style={{ fontSize: 13, fontFamily: 'Geist-Medium', color: tk.text2 }}>{s}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {query.length > 0 && results.length === 0 && (
          <View style={{ paddingTop: 60, alignItems: 'center' }}>
            <Text style={{ fontSize: 15, fontFamily: 'Geist-Regular', color: tk.text3 }}>
              No results for "{query}"
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
