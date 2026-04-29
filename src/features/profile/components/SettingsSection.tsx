import React from 'react';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card, SectionHeader } from '@/components/ui';

type Props = {
  title: string;
  delay?: number;
  children: React.ReactNode;
};

export function SettingsSection({ title, delay = 0, children }: Props) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(250)}>
      <SectionHeader title={title} />
      <Card padding={0}>{children}</Card>
    </Animated.View>
  );
}
