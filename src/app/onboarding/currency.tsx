import { router } from 'expo-router';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { CurrencyOption, StepShell } from '@/features/onboarding/components';
import { updateUser } from '@/db/queries';
import { haptics } from '@/lib';
import { CURRENCIES } from '@/features/profile/constants';



export default function OnboardingCurrency() {
  const [selected, setSelected] = useState('NGN');
  const [saving, setSaving] = useState(false);

  async function handleContinue() {
    if (saving) return;
    setSaving(true);
    const cur = CURRENCIES.find((c) => c.code === selected)!;
    await updateUser({ currency: cur.code, currencySymbol: cur.symbol });
    haptics.tap();
    router.push('/onboarding/sync');
    setSaving(false);
  }

  return (
    <StepShell
      step={2}
      ctaLabel="Continue →"
      onCta={handleContinue}
      ctaDisabled={saving}
    >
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
