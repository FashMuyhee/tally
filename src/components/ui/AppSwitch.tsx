import React from 'react';
import { Platform, Switch } from 'react-native';
import { haptics, useTheme } from '@/lib';

interface AppSwitchProps {
  value: boolean;
  onValueChange: (v: boolean) => void;
  disabled?: boolean;
}

/**
 * Cross-platform switch component.
 * iOS: uses React Native's built-in Switch (native UISwitch).
 * Android: uses @expo/ui's Jetpack Compose Switch for Material 3 fidelity.
 */
export function AppSwitch({ value, onValueChange, disabled }: AppSwitchProps) {
  const { tk } = useTheme();

  if (Platform.OS === 'android') {
    // Lazy import — avoids bundling JC host on iOS where it's unavailable.
    const { Host, Switch: JCSwitch } = require('@expo/ui/jetpack-compose') as {
      Host: React.ComponentType<{ style?: object; children: React.ReactNode }>;
      Switch: React.ComponentType<{
        value: boolean;
        onCheckedChange: (v: boolean) => void;
        disabled?: boolean;
        colors?: {
          checkedTrackColor?: string;
          checkedThumbColor?: string;
          uncheckedTrackColor?: string;
          uncheckedThumbColor?: string;
        };
      }>;
    };

    return (
      <Host style={{ height: 32, width: 52 }}>
        <JCSwitch
          value={value}
          onCheckedChange={() => {
            haptics.tap();
            onValueChange(!value);
          }}
          disabled={disabled}
          colors={{
            checkedTrackColor: tk.accent,
            checkedThumbColor: tk.accentText,
            uncheckedTrackColor: tk.surface3,
            uncheckedThumbColor: tk.text2,
          }}
        />
      </Host>
    );
  }

  // iOS — native UISwitch
  return (
    <Switch
      value={value}
      onValueChange={() => {
        haptics.tap();
        onValueChange(!value);
      }}
      disabled={disabled}
      trackColor={{ false: tk.surface3, true: tk.accent }}
      thumbColor={tk.accentText}
      ios_backgroundColor={tk.surface3}
    />
  );
}
