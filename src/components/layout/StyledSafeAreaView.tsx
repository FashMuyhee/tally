import { cn } from '@/lib';
import { styled } from 'nativewind';
import React from 'react';
import { Platform } from 'react-native';
import { SafeAreaView, SafeAreaViewProps } from 'react-native-safe-area-context';

type Edge = 'top' | 'bottom' | 'left' | 'right';

/**
 * A Tailwind-compatible version of SafeAreaView from react-native-safe-area-context.
 * Enables the use of `className` for styling safe area boundaries.
 */
export const NWSafeAreaView = styled(SafeAreaView);

interface StyledSafeAreaViewProps extends SafeAreaViewProps {
  className?: string;
  /** When true, strips the 'top' edge on Android. Use for modal sheets where the
   *  OS already handles the top inset on iOS but not on Android. */
  noTopEdgeAndroid?: boolean;
}

/** SafeAreaView with NativeWind className support and optional modal-edge helper. */
export function StyledSafeAreaView({
  edges,
  noTopEdgeAndroid = false,
  children,
  ...rest
}: StyledSafeAreaViewProps) {
  const resolvedEdges: Edge[] = (() => {
    const base: Edge[] = (edges as Edge[]) ?? ['top', 'left', 'right'];
    if (noTopEdgeAndroid && Platform.OS === 'android') {
      return base.filter((e) => e !== 'top');
    }
    return base;
  })();

  return (
    <NWSafeAreaView edges={resolvedEdges} className={cn('flex-1 bg-bg', rest.className)} {...rest}>
      {children}
    </NWSafeAreaView>
  );
}
