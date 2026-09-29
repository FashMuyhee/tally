import React from 'react';
import { RefreshControlProps, ScrollView, View, ViewStyle } from 'react-native';
import { StyledSafeAreaView } from './StyledSafeAreaView';

type Edge = 'top' | 'bottom' | 'left' | 'right';

interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  padBottom?: number;
  edges?: Edge[];
  /** When true, strips the 'top' safe-area edge on Android.
   *  Pass this on modal screens so the OS sheet handle area isn't double-inset. */
  noTopEdgeAndroid?: boolean;
  /** A `<RefreshControl>` for pull to refresh. Only applies when `scroll` is on. */
  refreshControl?: React.ReactElement<RefreshControlProps>;
}

/** Standard screen wrapper handling safe area insets and optional scroll. */
export function Screen({
  children,
  scroll = true,
  style,
  contentStyle,
  padBottom = 100,
  edges,
  noTopEdgeAndroid = false,
  refreshControl,
}: ScreenProps) {
  const resolvedEdges: Edge[] = edges ?? ['top', 'left', 'right'];

  const content = scroll ? (
    <ScrollView
      showsVerticalScrollIndicator={false}
      className="bg-bg h-screen"
      contentContainerStyle={[{ paddingBottom: padBottom }, contentStyle]}
      refreshControl={refreshControl}
    >
      {children}
    </ScrollView>
  ) : (
    <View className="bg-bg h-full">{children}</View>
  );

  return (
    <StyledSafeAreaView
      edges={resolvedEdges}
      noTopEdgeAndroid={noTopEdgeAndroid}
      className="flex-1 bg-bg"
      style={style}
    >
      {content}
    </StyledSafeAreaView>
  );
}
