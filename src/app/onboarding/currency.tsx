import { router } from 'expo-router';
import { Check } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { StepShell } from '../../components/layout/StepShell';
import { useTheme } from '../../lib/theme';

const CURRENCIES = [
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'GHS', symbol: '₵', name: 'Ghanaian Cedi' },
  { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling' },
];

export default function OnboardingCurrency() {
  const { tk } = useTheme();
  const [selected, setSelected] = useState('NGN');

  return (
    <StepShell
      step={2}
      ctaLabel="Continue →"
      onCta={() => router.push('/onboarding/sync')}
    >
      <Text style={{ fontSize: 32, fontFamily: 'Geist-Bold', color: tk.text, letterSpacing: -1, marginBottom: 8 }}>
        Pick your currency.
      </Text>
      <Text style={{ fontSize: 15, fontFamily: 'Geist-Regular', color: tk.text2, marginBottom: 32, lineHeight: 22 }}>
        Used for display throughout the app. You can change this anytime.
      </Text>

      <View style={{ gap: 8 }}>
        {CURRENCIES.map((cur) => {
          const active = selected === cur.code;
          return (
            <Pressable
              key={cur.code}
              onPress={() => setSelected(cur.code)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: 16,
                borderRadius: 16,
                borderWidth: 1.5,
                borderColor: active ? tk.text : tk.border,
                backgroundColor: active ? tk.surface : tk.surface2,
              }}
            >
              <Text style={{ fontSize: 20, fontFamily: 'GeistMono-Bold', color: tk.text, width: 40 }}>
                {cur.symbol}
              </Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontFamily: 'Geist-SemiBold', color: tk.text }}>{cur.code}</Text>
                <Text style={{ fontSize: 12, fontFamily: 'Geist-Regular', color: tk.text3 }}>{cur.name}</Text>
              </View>
              {active && (
                <View
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    backgroundColor: tk.text,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Check size={12} color={tk.bg} strokeWidth={3} />
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </StepShell>
  );
}
