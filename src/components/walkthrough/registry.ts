import { createContext, useContext, type RefObject } from 'react';
import type { View } from 'react-native';
import type { TargetRect } from './types';

export type TargetRef = RefObject<View | null>;

interface WalkthroughRegistry {
  register: (id: string, ref: TargetRef) => void;
  unregister: (id: string) => void;
}

const noop = () => {};

export const WalkthroughRegistryContext = createContext<WalkthroughRegistry>({
  register: noop,
  unregister: noop,
});

export function useWalkthroughRegistry() {
  return useContext(WalkthroughRegistryContext);
}

/**
 * Measures a registered view in window space. Resolves null when the view is
 * unmounted or reports a zero-sized frame, which is the provider's cue to fall
 * back to the step's static region.
 */
export function measureTarget(ref: TargetRef | undefined): Promise<TargetRect | null> {
  return new Promise((resolve) => {
    const node = ref?.current;
    if (!node) {
      resolve(null);
      return;
    }
    node.measureInWindow((x, y, width, height) => {
      resolve(width > 0 && height > 0 ? { x, y, width, height } : null);
    });
  });
}
