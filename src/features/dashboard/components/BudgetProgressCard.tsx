import { router } from 'expo-router';
import {
  CircleAlertIcon as CircleAlert,
  CircleCheckIcon as CircleCheck,
  ChevronRightIcon as ChevronRight,
  GaugeIcon as Gauge,
} from 'lucide-nativewind';
import React, { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Card, Money, PressableScale } from '@/components/ui';
import { UnbudgetedSpendingNote } from '@/features/budget/components';
import { formatMoney, haptics, TABULAR, useTheme } from '@/lib';
import { useAppStore } from '@/stores';

interface Props {
  spent: number;
  unbudgetedSpent: number;
  limit: number;
  monthElapsed: number;
  daysLeft: number;
  monthLabel: string;
  safePerDay: number;
  overBudgetNames: string[];
  budgetCount: number;
  symbol: string;
  replayKey: number;
}

const BAR = 10;
const FILL_SPRING = { damping: 17, stiffness: 95, mass: 1 };
const MARKER_SPRING = { damping: 16, stiffness: 140, mass: 0.8 };
const MASK = '••••';

type Status = 'over' | 'ahead' | 'onTrack';

/**
 * This month's budget, led by the outcome rather than the ratio.
 *
 * "₦45.1k of ₦40k" beside a solid red bar made the reader do the subtraction;
 * the headline now does it. The bar is scaled to whichever is larger, spend or
 * limit, so an overspend shows as a distinct segment past a notch instead of a
 * bar that is simply full. The track is two-tone — the part of the month that
 * has gone is darker — so "am I ahead of the month?" is a glance, not a sum.
 */
