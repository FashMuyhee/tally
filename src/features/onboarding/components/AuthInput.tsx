import React, { forwardRef, useState } from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';
import { useTheme } from '@/lib';

interface AuthInputProps extends TextInputProps {
  label: string;
}

export const AuthInput = forwardRef<TextInput, AuthInputProps>(
  ({ label, onFocus, onBlur, ...props }, ref) => {
    const { tk } = useTheme();
    const [focused, setFocused] = useState(false);

    return (
      <View className="gap-1.5">
        <Text className="text-[12px] font-geist-semibold text-text3 uppercase tracking-[0.6px]">
          {label}
        </Text>
        <TextInput
          ref={ref}
          cursorColor={tk.accent}
          selectionColor={tk.accent}
          placeholderTextColor="rgba(20,20,19,0.3)"
          className={`h-[52px] bg-surface rounded-2xl px-4 text-[16px] font-geist text-text border ${focused ? 'border-accent' : 'border-border2'}`}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...props}
        />
      </View>
    );
  },
);

AuthInput.displayName = 'AuthInput';
