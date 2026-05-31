import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { StepShell } from '@/features/onboarding/components';
import { signIn, sendPasswordResetEmail, useTheme } from '@/lib';
import { haptics } from '@/lib';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef<TextInput>(null);
  const { tk } = useTheme();

  async function handleSignIn() {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      await signIn(trimmedEmail, password);
      haptics.tap();
      // onAuthStateChanged in _layout will update the store; index.tsx will route correctly
    } catch (e: any) {
      const msg =
        e?.code === 'auth/invalid-credential' || e?.code === 'auth/wrong-password'
          ? 'Incorrect email or password.'
          : e?.code === 'auth/user-not-found'
            ? 'No account found with this email.'
            : (e?.message ?? 'Sign in failed. Please try again.');
      Alert.alert('Sign in failed', msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      Alert.alert('Enter your email', 'Type your email above first, then tap Forgot password.');
      return;
    }
    try {
      await sendPasswordResetEmail(trimmedEmail);
      Alert.alert('Email sent', `Password reset instructions sent to ${trimmedEmail}.`);
    } catch {
      Alert.alert('Error', 'Could not send reset email. Please try again.');
    }
  }

  return (
    <StepShell
      step={1}
      total={3}
      ctaLabel={loading ? 'Signing in…' : 'Sign in →'}
      onCta={handleSignIn}
      ctaDisabled={loading}
      showBack
    >
      <Text className="text-[32px] font-geist-bold text-text tracking-[-1px] mb-2">
        Welcome back.
      </Text>
      <Text className="text-[15px] font-geist text-text2 mb-8 leading-[22px]">
        Sign in to your account to access your data.
      </Text>

      <View className="gap-4">
        <View className="gap-1.5">
          <Text className="text-[12px] font-geist-semibold text-text3 uppercase tracking-[0.6px]">
            Email
          </Text>
          <TextInput
            autoFocus
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor="rgba(20,20,19,0.3)"
            cursorColor={tk.accent}
            selectionColor={tk.accent}
            keyboardType="email-address"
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
            placeholder="Your password"
            placeholderTextColor="rgba(20,20,19,0.3)"
            secureTextEntry
            cursorColor={tk.accent}
            selectionColor={tk.accent}
            returnKeyType="done"
            onSubmitEditing={handleSignIn}
            className="h-[52px] bg-surface border border-border2 rounded-2xl px-4 text-[16px] font-geist text-text"
          />
        </View>
      </View>

      <Pressable onPress={handleForgotPassword} className="mt-4 active:opacity-70">
        <Text className="text-[13px] font-geist-medium text-accent">Forgot password?</Text>
      </Pressable>

      <Pressable
        onPress={() => router.replace('/onboarding/sign-up')}
        className="mt-4 items-center active:opacity-70"
      >
        <Text className="text-[14px] font-geist-medium text-text3">
          Don't have an account? <Text className="text-accent">Create one</Text>
        </Text>
      </Pressable>
    </StepShell>
  );
}
