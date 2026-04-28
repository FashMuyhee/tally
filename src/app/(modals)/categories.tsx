import { router } from 'expo-router';
import { ArrowLeft, GripVertical, Pencil, Plus } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Screen } from '../../components/layout/Screen';
import { CatChip } from '../../components/ui/CatChip';
import { formatAmountShort } from '../../lib/format';
import { useTheme } from '../../lib/theme';
import { SAMPLE } from '../../lib/tokens';

export default function CategoriesModal() {
  const { tk } = useTheme();
  const categories = SAMPLE.categories.filter((c) => c.type === 'expense');

  const txCounts: Record<string, number> = {};
  for (const cat of categories) {
    txCounts[cat.id] = SAMPLE.transactions.filter((t) => t.categoryId === cat.id).length;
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
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingHorizontal: 14,
            paddingVertical: 7,
            backgroundColor: tk.text,
            borderRadius: 20,
          }}
        >
          <Plus size={14} color={tk.bg} strokeWidth={2.5} />
          <Text style={{ fontSize: 13, fontFamily: 'Geist-SemiBold', color: tk.bg }}>New</Text>
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        <Text style={{ fontSize: 28, fontFamily: 'Geist-Bold', color: tk.text, letterSpacing: -0.8, marginBottom: 4 }}>
          Categories
        </Text>
        <Text style={{ fontSize: 13, fontFamily: 'Geist-Regular', color: tk.text3, marginBottom: 24 }}>
          {categories.length} categories · drag to reorder
        </Text>

        <View style={{ backgroundColor: tk.surface, borderRadius: 20, borderWidth: 1, borderColor: tk.border, overflow: 'hidden' }}>
          {categories.map((cat, i) => (
            <Animated.View key={cat.id} entering={FadeInDown.delay(i * 40).duration(200)}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: 12,
                  paddingHorizontal: 14,
                  borderBottomWidth: i < categories.length - 1 ? 1 : 0,
                  borderBottomColor: tk.border,
                  gap: 10,
                }}
              >
                <GripVertical size={16} color={tk.text3} strokeWidth={2} />
                <CatChip icon={cat.icon} color={cat.color} softColor={cat.softColor} size={36} radius={10} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontFamily: 'Geist-SemiBold', color: tk.text }}>{cat.name}</Text>
                  <Text style={{ fontSize: 12, fontFamily: 'Geist-Regular', color: tk.text3, marginTop: 1 }}>
                    {cat.budget ? `${formatAmountShort(cat.budget)}/mo` : 'No budget'} · {txCounts[cat.id] ?? 0} txns
                  </Text>
                </View>
                <Pressable
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 8,
                    backgroundColor: tk.surface2,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Pencil size={13} color={tk.text3} strokeWidth={2} />
                </Pressable>
              </View>
            </Animated.View>
          ))}
        </View>
      </View>
    </Screen>
  );
}
