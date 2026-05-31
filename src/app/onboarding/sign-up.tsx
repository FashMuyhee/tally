import { router } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { AuthInput, StepShell } from '@/features/onboarding/components';
import { useSignUp } from '@/features/onboarding/hooks';

export default function SignUp() {
  const {
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    loading,
    emailRef,
    passwordRef,
    handleSubmit,
  } = useSignUp();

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
        <AuthInput
          label="Full name"
          autoFocus
          value={name}
          onChangeText={setName}
          placeholder="Your name"
          returnKeyType="next"
          onSubmitEditing={() => emailRef.current?.focus()}
        />
        <AuthInput
          ref={emailRef}
          label="Email"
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
          placeholder="Min. 8 characters"
          secureTextEntry
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
        />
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
