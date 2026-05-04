import React, { useEffect, useCallback } from 'react';
import {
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
  runOnJS,
} from 'react-native-reanimated';
import { useTheme } from '@/lib';
import { WALKTHROUGH_STEPS } from './steps';
import type { WalkthroughStep } from './types';

const ANIM_DURATION = 320;
const OVERLAY_ALPHA = 0.78;

interface Props {
  currentIndex: number;
  onNext: () => void;
  onSkip: () => void;
}

// ─── Spotlight overlay ────────────────────────────────────────────────────────

function SpotlightOverlay({
  step,
  screenW,
  screenH,
  overlayColor,
}: {
  step: WalkthroughStep;
  screenW: number;
  screenH: number;
  overlayColor: string;
}) {
  const { spotlight } = step;

  const svTop = useSharedValue(0);
  const svLeft = useSharedValue(0);
  const svWidth = useSharedValue(screenW);
  const svHeight = useSharedValue(screenH);

  const animate = useCallback(() => {
    if (!spotlight) return;
    const t = spotlight.top * screenH;
    const l = spotlight.left * screenW;
    const w = spotlight.width * screenW;
    const h = spotlight.height * screenH;
    const cfg = { duration: ANIM_DURATION, easing: Easing.out(Easing.cubic) };
    svTop.value = withTiming(t, cfg);
    svLeft.value = withTiming(l, cfg);
    svWidth.value = withTiming(w, cfg);
    svHeight.value = withTiming(h, cfg);
  }, [spotlight, screenW, screenH]);

  useEffect(() => {
    if (!spotlight) return;
    svTop.value = spotlight.top * screenH;
    svLeft.value = spotlight.left * screenW;
    svWidth.value = spotlight.width * screenW;
    svHeight.value = spotlight.height * screenH;
  }, []);

  useEffect(() => {
    animate();
  }, [animate]);

  const topStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: svTop.value,
    backgroundColor: overlayColor,
  }));

  const leftStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    top: svTop.value,
    left: 0,
    width: svLeft.value,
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
    top: svTop.value - 4,
    left: svLeft.value - 4,
    width: svWidth.value + 8,
    height: svHeight.value + 8,
    borderRadius: (step.spotlight?.radius ?? 16) + 4,
    borderWidth: 2,
  }));

  if (!spotlight) return null;

  return (
    <>
      <Animated.View style={topStyle} />
      <Animated.View style={leftStyle} />
      <Animated.View style={rightStyle} />
      <Animated.View style={bottomStyle} />
      {/* Accent ring around spotlight */}
      <Animated.View
        style={ringStyle}
        className="border-accent"
      />
    </>
  );
}

// ─── Tooltip card ─────────────────────────────────────────────────────────────

function TooltipCard({
  step,
  index,
  total,
  screenW,
  screenH,
  onNext,
  onSkip,
}: {
  step: WalkthroughStep;
  index: number;
  total: number;
  screenW: number;
  screenH: number;
  onNext: () => void;
  onSkip: () => void;
}) {
  const { tk } = useTheme();
  const isLast = index === total - 1;
  const isFirst = index === 0;

  const cardPadV = 20;
  const cardPadH = 20;
  const cardW = screenW - 32;

  function getCardPosition() {
    if (step.tooltipPosition === 'center' || !step.spotlight) {
      return {
        position: 'absolute' as const,
        alignSelf: 'center' as const,
        top: screenH * 0.32,
        left: 16,
        width: cardW,
      };
    }
    const spotBottom =
      (step.spotlight.top + step.spotlight.height) * screenH;
    const spotTop = step.spotlight.top * screenH;

    if (step.tooltipPosition === 'bottom') {
      // Place card below spotlight, above tab bar
      return {
        position: 'absolute' as const,
        top: Math.min(spotBottom + 20, screenH * 0.68),
        left: 16,
        width: cardW,
      };
    } else {
      // Place card above spotlight
      return {
        position: 'absolute' as const,
        bottom: screenH - spotTop + 16,
        left: 16,
        width: cardW,
      };
    }
  }

  const cardPos = getCardPosition();

  return (
    <Animated.View
      key={step.id}
      entering={FadeIn.duration(260).delay(80)}
      exiting={FadeOut.duration(180)}
      style={[
        cardPos,
        {
          backgroundColor: tk.surface,
          borderRadius: 24,
          padding: cardPadV,
          paddingHorizontal: cardPadH,
          borderWidth: 1,
          borderColor: tk.border2,
          // Shadow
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
        <Text
          className="font-geist-bold text-text flex-1"
          style={{ fontSize: 17, lineHeight: 22 }}
        >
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
        {/* Dots */}
        <View className="flex-row items-center gap-[5px]">
          {WALKTHROUGH_STEPS.map((_, i) => (
            <View
              key={i}
              style={{
                width: i === index ? 18 : 6,
                height: 6,
                borderRadius: 3,
                backgroundColor:
                  i === index ? tk.accent : tk.border2,
                // Smooth width transition handled by the key-driven re-mount
              }}
            />
          ))}
        </View>

        {/* Buttons */}
        <View className="flex-row items-center gap-3">
          {!isFirst && !isLast && (
            <Pressable onPress={onSkip} hitSlop={8}>
              <Text
                className="font-geist-medium text-text3"
                style={{ fontSize: 14 }}
              >
                Skip
              </Text>
            </Pressable>
          )}
          <Pressable
            onPress={onNext}
            style={{
              backgroundColor: tk.accent,
              paddingHorizontal: 20,
              paddingVertical: 10,
              borderRadius: 100,
            }}
          >
            <Text
              className="font-geist-semibold"
              style={{ fontSize: 14, color: tk.accentText }}
            >
              {isLast ? 'Done' : 'Next →'}
            </Text>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function WalkthroughOverlay({ currentIndex, onNext, onSkip }: Props) {
  const { tk } = useTheme();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const step = WALKTHROUGH_STEPS[currentIndex];
  if (!step) return null;

  const overlayColor =
    step.spotlight
      ? `rgba(0,0,0,${OVERLAY_ALPHA})`
      : `rgba(0,0,0,${OVERLAY_ALPHA})`;

  return (
    <Animated.View
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(200)}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
      }}
      pointerEvents="box-none"
    >
      {/* Full overlay for steps without spotlight */}
      {!step.spotlight && (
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

      {/* 4-rect spotlight cutout */}
      {step.spotlight && (
        <SpotlightOverlay
          key={`${step.id}-spotlight`}
          step={step}
          screenW={screenW}
          screenH={screenH}
          overlayColor={overlayColor}
        />
      )}

      {/* Tooltip card (key forces re-mount → fade transition on each step) */}
      <TooltipCard
        key={`${step.id}-card`}
        step={step}
        index={currentIndex}
        total={WALKTHROUGH_STEPS.length}
        screenW={screenW}
        screenH={screenH}
        onNext={onNext}
        onSkip={onSkip}
      />
    </Animated.View>
  );
}
