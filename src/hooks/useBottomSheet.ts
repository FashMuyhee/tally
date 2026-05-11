import { useState, useEffect, useCallback } from 'react';
import { BackHandler, Dimensions } from 'react-native';
import { useSharedValue, withTiming, useAnimatedStyle } from 'react-native-reanimated';
import { runOnJS } from 'react-native-worklets';

const SCREEN_HEIGHT = Dimensions.get('screen').height;

/**
 * Reusable animation logic for custom bottom sheets using Reanimated.
 * Handles the slide-up animation, backdrop fade, and Android back button dismissal.
 *
 * @param visible - Controls whether the sheet should be visible.
 * @param onClose - Callback invoked when the sheet finishes dismissing.
 * @param animMs - Duration of the animation in milliseconds. Default is 250.
 * @param hiddenTranslateY - The translateY value when the sheet is completely hidden. Defaults to screen height.
 *
 * @returns An object containing:
 * - `mounted`: Boolean indicating if the sheet should be rendered in the DOM.
 * - `dismiss`: A function to trigger the dismiss animation manually (accepts an optional callback).
 * - `sheetStyle`: Reanimated style object to apply to the sliding sheet view.
 * - `backdropStyle`: Reanimated style object to apply to the backdrop view.
 */
export function useBottomSheet(
  visible: boolean,
  onClose: () => void,
  animMs: number = 250,
  hiddenTranslateY: number = SCREEN_HEIGHT,
) {
  const translateY = useSharedValue(hiddenTranslateY);
  const backdropOpacity = useSharedValue(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      translateY.value = withTiming(0, { duration: animMs });
      backdropOpacity.value = withTiming(1, { duration: animMs });
    }
  }, [visible, animMs, translateY, backdropOpacity]);

  const dismiss = useCallback(
    (cb?: () => void) => {
      translateY.value = withTiming(hiddenTranslateY, { duration: animMs });
      backdropOpacity.value = withTiming(0, { duration: animMs }, () => {
        runOnJS(setMounted)(false);
        runOnJS(cb || onClose)();
      });
    },
    [animMs, hiddenTranslateY, onClose, translateY, backdropOpacity],
  );

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      dismiss();
      return true;
    });
    return () => sub.remove();
  }, [visible, dismiss]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  return { mounted, dismiss, sheetStyle, backdropStyle };
}
