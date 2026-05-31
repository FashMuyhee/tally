import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { TextInput } from 'react-native';
import { toast } from 'sonner-native';
import { signIn, sendPasswordResetEmail, haptics } from '@/lib';

export function useSignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const passwordRef = useRef<TextInput>(null);

  async function handleSignIn() {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      toast.error('Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      await signIn(trimmedEmail, password);
      haptics.tap();
      // Navigate to the root guard which evaluates auth state and redirects correctly
      router.replace('/');
    } catch (e: any) {
      const msg =
        e?.code === 'auth/invalid-credential' || e?.code === 'auth/wrong-password'
          ? 'Incorrect email or password.'
          : e?.code === 'auth/user-not-found'
            ? 'No account found with this email.'
            : (e?.message ?? 'Sign in failed. Please try again.');
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      toast.error('Enter your email above first, then tap Forgot password.');
      return;
    }
    try {
      await sendPasswordResetEmail(trimmedEmail);
      toast.success(`Reset link sent to ${trimmedEmail}.`);
    } catch {
      toast.error('Could not send reset email. Please try again.');
    }
  }

  return {
    email,
    setEmail,
    password,
    setPassword,
    loading,
    passwordRef,
    handleSignIn,
    handleForgotPassword,
  };
}
