import { router } from 'expo-router';
import { LockIcon as Lock } from 'lucide-nativewind';
import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Badge, StepShell } from '@/features/onboarding/components';
import { updateUser } from '@/db/queries';
import { haptics, useTheme } from '@/lib';

export default function OnboardingName() {
  const { tk } = useTheme();
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleContinue() {
    if (!name.trim() || saving) return;
    setSaving(true);
    await updateUser({ name: name.trim() });
    haptics.tap();
    router.push('/onboarding/currency');
    setSaving(false);
  }

  return (
    <StepShell
      step={1}
      ctaLabel="Continue →"
      onCta={handleContinue}
      ctaDisabled={name.trim().length === 0 || saving}
      showBack={false}
    >
      <Badge icon={Lock} label="No account needed" className="mb-7" />

      <Text className="text-[32px] font-geist-bold text-text tracking-[-1px] mb-2">
        What should we{'\n'}call you?
      </Text>
      <Text className="text-[15px] font-geist text-text2 mb-10 leading-[22px]">
        This stays on your phone. We just need it to greet you.
      </Text>

      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Your name"
        placeholderTextColor={tk.text3}
        cursorColor={tk.accent}
        selectionColor={tk.accent}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={handleContinue}
        className={`text-[36px] font-geist-bold text-text border-b-2 pb-2 mb-3 ${name ? 'border-text' : 'border-surface3'}`}
        style={{ color: tk.text }}
      />
      <Text className="text-[13px] font-geist text-text3">
        You can change this anytime in Profile.
      </Text>
    </StepShell>
  );
}
