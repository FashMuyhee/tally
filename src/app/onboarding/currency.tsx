import { router } from 'expo-router';
import { Check } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { StepShell } from '@/components/layout';
import { useTheme } from '@/lib';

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
      <Text className="text-[32px] font-geist-bold text-text -tracking-[1px] mb-2">
        Pick your currency.
      </Text>
      <Text className="text-[15px] font-geist text-text2 mb-8 leading-[22px]">
        Used for display throughout the app. You can change this anytime.
      </Text>

      <View className="gap-2">
        {CURRENCIES.map((cur) => {
          const active = selected === cur.code;
          return (
            <Pressable
              key={cur.code}
              onPress={() => setSelected(cur.code)}
              className={`flex-row items-center p-4 rounded-2xl border-[1.5px] ${active ? 'border-text bg-surface' : 'border-border bg-surface2'}`}
            >
              <Text className="text-[20px] font-geist-mono-bold text-text w-10">
                {cur.symbol}
              </Text>
              <View className="flex-1">
                <Text className="text-[15px] font-geist-semibold text-text">{cur.code}</Text>
                <Text className="text-[12px] font-geist text-text3">{cur.name}</Text>
              </View>
              {active && (
                <View className="w-[22px] h-[22px] rounded-full bg-text items-center justify-center">
                  <Check size={12} className="text-bg" strokeWidth={3} />
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </StepShell>
  );
}