export function BudgetProgressCard({
  spent,
  unbudgetedSpent,
  limit,
  monthElapsed,
  daysLeft,
  monthLabel,
  safePerDay,
  overBudgetNames,
  budgetCount,
  symbol,
  replayKey,
}: Props) {
  const hidden = useAppStore((s) => s.hideBalances);

  function open() {
    haptics.tap();
    router.push('/budget' as never);
  }

  if (limit <= 0) {
    return (
      <PressableScale
        scaleTo={0.98}
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`No budget for ${monthLabel}. Set one to see what is safe to spend each day.`}
      >
        <Card padding={18}>
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text className="text-[15px] font-geist-semibold text-text mb-[2px]">
                No budget for {monthLabel}
              </Text>
              <Text className="text-[12.5px] font-geist text-text3">
                Set one to see what&rsquo;s safe to spend each day.
              </Text>
            </View>
            <ChevronRight size={16} className="text-text3" strokeWidth={2} />
          </View>
          {unbudgetedSpent > 0 && (
            <View className="mt-3">
              <UnbudgetedSpendingNote amount={unbudgetedSpent} />
            </View>
          )}
        </Card>
      </PressableScale>
    );
  }

  const isOver = spent > limit;
  const expected = limit * monthElapsed;
  const status: Status = isOver ? 'over' : spent > expected ? 'ahead' : 'onTrack';

  const scaleMax = Math.max(limit, spent);
  const limitPos = limit / scaleMax;
  const fillEnd = spent / scaleMax;
  // Kept off the very ends so the marker stays visible on the 1st and the 31st.
  const markerPos = Math.min(Math.max(expected / scaleMax, 0.02), 0.98);
  const monthPct = Math.round(monthElapsed * 100);

  const short = (n: number) => formatMoney(n, symbol, true);
  const statusLabel =
    status === 'over' ? 'Over budget' : status === 'ahead' ? 'Ahead of pace' : 'On track';

  const footer =
    overBudgetNames.length > 0
      ? `Over in ${overBudgetNames[0]}${overBudgetNames.length > 1 ? ` +${overBudgetNames.length - 1}` : ''}`
      : unbudgetedSpent > 0
        ? 'Spending outside your plan'
        : `${budgetCount} ${budgetCount === 1 ? 'category' : 'categories'} within limit`;

  const spoken = hidden
    ? `${monthLabel} budget, ${statusLabel}. Amounts hidden.`
    : `${monthLabel} budget. ${isOver ? `${short(spent - limit)} over` : `${short(limit - spent)} left`}. ` +
      `${short(spent)} spent of ${short(limit)} in the overall budget. ${statusLabel}.` +
      (unbudgetedSpent > 0
        ? ` ${short(unbudgetedSpent)} spent without a category budget, included in income left and overall budget progress.`
        : '');

  return (
    <PressableScale
      scaleTo={0.98}
      onPress={open}
      accessibilityRole="button"
      accessibilityLabel={`${spoken} ${monthPct} percent of the month has passed, ${daysLeft} ${
        daysLeft === 1 ? 'day' : 'days'
      } left. ${footer}.`}
      accessibilityHint="Opens budgets by category"
    >
      <Card padding={18} radius={24}>
        <View className="flex-row items-center justify-between">
          <Text className="text-[13px] font-geist-semibold text-text2">{monthLabel} budget</Text>
          <Text className="text-[12.5px] font-geist text-text3" style={TABULAR}>
            {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left
          </Text>
        </View>

        <View className="flex-row items-center justify-between mt-[10px]">
          <Text
            className={`text-[26px] font-geist-bold tracking-[-0.8px] ${isOver ? 'text-neg' : 'text-text'}`}
            style={TABULAR}
          >
            {hidden ? (
              MASK
            ) : (
              <Money value={isOver ? spent - limit : limit - spent} symbol={symbol} short />
            )}{' '}
            <Text className="text-[17px] font-geist-semibold tracking-[-0.2px]">
              {isOver ? 'over' : 'left'}
            </Text>
          </Text>
          <StatusChip status={status} label={statusLabel} />
        </View>

        <Text
          className="text-[13px] font-geist text-text2 mt-[2px]"
          style={TABULAR}
          numberOfLines={1}
        >
          {hidden ? (
            `${MASK} spent of ${MASK}`
          ) : (
            <>
              <Money value={spent} symbol={symbol} short /> spent of{' '}
              <Money value={limit} symbol={symbol} short />
              {!isOver && safePerDay > 0 && (
                <>
                  {' · '}
                  <Money value={safePerDay} symbol={symbol} short /> a day
                </>
              )}
            </>
          )}
        </Text>

        <PaceTrack
          status={status}
          fillEnd={fillEnd}
          limitPos={limitPos}
          markerPos={markerPos}
          monthPct={monthPct}
          replayKey={replayKey}
        />

        {unbudgetedSpent > 0 && (
          <View className="mt-4">
            <UnbudgetedSpendingNote amount={unbudgetedSpent} />
          </View>
        )}

        <View className="flex-row items-center justify-between mt-4 pt-3 border-t border-border">
          <View className="flex-row items-center flex-1 pr-3 gap-2">
            <View
              className={`w-[6px] h-[6px] rounded-full ${overBudgetNames.length > 0 ? 'bg-neg' : unbudgetedSpent > 0 ? 'bg-warn' : 'bg-pos'}`}
            />
            <Text className="text-[12.5px] font-geist text-text2 shrink" numberOfLines={1}>
              {footer}
            </Text>
          </View>
          <View className="flex-row items-center">
            <Text className="text-[12.5px] font-geist-semibold text-accent">Categories</Text>
            <ChevronRight size={14} className="text-accent" strokeWidth={2.2} />
          </View>
        </View>
      </Card>
    </PressableScale>
  );
}

function StatusChip({ status, label }: { status: Status; label: string }) {
  const { tk } = useTheme();
  const tone =
    status === 'over'
      ? { fg: tk.neg, bg: tk.negSoft, Icon: CircleAlert }
      : status === 'ahead'
        ? { fg: tk.warn, bg: tk.warnSoft, Icon: Gauge }
        : { fg: tk.pos, bg: tk.posSoft, Icon: CircleCheck };

  return (
    <View
      className="h-[26px] px-[9px] rounded-full flex-row items-center gap-[5px]"
      style={{ backgroundColor: tone.bg }}
    >
      <tone.Icon size={13} color={tone.fg} strokeWidth={2.4} />
      <Text className="text-[12px] font-geist-semibold" style={{ color: tone.fg }}>
        {label}
      </Text>
    </View>
  );
}

interface TrackProps {
  status: Status;
  /** Right edge of spend, as a fraction of the bar. */
  fillEnd: number;
  /** Where the limit falls; below 1 only when overspent. */
  limitPos: number;
  /** Where spend "should" be by today, as a fraction of the bar. */
  markerPos: number;
  monthPct: number;
  replayKey: number;
}

