import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Calendar, MoreHorizontal, RepeatIcon, StickyNote, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CatChip } from '../../components/ui/CatChip';
import { Toggle } from '../../components/ui/Toggle';
import { insertTransaction } from '../../db/queries/transactions';
import { useTheme } from '../../lib/theme';
import { SAMPLE } from '../../lib/tokens';

const QUICK_CHIPS = ['+ Tip', 'Split', 'Tax'];

export default function AddExpense() {
  const { tk } = useTheme();
  const [amount, setAmount] = useState('');
  const [selectedCat, setSelectedCat] = useState('cat_food');
  const [note, setNote] = useState('');
  const [recurring, setRecurring] = useState(false);

  const categories = SAMPLE.categories.filter((c) => c.type === 'expense');
  const displayAmount = amount ? Number(amount).toLocaleString('en-NG') : '0';

  function handleDigit(d: string) {
    if (d === 'DEL') {
      setAmount((prev) => prev.slice(0, -1));
    } else if (d === '.' && amount.includes('.')) {
      return;
    } else {
      setAmount((prev) => prev + d);
    }
  }

  async function handleSave() {
    const num = parseFloat(amount);
    if (!num || num <= 0) return;
    await insertTransaction({
      id: `tx_${Date.now()}`,
      type: 'expense',
      amount: num,
      categoryId: selectedCat,
      merchant: 'New expense',
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toTimeString().slice(0, 5),
      isRecurring: recurring,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  }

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
          New expense
        </Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        {/* Amount area */}
        <View style={{ alignItems: 'center', paddingVertical: 24 }}>
          <Text style={{ fontSize: 11, fontFamily: 'Geist-SemiBold', color: tk.text3, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>
            Amount
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
            <Text style={{ fontSize: 28, fontFamily: 'GeistMono-Regular', color: tk.text2, lineHeight: 70, marginBottom: 4 }}>₦</Text>
            <Text style={{ fontSize: 64, fontFamily: 'GeistMono-Bold', color: tk.text, letterSpacing: -3, lineHeight: 72 }}>
              {displayAmount}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            {QUICK_CHIPS.map((chip) => (
              <View key={chip} style={{ paddingHorizontal: 14, paddingVertical: 6, backgroundColor: tk.surface2, borderRadius: 20 }}>
                <Text style={{ fontSize: 13, fontFamily: 'Geist-Medium', color: tk.text2 }}>{chip}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Category grid */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
          {categories.map((cat) => {
            const active = selectedCat === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setSelectedCat(cat.id)}
                style={{
                  width: '22%',
                  aspectRatio: 1,
                  borderRadius: 16,
                  backgroundColor: active ? cat.softColor : tk.surface,
                  borderWidth: 1.5,
                  borderColor: active ? cat.color + '60' : tk.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                }}
              >
                <CatChip icon={cat.icon} color={cat.color} softColor="transparent" size={28} radius={8} />
                <Text style={{ fontSize: 10, fontFamily: 'Geist-Medium', color: active ? cat.color : tk.text3, textAlign: 'center' }} numberOfLines={1}>
                  {cat.name.split(' ')[0]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Fields card */}
        <View style={{ backgroundColor: tk.surface, borderRadius: 18, borderWidth: 1, borderColor: tk.border, marginBottom: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: tk.border, gap: 10 }}>
            <StickyNote size={16} color={tk.text3} strokeWidth={2} />
            <Text style={{ flex: 1, fontSize: 15, fontFamily: 'Geist-Regular', color: note ? tk.text : tk.text3 }}>
              {note || 'Add a note'}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: tk.border, gap: 10 }}>
            <Calendar size={16} color={tk.text3} strokeWidth={2} />
            <Text style={{ flex: 1, fontSize: 15, fontFamily: 'Geist-Regular', color: tk.text }}>
              Today, {new Date().toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 }}>
            <RepeatIcon size={16} color={tk.text3} strokeWidth={2} />
            <Text style={{ flex: 1, fontSize: 15, fontFamily: 'Geist-Regular', color: tk.text }}>
              Repeat monthly
            </Text>
            <Toggle value={recurring} onValueChange={setRecurring} />
          </View>
        </View>

        {/* Numpad */}
        <View style={{ gap: 4, marginBottom: 20 }}>
          {[['1','2','3'],['4','5','6'],['7','8','9'],['.',0,'DEL']].map((row, ri) => (
            <View key={ri} style={{ flexDirection: 'row', gap: 4 }}>
              {row.map((d) => (
                <Pressable
                  key={String(d)}
                  onPress={() => handleDigit(String(d))}
                  style={({ pressed }) => ({
                    flex: 1,
                    height: 56,
                    borderRadius: 12,
                    backgroundColor: pressed ? tk.surface3 : tk.surface2,
                    alignItems: 'center',
                    justifyContent: 'center',
                  })}
                >
                  <Text style={{ fontSize: 20, fontFamily: 'GeistMono-SemiBold', color: tk.text }}>
                    {String(d)}
                  </Text>
                </Pressable>
              ))}
            </View>
          ))}
        </View>

        {/* CTA */}
        <Pressable
          onPress={handleSave}
          style={({ pressed }) => ({
            height: 56,
            borderRadius: 28,
            backgroundColor: tk.text,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Text style={{ fontSize: 16, fontFamily: 'Geist-SemiBold', color: tk.bg }}>
            Add expense →
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
