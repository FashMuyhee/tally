import { router } from 'expo-router';
import { LockIcon as Lock, RotateCcwIcon as RotateCcw } from 'lucide-nativewind';
import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Badge, RestoreSheet, StepShell } from '@/features/onboarding/components';
import { useRestoreBackup } from '@/features/onboarding/hooks';
import { createUser } from '@/db/queries';
import { haptics, useTheme } from '@/lib';

export default function OnboardingName() {
  const { tk } = useTheme();
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const restore = useRestoreBackup();

  async function handleContinue() {
    if (!name.trim() || saving) return;
    setSaving(true);
    await createUser({ name: name.trim(), createdAt: new Date().toISOString() });
    haptics.tap();
    router.push('/onboarding/currency');
    setSaving(false);
  }

  return (
    <>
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
        />
        <Text className="text-[13px] font-geist text-text3 mb-10">
          You can change this anytime in Profile.
        </Text>

        <Pressable
          onPress={restore.open}
          className="flex-row items-center gap-2 self-start"
        >
          <RotateCcw size={14} className="text-accent" strokeWidth={2} />
          <Text className="text-[13px] font-geist text-accent">Restore from backup</Text>
        </Pressable>
      </StepShell>

      <RestoreSheet
        visible={restore.visible}
        loadingOptions={restore.loadingOptions}
        restoring={restore.restoring}
        options={restore.options}
        onClose={restore.close}
        onRestore={restore.restore}
      />
    </>
  );
}