/**
 * The bar, in three beats: spend springs in from zero, any overspend wipes in
 * past the limit notch, then the marker for today slides into place. Every
 * layer is positioned by translate, so none of it re-runs layout.
 */
function PaceTrack({ status, fillEnd, limitPos, markerPos, monthPct, replayKey }: TrackProps) {
  const { tk } = useTheme();
  const reduceMotion = useReducedMotion();
  const [width, setWidth] = useState(0);
  const [tagWidth, setTagWidth] = useState(0);

  const isOver = status === 'over';
  const baseEnd = Math.min(fillEnd, limitPos);

  const fill = useSharedValue(0);
  const overage = useSharedValue(0);
  const marker = useSharedValue(0);
  const markerIn = useSharedValue(0);
  const replayed = useRef<number | null>(null);

  useEffect(() => {
    if (!width) return;
    const replay = replayed.current !== replayKey;
    replayed.current = replayKey;

    if (reduceMotion) {
      fill.value = baseEnd;
      overage.value = isOver ? 1 : 0;
      marker.value = markerPos;
      markerIn.value = 1;
      return;
    }

    if (replay) {
      fill.value = 0;
      overage.value = 0;
      marker.value = 0;
      markerIn.value = 0;
    }
    const wait = (ms: number) => (replay ? ms : 0);
    fill.value = withDelay(wait(120), withSpring(baseEnd, FILL_SPRING));
    overage.value = withDelay(
      wait(560),
      withTiming(isOver ? 1 : 0, { duration: 420, easing: Easing.out(Easing.cubic) }),
    );
    marker.value = withDelay(wait(isOver ? 820 : 520), withSpring(markerPos, MARKER_SPRING));
    markerIn.value = withDelay(wait(isOver ? 820 : 520), withTiming(1, { duration: 260 }));
  }, [width, replayKey, reduceMotion, baseEnd, isOver, markerPos, fill, overage, marker, markerIn]);

  const overWidth = Math.max((1 - limitPos) * width - 2, 0);

  const elapsedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (marker.value - 1) * width }],
  }));
  const fillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (fill.value - 1) * width }],
  }));
  const overStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (overage.value - 1) * overWidth }],
  }));
  const markerStyle = useAnimatedStyle(() => ({
    opacity: markerIn.value,
    transform: [{ translateX: marker.value * width - 1 }],
  }));
  const tagStyle = useAnimatedStyle(() => {
    const x = Math.min(Math.max(marker.value * width - tagWidth / 2, 0), width - tagWidth);
    return { opacity: markerIn.value, transform: [{ translateX: x }] };
  });

  const fillColor = isOver ? tk.neg : status === 'ahead' ? tk.warn : tk.accent;

  return (
    <View
      className="mt-[30px]"
      style={{ height: BAR }}
      onLayout={(e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width))}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {/* Today's position, labelled — the bare tick it replaces was 2px of grey. */}
      <Animated.View
        style={[{ position: 'absolute', left: 0, top: -24 }, tagStyle]}
        onLayout={(e) => setTagWidth(Math.round(e.nativeEvent.layout.width))}
      >
        <Text className="text-[11px] font-geist-semibold text-text2" style={TABULAR}>
          Today · {monthPct}% of month
        </Text>
      </Animated.View>

      <View className="flex-1 rounded-full overflow-hidden bg-surface2">
        {width > 0 && (
          <>
            <Animated.View
              className="absolute top-0 bottom-0 left-0 bg-border2"
              style={[{ width }, elapsedStyle]}
            />
            <Animated.View
              style={[
                {
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: 0,
                  width,
                  borderRadius: BAR / 2,
                  backgroundColor: fillColor,
                  // Within the limit an overspend is still spend; the part past
                  // the notch is what carries the full colour.
                  opacity: isOver ? 0.42 : 1,
                },
                fillStyle,
              ]}
            />
            {isOver && overWidth > 0 && (
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: limitPos * width + 2,
                  width: overWidth,
                  overflow: 'hidden',
                }}
              >
                <Animated.View
                  style={[{ flex: 1, backgroundColor: tk.neg, borderRadius: BAR / 2 }, overStyle]}
                />
              </View>
            )}
          </>
        )}
      </View>

      {width > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              left: 0,
              top: -4,
              width: 2,
              height: BAR + 8,
              borderRadius: 1,
              backgroundColor: tk.text,
            },
            markerStyle,
          ]}
        />
      )}
    </View>
  );
}
