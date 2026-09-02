import React, { useEffect } from 'react';
import { FlatList, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useWelcomeSlider } from '../hooks/useWelcomeSlider';

// ─── Slide illustrations ──────────────────────────────────────────────────────

function Slide1Illustration() {
  return (
    <View className="flex-1 items-center justify-center relative">
      <View className="absolute w-[190px] h-[190px] rounded-full bg-accent-soft" />

      <Animated.View
        entering={FadeInDown.delay(100).duration(400)}
        className="absolute top-[8%] left-[4%] bg-surface rounded-2xl p-3.5 border border-border min-w-[155px]"
      >
        <Text className="text-[11px] font-geist-medium text-text3">Groceries</Text>
        <Text className="text-[17px] font-geist-mono-bold text-text mt-[2px] tracking-[-1px]">
          ₦14,200
        </Text>
        <View className="h-1 bg-surface3 rounded-full mt-2">
          <View className="h-1 w-[72%] bg-accent-soft rounded-full" />
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(250).duration(400)}
        className="absolute bottom-[10%] right-[2%] bg-surface rounded-2xl p-3.5 border border-border min-w-[155px]"
      >
        <Text className="text-[11px] font-geist-medium text-text3">Saved this month</Text>
        <Text className="text-[17px] font-geist-mono-bold text-pos mt-[2px] tracking-[-1px]">
          +₦84,300
        </Text>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(400).duration(300)}
        className="w-[52px] h-[52px] rounded-full bg-accent items-center justify-center"
      >
        <Text className="text-[22px] text-accent-text font-geist-mono-bold">₦</Text>
      </Animated.View>
    </View>
  );
}

function Slide2Illustration() {
  return (
    <View className="flex-1 items-center justify-center gap-4">
      <Animated.View
        entering={FadeIn.delay(100).duration(400)}
        className="w-[72px] h-[72px] rounded-[22px] bg-accent-soft items-center justify-center mb-2"
      >
        <Text className="text-[34px]">☁️</Text>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(200).duration(350)}
        className="flex-row items-center gap-3 bg-surface border border-border rounded-2xl px-4 py-3 w-full max-w-[260px]"
      >
        <View className="w-8 h-8 rounded-xl bg-surface3 items-center justify-center">
          <Text className="text-[16px]">🔐</Text>
        </View>
        <View className="flex-1">
          <Text className="text-[13px] font-geist-semibold text-text">Secure account</Text>
          <Text className="text-[11px] font-geist text-text3">Email + password protected</Text>
        </View>
        <View className="w-5 h-5 rounded-full bg-pos-soft items-center justify-center">
          <Text className="text-[10px] text-pos">✓</Text>
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(320).duration(350)}
        className="flex-row items-center gap-3 bg-surface border border-border rounded-2xl px-4 py-3 w-full max-w-[260px]"
      >
        <View className="w-8 h-8 rounded-xl bg-surface3 items-center justify-center">
          <Text className="text-[16px]">🔄</Text>
        </View>
        <View className="flex-1">
          <Text className="text-[13px] font-geist-semibold text-text">Cloud sync</Text>
          <Text className="text-[11px] font-geist text-text3">Access from any device</Text>
        </View>
        <View className="w-5 h-5 rounded-full bg-pos-soft items-center justify-center">
          <Text className="text-[10px] text-pos">✓</Text>
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(440).duration(300)}
        className="flex-row items-center gap-1.5 mt-1"
      >
        <View className="w-1.5 h-1.5 rounded-full bg-pos" />
        <Text className="text-[11px] font-geist text-text3">
          Private · Secure · Always with you
        </Text>
      </Animated.View>
    </View>
  );
}

const SLIDE3_BARS = [
  {
    label: 'Food',
    pct: 0.74,
    colorClass: 'bg-[#E8906A]',
    softClass: 'bg-[rgba(232,144,106,0.15)]',
  },
  {
    label: 'Transport',
    pct: 0.42,
    colorClass: 'bg-[#5B9CF6]',
    softClass: 'bg-[rgba(91,156,246,0.15)]',
  },
  {
    label: 'Bills',
    pct: 0.91,
    colorClass: 'bg-[#F06B8A]',
    softClass: 'bg-[rgba(240,107,138,0.15)]',
  },
  {
    label: 'Shopping',
    pct: 0.28,
    colorClass: 'bg-[#7AC97A]',
    softClass: 'bg-[rgba(122,201,122,0.15)]',
  },
];

/** One animated budget bar. Owning its own shared value keeps the hooks out of
 *  the parent's .map(), where hook order depended on the array's length. */
