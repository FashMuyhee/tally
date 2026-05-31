import { router } from 'expo-router';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { toast } from 'sonner-native';
import { CurrencyOption, StepShell } from '@/features/onboarding/components';
import { createUser, updateUser, getUser } from '@/db/queries';
import { seedUserData } from '@/db/seed';
import { haptics, getCurrentUser } from '@/lib';
import { useAppStore } from '@/stores';
import { CURRENCIES } from '@/features/profile/constants';

export default function OnboardingCurrency() {
  const [selected, setSelected] = useState('NGN');
  const [saving, setSaving] = useState(false);
  const authUser = useAppStore((s) => s.authUser);
  const setUser = useAppStore((s) => s.setUser);

  async function handleContinue() {
    if (saving || !authUser) return;
    setSaving(true);
    try {
      const cur = CURRENCIES.find((c) => c.code === selected)!;
      const uid = authUser.uid;

      const existing = await getUser(uid);
      if (!existing) {
        const displayName = getCurrentUser()?.displayName ?? authUser.displayName ?? '';
        await createUser(uid, {
          name: displayName,
          currency: cur.code,
          currencySymbol: cur.symbol,
          budgetResetDay: 1,
          theme: 'system',
          createdAt: new Date().toISOString(),
        });
      } else {
        await updateUser(uid, { currency: cur.code, currencySymbol: cur.symbol });
      }

      await seedUserData(uid);
      await updateUser(uid, { onboardingComplete: true });

      const user = await getUser(uid);
      setUser(user);
      haptics.tap();
      router.replace('/(tabs)');
    } catch (e: any) {
      haptics.error();
      toast.error(e?.message ?? 'Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <StepShell
      step={3}
      total={3}
      ctaLabel={saving ? 'Saving…' : 'Finish setup →'}
      onCta={handleContinue}
      ctaDisabled={saving}
      showBack={false}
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
