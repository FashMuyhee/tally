import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { TextInput } from 'react-native';
import { toast } from 'sonner-native';
import { signUp, haptics } from '@/lib';

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function useSignUp() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  async function handleSubmit() {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      toast.error('Please enter your full name.');
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      toast.error('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters.');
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
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return {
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
  };
}
