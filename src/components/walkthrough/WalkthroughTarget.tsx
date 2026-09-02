import React, { useCallback, useEffect, useRef } from 'react';
import { View, ViewProps } from 'react-native';
import { useWalkthroughRegistry } from './registry';

interface Props extends ViewProps {
  /** Matches WalkthroughStep.targetId. */
  id: string;
  children: React.ReactNode;
}

/**
 * Marks an element as the spotlight target for a walkthrough step. The provider
 * measures the registered view when its step becomes active, so the cutout lands
 * on the real element on every screen size instead of a hardcoded fraction.
 */
export function WalkthroughTarget({ id, children, ...rest }: Props) {
  const ref = useRef<View>(null);
  const { register, unregister } = useWalkthroughRegistry();

  const attach = useCallback(() => register(id, ref), [id, register]);

  useEffect(() => {
    attach();
    return () => unregister(id);
  }, [attach, id, unregister]);

  return (
    <View ref={ref} collapsable={false} onLayout={attach} {...rest}>
      {children}
    </View>
  );
}
