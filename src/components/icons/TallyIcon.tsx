import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../../lib/theme';

interface TallyIconProps {
  size?: number;
}

export function TallyIcon({ size = 56 }: TallyIconProps) {
  const { tk } = useTheme();
  const radius = Math.round(size * 0.32);

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        backgroundColor: tk.text,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text
        style={{
          color: tk.bg,
          fontSize: size * 0.43,
          fontFamily: 'Geist-Bold',
          letterSpacing: -1,
          lineHeight: size * 0.5,
        }}
      >
        t.
      </Text>
    </View>
  );
}