function BudgetBar({ bar, index }: { bar: (typeof SLIDE3_BARS)[number]; index: number }) {
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withTiming(bar.pct, { duration: 800 + index * 100 });
  }, [bar.pct, index, width]);

  const animStyle = useAnimatedStyle(() => ({
    width: `${width.value * 100}%`,
  }));

  return (
    <Animated.View entering={FadeInDown.delay(150 + index * 80).duration(300)}>
      <View className="flex-row items-center justify-between mb-1">
        <Text className="text-[11px] font-geist text-text2">{bar.label}</Text>
        <Text className="text-[11px] font-geist-mono-bold text-text3">
          {Math.round(bar.pct * 100)}%
        </Text>
      </View>
      <View className={`h-[6px] rounded-full w-full ${bar.softClass}`}>
        <Animated.View
          className={`h-[6px] rounded-full ${bar.pct >= 0.85 ? 'bg-warn' : bar.colorClass}`}
          style={animStyle}
        />
      </View>
    </Animated.View>
  );
}

function Slide3Illustration() {
  return (
    <View className="flex-1 items-center justify-center w-full px-2">
      <Animated.View
        entering={FadeIn.delay(80).duration(350)}
        className="bg-surface border border-border rounded-2xl p-4 w-full max-w-[280px] gap-3"
      >
        <View className="flex-row items-center justify-between mb-1">
          <Text className="text-[13px] font-geist-semibold text-text">Monthly budgets</Text>
          <View className="bg-warn-soft rounded-full px-2 py-0.5">
            <Text className="text-[10px] font-geist-semibold text-warn">1 alert</Text>
          </View>
        </View>

        {SLIDE3_BARS.map((bar, i) => (
          <BudgetBar key={bar.label} bar={bar} index={i} />
        ))}
      </Animated.View>
    </View>
  );
}

// ─── Slide data ───────────────────────────────────────────────────────────────

const SLIDES = [
  {
    id: 'track',
    title: 'Money,\nmade quiet.',
    subtitle:
      'Track every naira, set gentle limits, and watch your savings grow without the noise.',
    Illustration: Slide1Illustration,
  },
  {
    id: 'privacy',
    title: 'Private,\nsecure, synced.',
    subtitle: 'Your data lives in a secure cloud account. Access it from any device, anytime.',
    Illustration: Slide2Illustration,
  },
  {
    id: 'budgets',
    title: 'Budget\nsmarter.',
    subtitle: 'Set limits per category and get a heads-up before you overspend.',
    Illustration: Slide3Illustration,
  },
] as const;

// ─── Dot indicator ────────────────────────────────────────────────────────────

function Dot({ active }: { active: boolean }) {
  const width = useSharedValue(active ? 20 : 6);

  useEffect(() => {
    width.value = withTiming(active ? 20 : 6, { duration: 250 });
  }, [active]);

  const style = useAnimatedStyle(() => ({ width: width.value }));

  return (
    <Animated.View
      style={style}
      className={`h-[6px] rounded-full ${active ? 'bg-text' : 'bg-surface3'}`}
    />
  );
}

// Extended data: [cloneOfLast, ...SLIDES, cloneOfFirst] — enables seamless infinite loop
const EXTENDED_SLIDES = [
  { ...SLIDES[SLIDES.length - 1], id: '__clone_last' },
  ...SLIDES,
  { ...SLIDES[0], id: '__clone_first' },
];

// ─── Public component ─────────────────────────────────────────────────────────

export function WelcomeSlider() {
  const { width } = useWindowDimensions();
  const { activeIndex, listRef, onMomentumScrollEnd, onScrollBeginDrag } = useWelcomeSlider(
    SLIDES.length,
  );

  return (
    <View className="flex-1">
      <FlatList
        ref={listRef}
        data={EXTENDED_SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        // Start at index 1 (first real slide, skipping clone)
        initialScrollIndex={1}
        onScrollBeginDrag={onScrollBeginDrag}
        onMomentumScrollEnd={onMomentumScrollEnd}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        renderItem={({ item }) => {
          const { Illustration } = item;
          return (
            <View style={{ width }} className="flex-1 px-6">
              <Illustration />
              <Animated.View entering={FadeInDown.delay(120).duration(350)} className="mb-8">
                <Text className="text-[40px] font-geist-bold text-text tracking-[-1.6px] leading-[46px] mb-3">
                  {item.title}
                </Text>
                <Text className="text-[15px] font-geist text-text2 leading-[22px]">
                  {item.subtitle}
                </Text>
              </Animated.View>
            </View>
          );
        }}
      />

      {/* Dot indicators — always reflect real slide count */}
      <View className="flex-row gap-[6px] justify-center mb-6">
        {SLIDES.map((s, i) => (
          <Dot key={s.id} active={i === activeIndex} />
        ))}
      </View>
    </View>
  );
}
