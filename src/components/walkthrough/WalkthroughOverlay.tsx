import React, { useEffect, useCallback, useState } from 'react';
import {
  LayoutChangeEvent,
  Pressable,
  Text,
  View,
  useWindowDimensions,
  Platform,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '@/lib';
import { WALKTHROUGH_STEPS } from './steps';
import type { TargetRect, WalkthroughStep } from './types';

const ANIM_DURATION = 320;
const OVERLAY_ALPHA = 0.78;
/** Breathing room between the highlighted element and the cutout edge. */
const SPOTLIGHT_PAD = 8;
/** Gap between the cutout and the tooltip card. */
const CARD_GAP = 16;
/** Keeps the card clear of the status bar and the home indicator. */
const EDGE_MARGIN = 56;
const FALLBACK_CARD_HEIGHT = 200;

interface Props {
  currentIndex: number;
  /** Measured rect of the step's target, or null to use the static fallback. */
  rect: TargetRect | null;
  onNext: () => void;
  onSkip: () => void;
}

// ─── Spotlight overlay ────────────────────────────────────────────────────────

function SpotlightOverlay({
  rect,
  radius,
  overlayColor,
}: {
  rect: TargetRect;
  radius: number;
  overlayColor: string;
}) {
  const svTop = useSharedValue(rect.y);
  const svLeft = useSharedValue(rect.x);
  const svWidth = useSharedValue(rect.width);
  const svHeight = useSharedValue(rect.height);

  const animate = useCallback(() => {
    const cfg = { duration: ANIM_DURATION, easing: Easing.out(Easing.cubic) };
    svTop.value = withTiming(rect.y, cfg);
    svLeft.value = withTiming(rect.x, cfg);
    svWidth.value = withTiming(rect.width, cfg);
    svHeight.value = withTiming(rect.height, cfg);
  }, [rect.x, rect.y, rect.width, rect.height, svTop, svLeft, svWidth, svHeight]);

  useEffect(() => {
    animate();
  }, [animate]);

  const topStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: Math.max(svTop.value, 0),
    backgroundColor: overlayColor,
  }));

  const leftStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    top: svTop.value,
    left: 0,
    width: Math.max(svLeft.value, 0),
    height: svHeight.value,
    backgroundColor: overlayColor,
  }));

  const rightStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    top: svTop.value,
    left: svLeft.value + svWidth.value,
    right: 0,
    height: svHeight.value,
    backgroundColor: overlayColor,
  }));

  const bottomStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    top: svTop.value + svHeight.value,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: overlayColor,
  }));

  const ringStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    top: svTop.value - 2,
    left: svLeft.value - 2,
    width: svWidth.value + 4,
    height: svHeight.value + 4,
    borderRadius: radius + 2,
    borderWidth: 2,
  }));

  return (
    <>
      <Animated.View style={topStyle} />
      <Animated.View style={leftStyle} />
      <Animated.View style={rightStyle} />
      <Animated.View style={bottomStyle} />
      {/* Accent ring around spotlight */}
      <Animated.View style={ringStyle} className="border-accent" />
    </>
  );
}

// ─── Tooltip card ─────────────────────────────────────────────────────────────

