import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '@/lib';

interface TallyIconProps {
  size?: number;
}

export function TallyIcon({ size = 56 }: TallyIconProps) {
  const { tk } = useTheme();
  const radius = Math.round(size * 0.32);

  return (
    <View
      className="bg-text items-center justify-center"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
      }}
    >
      <Text
        className="text-bg font-geist-bold -tracking-[1px]"
        style={{
          fontSize: size * 0.43,
          lineHeight: size * 0.5,
        }}
      >
        t.
      </Text>
    </View>
  );
}
