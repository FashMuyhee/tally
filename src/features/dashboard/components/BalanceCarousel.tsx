import { format, getDaysInMonth, subMonths } from 'date-fns';
import {
  ArrowDownRightIcon as ArrowDownRight,
  ArrowUpRightIcon as ArrowUpRight,
  CalendarDaysIcon as CalendarDays,
  MinusIcon as Minus,
  TrendingDownIcon as TrendingDown,
  TrendingUpIcon as TrendingUp,
} from 'lucide-nativewind';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  interpolate,
  SharedValue,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated';
import { formatMoney, haptics } from '@/lib';
import { useAppStore } from '@/stores';
import type { MonthToDate } from '../hooks/useDashboardData';
import { BalanceCard, BalancePage } from './BalanceCard';
import { InverseTokens, useInverseTokens } from './inverse';

interface Props {
  income: number;
  spent: number;
  incomeCount: number;
  expenseCount: number;
  currentDatedSpent: number;
  /** Shortfall carried in from earlier months, ≤ 0. */
  carried: number;
  dayOfMonth: number;
  lastMonth: MonthToDate | null;
  lastMonthLabel: string;
  symbol: string;
  decimals: number;
  replayKey: number;
}

/**
 * The month's cash flow on one card with three faces — net, money in, money
 * out — swiped between, or stepped through by tapping the dots.
 *
 * "Total balance" used to lead here, but the app has never known a bank
 * balance: the figure was this month's income minus spending, labelled as
 * something it was not. Net this month is what it always measured.
 */
export function BalanceCarousel({
  income,
  spent,
  incomeCount,
  expenseCount,
  currentDatedSpent,
  carried,
  dayOfMonth,
  lastMonth,
  lastMonthLabel,
  symbol,
  decimals,
  replayKey,
}: Props) {
  const inv = useInverseTokens();
  const hidden = useAppStore((s) => s.hideBalances);
  const setHideBalances = useAppStore((s) => s.setHideBalances);

  const { width: windowWidth } = useWindowDimensions();
  const [width, setWidth] = useState(windowWidth - 32);
  const [pageIndex, setPageIndex] = useState(0);
  const pageRef = useRef(0);

  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollX = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollX.value = e.contentOffset.x;
  });

  const pages = useMemo(
    () =>
      buildPages({
        income,
        spent,
        incomeCount,
        expenseCount,
        currentDatedSpent,
        carried,
        dayOfMonth,
        lastMonth,
        lastMonthLabel,
        symbol,
        hidden,
        inv,
      }),
    [
      income,
      spent,
      incomeCount,
      expenseCount,
      currentDatedSpent,
      carried,
      dayOfMonth,
      lastMonth,
      lastMonthLabel,
      symbol,
      hidden,
      inv,
    ],
  );

  // One size for every face, chosen by the longest figure, so a swipe never
  // changes the size of the type.
  const longest = Math.max(...pages.map((p) => Math.abs(Math.round(p.amount)).toString().length));
  const base = width < 340 ? 34 : 40;
  const size = longest > 7 ? Math.round(base * 0.8) : longest > 6 ? Math.round(base * 0.9) : base;

  const goTo = useCallback(
    (index: number) => {
      const next = (index + pages.length) % pages.length;
      // Recorded up front: a programmatic scroll is not guaranteed a momentum
      // event on every platform, and the tap has already given its haptic.
      pageRef.current = next;
      setPageIndex(next);
      scrollRef.current?.scrollTo({ x: next * width, animated: true });
    },
    [pages.length, scrollRef, width],
  );

  const settle = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const index = Math.round(e.nativeEvent.contentOffset.x / width);
      if (index !== pageRef.current) {
        pageRef.current = index;
        setPageIndex(index);
        haptics.tap();
      }
    },
    [width],
  );

  const toggleHidden = useCallback(
    () => setHideBalances(!useAppStore.getState().hideBalances),
    [setHideBalances],
  );
  const adjust = useCallback((dir: 1 | -1) => goTo(pageRef.current + dir), [goTo]);

  // A new width (rotation, split view, a first layout that differs from the
  // window-based guess) leaves the offset on the old page grid, showing a
  // sliver of the neighbouring page. Re-snap to the page we were on.
  useEffect(() => {
    scrollRef.current?.scrollTo({ x: pageRef.current * width, animated: false });
  }, [width, scrollRef]);

  function onLayout(e: LayoutChangeEvent) {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w !== width) setWidth(w);
  }

  // Deliberately not a tap target as a whole: a pull to refresh that starts
  // on the card carries the card along under the finger, so the release lands
  // inside it and reads as a tap. Stepping through by tap lives on the dots.
  return (
    <View className="rounded-[28px] bg-text overflow-hidden" onLayout={onLayout}>
      <Rings scrollX={scrollX} width={width} pages={pages.length} inv={inv} />

      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={settle}
      >
        {pages.map((page, i) => (
          <BalanceCard
            key={page.key}
            page={page}
            index={i}
            width={width}
            scrollX={scrollX}
            inv={inv}
            hidden={hidden}
            isActive={i === pageIndex}
            symbol={symbol}
            decimals={decimals}
            size={size}
            replayKey={replayKey}
            onToggleHidden={toggleHidden}
            onAdjust={adjust}
          />
        ))}
      </Animated.ScrollView>

      {/* Screen readers page with the adjustable figure instead, so the dots
          stay out of the accessibility tree. */}
      <Pressable
        onPress={() => {
          haptics.tap();
          goTo(pageRef.current + 1);
        }}
        hitSlop={{ top: 14, bottom: 14, left: 12, right: 16 }}
        className="absolute top-[26px] right-6 flex-row gap-[5px]"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {pages.map((page, i) => (
          <Dot key={page.key} index={i} scrollX={scrollX} width={width} color={inv.text} />
        ))}
      </Pressable>
    </View>
  );
}

