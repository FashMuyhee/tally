import { useAnimatedStyle } from 'react-native-reanimated';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';

/**
 * Lifts a bottom-anchored sheet so it rides on top of the keyboard.
 *
 * The custom sheets live inside a `statusBarTranslucent` Modal. React Native's
 * own KeyboardAvoidingView cannot see the keyboard there on Android (the window
 * is not resized edge-to-edge), so the sheet stayed put and the keyboard
 * covered its input. keyboard-controller follows the IME into Modal windows and
 * reports its height frame by frame, so the sheet moves with the keyboard
 * rather than jumping after it.
 *
 * `bottomPadding` is the sheet's own padding below its last control. That space
 * is for the home indicator, which the keyboard already covers, so it is taken
 * back while the keyboard is up — otherwise it stacks on top of the keyboard's
 * height and opens a gap. Pair this with a surface-coloured extension below the
 * sheet (the sheets render one behind the keyboard) so whatever the keyboard reports above its
 * keys, such as the iOS 26 floating Done bar, never shows the backdrop through.
 */
export function useKeyboardLift(bottomPadding = 0) {
  const { height, progress } = useReanimatedKeyboardAnimation();
  return useAnimatedStyle(() => ({
    transform: [{ translateY: height.value + bottomPadding * progress.value }],
  }));
}
