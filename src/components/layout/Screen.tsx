import React from 'react';
import { ScrollView, View, ViewStyle } from 'react-native';
import { StyledSafeAreaView } from './StyledSafeAreaView';

interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  padBottom?: number;
  edges?: Array<'top' | 'bottom' | 'left' | 'right'>;
}

/**
 * Standard screen wrapper component that handles safe area insets and scrolling.
 * Used as the base layout for most screens in the app.
 */
export function Screen({
  children,
  scroll = true,
  style,
  contentStyle,
  padBottom = 100,
  edges = ['top', 'left', 'right'],
}: ScreenProps) {
  const content = scroll ? (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[{ paddingBottom: padBottom }, contentStyle]}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
  );

  return (
    <StyledSafeAreaView
      edges={edges}
      className="flex-1 bg-bg"
    >
      {content}
    </StyledSafeAreaView>
  );
}
