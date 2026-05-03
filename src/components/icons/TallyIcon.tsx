import React from 'react';
import { View } from 'react-native';
import LogoLight from '../../../assets/logo.svg';

interface TallyIconProps {
  size?: number;
}

export function TallyIcon({ size = 56 }: TallyIconProps) {
  return (
    <View
      className="bg-text items-center justify-center"
      style={{
        width: size,
        height: size,
        borderRadius: 10,
      }}
    >
      <LogoLight width={56} height={56} />
    </View>
  );
}