/** The active dot stretches into a pill; the stretch tracks the finger, not the settled page. */
function Dot({
  index,
  scrollX,
  width,
  color,
}: {
  index: number;
  scrollX: SharedValue<number>;
  width: number;
  color: string;
}) {
  const style = useAnimatedStyle(() => {
    const t = interpolate(
      scrollX.value,
      [(index - 1) * width, index * width, (index + 1) * width],
      [0, 1, 0],
      'clamp',
    );
    return { width: 6 + t * 12, opacity: 0.28 + t * 0.62 };
  });

  return <Animated.View style={[{ height: 6, borderRadius: 3, backgroundColor: color }, style]} />;
}

/** Decorative rings that drift slower than the pages — the parallax layer. */
function Rings({
  scrollX,
  width,
  pages,
  inv,
}: {
  scrollX: SharedValue<number>;
  width: number;
  pages: number;
  inv: InverseTokens;
}) {
  const reduceMotion = useReducedMotion();
  const drift = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: reduceMotion
          ? 0
          : interpolate(scrollX.value, [0, (pages - 1) * width], [0, -width * 0.22], 'clamp'),
      },
    ],
  }));

  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, right: 0 }, drift]}>
      {[220, 172, 124].map((size) => (
        <View
          key={size}
          style={{
            position: 'absolute',
            right: -size / 3,
            top: -size / 3,
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: 1,
            borderColor: inv.accentSoft,
          }}
        />
      ))}
    </Animated.View>
  );
}

interface PageInput {
  income: number;
  spent: number;
  incomeCount: number;
  expenseCount: number;
  currentDatedSpent: number;
  carried: number;
  dayOfMonth: number;
  lastMonth: MonthToDate | null;
  lastMonthLabel: string;
  symbol: string;
  hidden: boolean;
  inv: InverseTokens;
}

