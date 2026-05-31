import { router } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { AuthInput, AuthShell } from '@/features/onboarding/components';
import { useSignIn } from '@/features/onboarding/hooks';

export default function SignIn() {
  const {
    email,
    setEmail,
    password,
    setPassword,
    loading,
    passwordRef,
    handleSignIn,
    handleForgotPassword,
  } = useSignIn();

  return (
    <AuthShell
      ctaLabel={loading ? 'Signing in…' : 'Sign in →'}
      onCta={handleSignIn}
      ctaDisabled={loading}
      showBack
    >
      <View className="pt-4">
        <Text className="text-[32px] font-geist-bold text-text tracking-[-1px] mb-2">
          Welcome back.
        </Text>
        <Text className="text-[15px] font-geist text-text2 mb-8 leading-[22px]">
          Sign in to your account to access your data.
        </Text>

        <View className="gap-4">
          <AuthInput
            label="Email"
            autoFocus
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
          <AuthInput
            ref={passwordRef}
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Your password"
            secureTextEntry
            returnKeyType="done"
            onSubmitEditing={handleSignIn}
          />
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
      </View>
    </AuthShell>
  );
}
