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

  /** Error / warning — validation fail, budget alert */
  error: () => guard(() => Presets.System.notificationError()),
};
