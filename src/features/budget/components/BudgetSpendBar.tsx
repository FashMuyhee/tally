import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

type Props = { value: number; tone?: 'normal' | 'warning' | 'over' };
export function BudgetSpendBar({ value, tone = 'normal' }: Props) {
  const [width, setWidth] = useState(0);
  const reduced = useReducedMotion();
  const progress = useSharedValue(0);
  const fraction = Number.isFinite(value) ? Math.max(0, Math.min(value, 1)) : 0;
  useEffect(() => {
    progress.value = reduced ? fraction : withTiming(fraction, { duration: 500 });
  }, [fraction, reduced, progress]);
  const fillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (progress.value - 1) * width }],
  }));
  return (
    <View
      className="h-[6px] rounded-full overflow-hidden bg-surface3"
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View
        className={`absolute inset-0 rounded-full ${tone === 'over' ? 'bg-neg' : tone === 'warning' ? 'bg-warn' : 'bg-accent'}`}
        style={fillStyle}
      />
    </View>
  );
}
