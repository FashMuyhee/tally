import { router, useLocalSearchParams } from 'expo-router';
import { X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CatChip } from '../../../../components/ui/CatChip';
import { Toggle } from '../../../../components/ui/Toggle';
import { getBudget, BudgetWithCategory } from '../../../../db/queries/budgets';
import { formatAmountShort } from '../../../../lib/format';
import { useTheme } from '../../../../lib/theme';

const PRESETS = [40000, 60000, 80000, 100000];

export default function EditBudget() {
  const { tk } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [budget, setBudget] = useState<BudgetWithCategory | null>(null);
  const [amount, setAmount] = useState(60000);
  const [rollOver, setRollOver] = useState(false);

  useEffect(() => {
    if (id) {
      getBudget(id).then((b) => {
        if (b) {
          setBudget(b);
          setAmount(b.amount);
          setRollOver(!!b.rollOver);
        }
      });
    }
  }, [id]);

  if (!budget) return null;

  const sliderPct = Math.min(amount / 125000, 1);
  const dailyAvg = amount / 30;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tk.bg }} edges={['top']}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14 }}>
        <Pressable
          onPress={() => router.back()}
          style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: tk.surface2, alignItems: 'center', justifyContent: 'center' }}
        >
          <X size={16} color={tk.text2} strokeWidth={2} />
        </Pressable>
        <Text style={{ flex: 1, textAlign: 'center', fontSize: 16, fontFamily: 'Geist-SemiBold', color: tk.text }}>
          Edit budget
        </Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ fontSize: 15, fontFamily: 'Geist-SemiBold', color: tk.accent }}>Save</Text>
        </Pressable>
      </View>

      <View style={{ flex: 1, paddingHorizontal: 20 }}>
        {/* Category hero */}
        <View style={{ alignItems: 'center', paddingVertical: 20, gap: 8 }}>
          <CatChip
            icon={budget.categoryIcon ?? 'MoreHorizontal'}
            color={budget.categoryColor ?? '#999'}
            softColor={(budget.categoryColor ?? '#999') + '20'}
            size={56}
            radius={16}
          />
          <Text style={{ fontSize: 16, fontFamily: 'Geist-SemiBold', color: tk.text }}>{budget.categoryName}</Text>
        </View>

        {/* Amount display */}
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <Text style={{ fontSize: 11, fontFamily: 'Geist-SemiBold', color: tk.text3, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>
            Monthly Budget
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
            <Text style={{ fontSize: 28, fontFamily: 'GeistMono-Regular', color: tk.text2, lineHeight: 70, marginBottom: 4 }}>₦</Text>
            <Text style={{ fontSize: 64, fontFamily: 'GeistMono-Bold', color: tk.text, letterSpacing: -3, lineHeight: 72 }}>
              {amount.toLocaleString('en-NG')}
            </Text>
          </View>
          <Text style={{ fontSize: 13, fontFamily: 'GeistMono-Regular', color: tk.text3, marginTop: 4 }}>
            ≈ {formatAmountShort(dailyAvg)} per day
          </Text>
        </View>

        {/* Slider */}
        <View style={{ marginBottom: 24 }}>
          <View
            style={{
              height: 6,
              backgroundColor: tk.surface3,
              borderRadius: 3,
              marginHorizontal: 0,
              marginBottom: 8,
              position: 'relative',
            }}
          >
            <View style={{ height: 6, width: `${sliderPct * 100}%`, backgroundColor: tk.text, borderRadius: 3 }} />
            <View
              style={{
                position: 'absolute',
                left: `${sliderPct * 100}%`,
                top: -7,
                width: 20,
                height: 20,
                borderRadius: 10,
                backgroundColor: tk.surface,
                borderWidth: 2,
                borderColor: tk.text,
                marginLeft: -10,
                shadowColor: '#000',
                shadowOpacity: 0.15,
                shadowRadius: 4,
                shadowOffset: { width: 0, height: 2 },
              }}
            />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 11, fontFamily: 'GeistMono-Regular', color: tk.text3 }}>₦0</Text>
            <Text style={{ fontSize: 11, fontFamily: 'GeistMono-Regular', color: tk.text3 }}>₦125k</Text>
          </View>
        </View>

        {/* Presets */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
          {PRESETS.map((p) => {
            const active = amount === p;
            return (
              <Pressable
                key={p}
                onPress={() => setAmount(p)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 20,
                  backgroundColor: active ? tk.text : tk.surface2,
                  borderWidth: 1,
                  borderColor: active ? tk.text : tk.border,
                }}
              >
                <Text style={{ fontSize: 13, fontFamily: 'GeistMono-SemiBold', color: active ? tk.bg : tk.text2 }}>
                  {formatAmountShort(p)}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            style={{
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: 20,
              backgroundColor: tk.surface2,
              borderWidth: 1,
              borderColor: tk.border,
            }}
          >
            <Text style={{ fontSize: 13, fontFamily: 'Geist-Medium', color: tk.text3 }}>Last month</Text>
          </Pressable>
        </View>

        {/* Options */}
        <View style={{ backgroundColor: tk.surface, borderRadius: 18, borderWidth: 1, borderColor: tk.border, overflow: 'hidden' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: tk.border }}>
            <Text style={{ flex: 1, fontSize: 14, fontFamily: 'Geist-Regular', color: tk.text }}>Alert me at</Text>
            <Text style={{ fontSize: 14, fontFamily: 'Geist-SemiBold', color: tk.text2 }}>80%</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: 14 }}>
            <Text style={{ flex: 1, fontSize: 14, fontFamily: 'Geist-Regular', color: tk.text }}>Roll over unused</Text>
            <Toggle value={rollOver} onValueChange={setRollOver} />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