function buildPages({
  income,
  spent,
  incomeCount,
  expenseCount,
  currentDatedSpent,
  carried,
  dayOfMonth,
  lastMonth,
  lastMonthLabel,
  symbol,
  hidden,
  inv,
}: PageInput): BalancePage[] {
  const net = income - spent + carried;
  const short = (n: number) => formatMoney(n, symbol, true);

  // "By 29 Aug" — clamped, so the 31st of March compares against the 28th of February.
  const prev = subMonths(new Date(), 1);
  const compareDay = Math.min(dayOfMonth, getDaysInMonth(prev));
  const byLabel = `By ${format(new Date(prev.getFullYear(), prev.getMonth(), compareDay), 'd MMM')}`;
  const since = `this point in ${lastMonthLabel}`;

  // Calm, not alarming: a negative month is common early on, before payday,
  // so it gets the soft negative tone and a plain sentence, never red digits.
  // A carried shortfall leads: without it the figure looks larger than the
  // money in the footer can explain.
  const netChip: BalancePage['chip'] =
    carried < 0
      ? {
          tone: 'warn',
          icon: ArrowDownRight,
          text: hidden
            ? `After ${lastMonthLabel}'s shortfall`
            : `After ${short(-carried)} short from ${lastMonthLabel}`,
        }
      : net < 0
        ? {
            tone: 'neg',
            icon: TrendingDown,
            text: hidden ? 'More went out than came in' : `${short(-net)} more out than in`,
          }
        : net > 0
          ? {
              tone: 'pos',
              icon: TrendingUp,
              text: `You kept ${Math.round((net / income) * 100)}% of what came in`,
            }
          : {
              tone: 'muted',
              icon: Minus,
              text: income > 0 ? 'Assigned income fully spent' : 'Nothing assigned yet',
            };

  let inChip: BalancePage['chip'];
  if (income === 0) {
    inChip = { cta: 'income' };
  } else if (!lastMonth || lastMonth.income === 0) {
    inChip = {
      tone: 'muted',
      icon: CalendarDays,
      text: `${incomeCount} ${incomeCount === 1 ? 'payment' : 'payments'} so far`,
    };
  } else {
    const diff = income - lastMonth.income;
    inChip =
      diff === 0
        ? { tone: 'muted', icon: Minus, text: `Level with ${since}` }
        : {
            tone: diff > 0 ? 'pos' : 'muted',
            icon: diff > 0 ? ArrowUpRight : ArrowDownRight,
            text: hidden
              ? `${diff > 0 ? 'More' : 'Less'} than ${since}`
              : `${short(Math.abs(diff))} ${diff > 0 ? 'more' : 'less'} than ${since}`,
          };
  }

  const dailyAverage = dayOfMonth > 0 ? currentDatedSpent / dayOfMonth : 0;
  let outChip: BalancePage['chip'];
  if (!lastMonth || lastMonth.spent === 0 || spent === 0) {
    // The daily average is already in the footer; without a month to compare
    // against, the count is the one thing not said elsewhere.
    outChip = {
      tone: 'muted',
      icon: CalendarDays,
      text: `${expenseCount} ${expenseCount === 1 ? 'payment' : 'payments'} so far`,
    };
  } else {
    const pct = Math.round(((spent - lastMonth.spent) / lastMonth.spent) * 100);
    // Spending more is a heads-up, not an error: warn, never neg.
    outChip =
      pct === 0
        ? { tone: 'muted', icon: Minus, text: `Level with ${since}` }
        : {
            tone: pct > 0 ? 'warn' : 'pos',
            icon: pct > 0 ? ArrowUpRight : ArrowDownRight,
            text: `${Math.abs(pct)}% ${pct > 0 ? 'more' : 'less'} than ${since}`,
          };
  }

  return [
    {
      key: 'net',
      label: 'Money left this month',
      amount: net,
      showPlus: true,
      chip: netChip,
      footer: [
        { label: 'Money in', value: income, dot: inv.pos },
        { label: 'Money out', value: spent, dot: inv.accent },
      ],
      split: { income, spent },
    },
    {
      key: 'in',
      label: 'Money in',
      amount: income,
      showPlus: false,
      chip: inChip,
      footer: [
        { label: byLabel, value: lastMonth ? lastMonth.income : null },
        { label: 'Payments', value: null, text: String(incomeCount) },
      ],
    },
    {
      key: 'out',
      label: 'Money out',
      amount: spent,
      showPlus: false,
      chip: outChip,
      footer: [
        { label: 'Daily average', value: dailyAverage },
        { label: byLabel, value: lastMonth ? lastMonth.spent : null },
      ],
    },
  ];
}
