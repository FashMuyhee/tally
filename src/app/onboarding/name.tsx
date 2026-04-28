import { router } from 'expo-router';
import { Lock } from 'lucide-react-native';
import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { StepShell } from '../../components/layout/StepShell';
import { useTheme } from '../../lib/theme';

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
      {/* Badge */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          backgroundColor: tk.surface2,
          borderRadius: 20,
          paddingHorizontal: 12,
          paddingVertical: 6,
          gap: 6,
          marginBottom: 28,
        }}
      >
        <Lock size={12} color={tk.text3} strokeWidth={2} />
        <Text style={{ fontSize: 11, fontFamily: 'Geist-SemiBold', color: tk.text3, letterSpacing: 0.5, textTransform: 'uppercase' }}>
          No account needed
        </Text>
      </View>

      <Text style={{ fontSize: 32, fontFamily: 'Geist-Bold', color: tk.text, letterSpacing: -1, marginBottom: 8 }}>
        What should we{'\n'}call you?
      </Text>
      <Text style={{ fontSize: 15, fontFamily: 'Geist-Regular', color: tk.text2, marginBottom: 40, lineHeight: 22 }}>
        This stays on your phone. We just need it to greet you.
      </Text>

      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Your name"
        placeholderTextColor={tk.text3}
        autoFocus
        style={{
          fontSize: 36,
          fontFamily: 'Geist-Bold',
          color: tk.text,
          borderBottomWidth: 2,
          borderBottomColor: name ? tk.text : tk.surface3,
          paddingBottom: 8,
          marginBottom: 12,
        }}
      />
      <Text style={{ fontSize: 13, fontFamily: 'Geist-Regular', color: tk.text3 }}>
        You can change this anytime in Profile.
      </Text>
    </StepShell>
  );
}
