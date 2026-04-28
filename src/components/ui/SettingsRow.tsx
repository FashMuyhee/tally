import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { useTheme } from '@/lib';
import { Toggle } from '@/components/ui/Toggle';

interface SettingsRowProps {
  icon: React.ReactNode;
  label: string;
  value?: string;
  isToggle?: boolean;
  toggleValue?: boolean;
  onToggleChange?: (v: boolean) => void;
  onPress?: () => void;
  danger?: boolean;
  showChevron?: boolean;
  last?: boolean;
}

export function SettingsRow({
  icon,
  label,
  value,
  isToggle,
  toggleValue,
  onToggleChange,
  onPress,
  danger,
  showChevron = true,
  last = false,
}: SettingsRowProps) {
  const { tk } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 13,
        paddingHorizontal: 16,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: tk.border,
        backgroundColor: pressed && !isToggle ? tk.surface2 : 'transparent',
      })}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          backgroundColor: tk.surface2,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
        }}
      >
        {icon}
      </View>
      <Text
        style={{
          flex: 1,
          fontSize: 15,
          fontFamily: 'Geist-Regular',
          color: danger ? tk.neg : tk.text,
        }}
      >
        {label}
      </Text>
      {isToggle ? (
        <Toggle value={!!toggleValue} onValueChange={onToggleChange ?? (() => {})} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          {value && (
            <Text style={{ fontSize: 13, fontFamily: 'Geist-Regular', color: tk.text3 }}>
              {value}
            </Text>
          )}
          {showChevron && !danger && (
            <ChevronRight size={16} color={tk.text3} strokeWidth={2} />
          )}
        </View>
      )}
    </Pressable>
  );
}
