import { Presets } from 'react-native-pulsar';
import { useAppStore } from '@/stores';

/**
 * Thin wrapper around react-native-pulsar that respects the user's
 * "Enable haptics" preference from the store.
 */
function guard(fn: () => void) {
  if (useAppStore.getState().hapticsEnabled) {
    fn();
  }
}

export const haptics = {
  /** Light tap — numpad key presses, chip selections */
  tap: () => guard(() => Presets.System.impactLight()),

  /** Medium impact — category selection, toggle flip */
  select: () => guard(() => Presets.System.impactMedium()),

  /** Success notification — save transaction */
  success: () => guard(() => Presets.System.notificationSuccess()),

  /** Warning notification — a budget threshold crossed but not yet breached */
  warning: () => guard(() => Presets.System.notificationWarning()),

  /** Error — validation fail, over budget, destructive confirm */
  error: () => guard(() => Presets.System.notificationError()),
};