function TooltipCard({
  step,
  index,
  total,
  top,
  width,
  onLayout,
  onNext,
  onSkip,
}: {
  step: WalkthroughStep;
  index: number;
  total: number;
  top: number;
  width: number;
  onLayout: (e: LayoutChangeEvent) => void;
  onNext: () => void;
  onSkip: () => void;
}) {
  const { tk } = useTheme();
  const isLast = index === total - 1;
  const isFirst = index === 0;

  return (
    <Animated.View
      key={step.id}
      onLayout={onLayout}
      entering={FadeIn.duration(260).delay(80)}
      exiting={FadeOut.duration(180)}
      style={[
        { position: 'absolute', top, left: 16, width },
        {
          backgroundColor: tk.surface,
          borderRadius: 24,
          padding: 20,
          borderWidth: 1,
          borderColor: tk.border2,
          ...Platform.select({
            ios: {
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.18,
              shadowRadius: 24,
            },
            android: { elevation: 12 },
          }),
        },
      ]}
    >
      {/* Emoji + Title */}
      <View className="flex-row items-center gap-3 mb-2">
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor: tk.accentSoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 22 }}>{step.emoji}</Text>
        </View>
        <Text className="font-geist-bold text-text flex-1" style={{ fontSize: 17, lineHeight: 22 }}>
          {step.title}
        </Text>
      </View>

      {/* Description */}
      <Text
        className="font-geist text-text2"
        style={{ fontSize: 14, lineHeight: 21, marginBottom: 20 }}
      >
        {step.description}
      </Text>

      {/* Progress dots + buttons */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-[5px]">
          {WALKTHROUGH_STEPS.map((_, i) => (
            <View
              key={i}
              style={{
                width: i === index ? 18 : 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: i === index ? tk.accent : tk.border2,
              }}
            />
          ))}
        </View>

        <View className="flex-row items-center gap-3">
          {!isFirst && !isLast && (
            <Pressable
              onPress={onSkip}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Skip the walkthrough"
            >
              <Text className="font-geist-medium text-text3" style={{ fontSize: 14 }}>
                Skip
              </Text>
            </Pressable>
          )}
          <Pressable
            onPress={onNext}
            accessibilityRole="button"
            accessibilityLabel={isLast ? 'Finish the walkthrough' : 'Next step'}
            style={{
              backgroundColor: tk.accent,
              paddingHorizontal: 20,
              paddingVertical: 10,
              borderRadius: 100,
            }}
          >
            <Text className="font-geist-semibold" style={{ fontSize: 14, color: tk.accentText }}>
              {isLast ? 'Done' : 'Next →'}
            </Text>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function WalkthroughOverlay({ currentIndex, rect, onNext, onSkip }: Props) {
  const { width: screenW, height: screenH } = useWindowDimensions();
  const [cardHeight, setCardHeight] = useState(FALLBACK_CARD_HEIGHT);
  const step = WALKTHROUGH_STEPS[currentIndex];

  const onCardLayout = useCallback((e: LayoutChangeEvent) => {
    setCardHeight(e.nativeEvent.layout.height);
  }, []);

  if (!step) return null;

  const overlayColor = `rgba(0,0,0,${OVERLAY_ALPHA})`;
  const cardWidth = screenW - 32;

  // Prefer the measured target; fall back to the step's static region when the
  // screen has not registered one (or has not laid out yet).
  const fallback = step.spotlight;
  const base: TargetRect | null =
    rect ??
    (fallback
      ? {
          x: fallback.left * screenW,
          y: fallback.top * screenH,
          width: fallback.width * screenW,
          height: fallback.height * screenH,
        }
      : null);

  const spot: TargetRect | null = base
    ? {
        x: base.x - SPOTLIGHT_PAD,
        y: base.y - SPOTLIGHT_PAD,
        width: base.width + SPOTLIGHT_PAD * 2,
        height: base.height + SPOTLIGHT_PAD * 2,
      }
    : null;

  // Place the card clear of the cutout, then clamp it inside the screen so a
  // spotlight near an edge can't push it under the status bar or off the bottom.
  const minTop = EDGE_MARGIN;
  const maxTop = Math.max(minTop, screenH - cardHeight - EDGE_MARGIN);
  let cardTop: number;
  if (!spot || step.tooltipPosition === 'center') {
    cardTop = (screenH - cardHeight) / 2;
  } else if (step.tooltipPosition === 'bottom') {
    cardTop = spot.y + spot.height + CARD_GAP;
  } else {
    cardTop = spot.y - CARD_GAP - cardHeight;
  }
  cardTop = Math.min(Math.max(cardTop, minTop), maxTop);

  return (
    <Animated.View
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(200)}
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999 }}
      pointerEvents="box-none"
    >
      {spot ? (
        <SpotlightOverlay
          key={step.id}
          rect={spot}
          radius={(step.spotlight?.radius ?? 20) + SPOTLIGHT_PAD}
          overlayColor={overlayColor}
        />
      ) : (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: overlayColor,
          }}
          pointerEvents="none"
        />
      )}

      <TooltipCard
        key={`${step.id}-card`}
        step={step}
        index={currentIndex}
        total={WALKTHROUGH_STEPS.length}
        top={cardTop}
        width={cardWidth}
        onLayout={onCardLayout}
        onNext={onNext}
        onSkip={onSkip}
      />
    </Animated.View>
  );
}
