import { CheckIcon as Check } from 'lucide-nativewind';
import React, { useEffect } from 'react';
import { BackHandler, Modal, Text, View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { Progress } from '@/components/ui';
import { useTheme } from '@/lib';

export type ResetPhase = 'reading' | 'deleting' | 'restoring' | 'done';

const ROWS = 4;
/** How far into a phase the last row starts moving, and how long each one takes. */
const STAGGER = 0.6 / ROWS;
const SPAN = 0.4;

/**
 * One placeholder row. Sweeps out to the left while the account is being
 * deleted, then settles back in, accent-tinted, as the defaults are written.
 * Owns its own hooks so the parent never calls them inside a map.
 */
function SweepRow({ index, t }: { index: number; t: SharedValue<number> }) {
  const { tk } = useTheme();
  const outStart = index * STAGGER;
  const inStart = 1 + index * STAGGER;

  const rowStyle = useAnimatedStyle(() => {
    const outP = interpolate(t.value, [outStart, outStart + SPAN], [0, 1], Extrapolation.CLAMP);
    const inP = interpolate(t.value, [inStart, inStart + SPAN], [0, 1], Extrapolation.CLAMP);
    const restoring = t.value >= 1;

    return {
      opacity: restoring ? inP : 1 - outP,
      transform: [
        { translateX: restoring ? 0 : -90 * outP },
        { translateY: restoring ? (1 - inP) * 16 : 0 },
        { scale: restoring ? 0.96 + 0.04 * inP : 1 - 0.05 * outP },
      ],
    };
  });

  const chipStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(t.value, [1, 1.6], [tk.surface2, tk.accentSoft]),
  }));

  return (
    <Animated.View
      style={rowStyle}
      className="flex-row items-center gap-3 mb-2 px-4 py-3 rounded-[14px] bg-surface border border-border"
    >
      <Animated.View className="w-8 h-8 rounded-[10px]" style={chipStyle} />
      <View className="flex-1 gap-[6px]">
        <View
          className="h-[7px] rounded-full bg-surface3"
          style={{ width: `${58 + index * 5}%` }}
        />
        <View
          className="h-[6px] rounded-full bg-surface2"
          style={{ width: `${34 + index * 4}%` }}
        />
      </View>
    </Animated.View>
  );
}

const COPY: Record<ResetPhase, { title: string; detail: string }> = {
  reading: { title: 'Reading your data', detail: 'Working out what needs to go.' },
  deleting: { title: 'Clearing your data', detail: '' },
  restoring: { title: 'Restoring defaults', detail: 'Putting your default categories back.' },
  done: { title: 'All clear', detail: 'Your account is back to a clean slate.' },
};

const BAR: Record<ResetPhase, number> = {
  reading: 0.04,
  deleting: 0,
  restoring: 0.92,
  done: 1,
};

interface Props {
  visible: boolean;
  phase: ResetPhase;
  /** 0 to 1 across the delete phase. */
  progress: number;
  deleted: number;
  total: number;
}

/**
 * Full-screen cover for the reset. Deliberately not interactive: the operation
 * destroys data in chunks and cannot be safely interrupted part-way, so there
 * is nothing to tap and the Android back button is swallowed. What it does
 * offer is an honest account of where the work has got to.
 */
export function ResetOverlay({ visible, phase, progress, deleted, total }: Props) {
  const { tk } = useTheme();
  const t = useSharedValue(0);
  const checkScale = useSharedValue(0);

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [visible]);

  useEffect(() => {
    let target = 0;
    if (phase === 'deleting') target = Math.min(Math.max(progress, 0), 1);
    else if (phase === 'restoring') target = 1.7;
    else if (phase === 'done') target = 2;
    t.value = withTiming(target, { duration: 450, easing: Easing.out(Easing.cubic) });
  }, [phase, progress, t]);

  useEffect(() => {
    checkScale.value =
      phase === 'done'
        ? withDelay(140, withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) }))
        : 0;
  }, [phase, checkScale]);

  const checkStyle = useAnimatedStyle(() => ({
    opacity: checkScale.value,
    transform: [{ scale: 0.8 + 0.2 * checkScale.value }],
  }));

  if (!visible) return null;

  const copy = COPY[phase];
  const detail =
    phase === 'deleting' && total > 0 ? `Removing ${deleted} of ${total} items` : copy.detail;
  const barValue = phase === 'deleting' ? 0.05 + progress * 0.82 : BAR[phase];

  return (
    <Modal visible statusBarTranslucent animationType="fade">
      <View className="flex-1 bg-bg px-8 justify-center">
        <View>
          {Array.from({ length: ROWS }).map((_, i) => (
            <SweepRow key={i} index={i} t={t} />
          ))}
        </View>

        <View className="items-center mt-10">
          <View className="h-12 items-center justify-center">
            {phase === 'done' && (
              <Animated.View
                style={checkStyle}
                className="w-12 h-12 rounded-full bg-pos-soft items-center justify-center"
              >
                <Check size={24} color={tk.pos} strokeWidth={2.5} />
              </Animated.View>
            )}
          </View>

          <Text className="text-[22px] font-geist-bold text-text tracking-[-0.6px] mt-2 text-center">
            {copy.title}
          </Text>
          <Text className="text-[13.5px] font-geist text-text3 mt-2 text-center leading-[20px]">
            {detail}
          </Text>
        </View>

        <View className="mt-10">
          <Progress value={barValue} height={6} radius={3} />
        </View>
      </View>
    </Modal>
  );
}
