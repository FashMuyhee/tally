import { router } from 'expo-router';
import { LockIcon as Lock } from 'lucide-nativewind';
import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { StepShell } from '@/components/layout';
import { Badge } from '@/components/ui';
import { useTheme } from '@/lib';

export default function OnboardingName() {
  const { tk } = useTheme();
  const [name, setName] = useState('');

  return (
    <StepShell
      step={1}
      ctaLabel="Continue →"
      onCta={() => router.push('/onboarding/currency')}
      ctaDisabled={name.trim().length === 0}
      showBack={false}
    >
      <Badge icon={Lock} label="No account needed" className="mb-7" />

      <Text className="text-[32px] font-geist-bold text-text -tracking-[1px] mb-2">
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
        autoFocus
        className={`text-[36px] font-geist-bold text-text border-b-2 pb-2 mb-3 ${name ? 'border-text' : 'border-surface3'}`}
      />
      <Text className="text-[13px] font-geist text-text3">
        You can change this anytime in Profile.
      </Text>
    </StepShell>
  );
}
