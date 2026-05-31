import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { StepShell } from '@/features/onboarding/components';
import { signUp, useTheme } from '@/lib';
import { haptics } from '@/lib';

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function SignUp() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const { tk } = useTheme();

  async function handleSubmit() {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedName) {
      Alert.alert('Name required', 'Please enter your full name.');
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Password too short', 'Password must be at least 8 characters.');
      return;
    }
    setLoading(true);
    try {
      await signUp(trimmedName, trimmedEmail, password);
      haptics.tap();
      router.replace('/onboarding/verify-email');
    } catch (e: any) {
      const msg =
        e?.code === 'auth/email-already-in-use'
          ? 'An account with this email already exists.'
          : (e?.message ?? 'Something went wrong. Please try again.');
      Alert.alert('Sign up failed', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <StepShell
      step={1}
      total={3}
      ctaLabel={loading ? 'Creating account…' : 'Create account →'}
      onCta={handleSubmit}
      ctaDisabled={loading}
      showBack={false}
    >
      <Text className="text-[32px] font-geist-bold text-text tracking-[-1px] mb-2">
        Create your account.
      </Text>
      <Text className="text-[15px] font-geist text-text2 mb-8 leading-[22px]">
        Your data is stored securely in the cloud. Access it from any device.
      </Text>

      <View className="gap-4">
        <View className="gap-1.5">
          <Text className="text-[12px] font-geist-semibold text-text3 uppercase tracking-[0.6px]">
            Full name
          </Text>
          <TextInput
            autoFocus
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            cursorColor={tk.accent}
            selectionColor={tk.accent}
            placeholderTextColor="rgba(20,20,19,0.3)"
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
            className="h-[52px] bg-surface border border-border2 rounded-2xl px-4 text-[16px] font-geist text-text focus:border-accent"
          />
        </View>

        <View className="gap-1.5">
          <Text className="text-[12px] font-geist-semibold text-text3 uppercase tracking-[0.6px]">
            Email
          </Text>
          <TextInput
            ref={emailRef}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor="rgba(20,20,19,0.3)"
            keyboardType="email-address"
            cursorColor={tk.accent}
            selectionColor={tk.accent}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            className="h-[52px] bg-surface border border-border2 rounded-2xl px-4 text-[16px] font-geist text-text focus:border-accent"
          />
        </View>

        <View className="gap-1.5">
          <Text className="text-[12px] font-geist-semibold text-text3 uppercase tracking-[0.6px]">
            Password
          </Text>
          <TextInput
            ref={passwordRef}
            value={password}
            onChangeText={setPassword}
            placeholder="Min. 8 characters"
            placeholderTextColor="rgba(20,20,19,0.3)"
            secureTextEntry
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
            className="h-[52px] bg-surface border border-border2 rounded-2xl px-4 text-[16px] font-geist text-text"
          />
        </View>
      </View>

      <Pressable
        onPress={() => router.replace('/onboarding/sign-in')}
        className="mt-6 items-center active:opacity-70"
      >
        <Text className="text-[14px] font-geist-medium text-text3">
          Already have an account? <Text className="text-accent">Sign in</Text>
        </Text>
      </Pressable>
    </StepShell>
  );
}
