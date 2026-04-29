import { router } from 'expo-router';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { CurrencyOption, StepShell } from '@/features/onboarding/components';

const CURRENCIES = [
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'GHS', symbol: '₵', name: 'Ghanaian Cedi' },
  { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling' },
];

export default function OnboardingCurrency() {
  const [selected, setSelected] = useState('NGN');

  return (
    <StepShell step={2} ctaLabel="Continue →" onCta={() => router.push('/onboarding/sync')}>
      <Text className="text-[32px] font-geist-bold text-text tracking-[-1px] mb-2">
        Pick your currency.
      </Text>
      <Text className="text-[15px] font-geist text-text2 mb-8 leading-[22px]">
        Used for display throughout the app. You can change this anytime.
      </Text>

      <View className="gap-2">
        {CURRENCIES.map((cur) => (
          <CurrencyOption
            key={cur.code}
            code={cur.code}
            symbol={cur.symbol}
            name={cur.name}
            selected={selected === cur.code}
            onSelect={setSelected}
          />
        ))}
      </View>
    </StepShell>
  );
}
