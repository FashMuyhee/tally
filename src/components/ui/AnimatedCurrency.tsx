import React, { useEffect, useRef } from 'react';
import { Platform, Text, TextStyle, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { moneyParts, TABULAR } from '@/lib';

// Each column is a strip of digits slid behind a one-line window. The trailing
// zero makes the wrap from 9 back to 0 seamless, so a digit can spin a full lap.
const STRIP = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

// Geist's natural line box is 1.3em (hhea 1005 + 295 over 1000), and its
// baseline sits 0.295em above the bottom of it. Pieces set at different sizes
// align on the baseline by lifting the smaller ones by the difference.
const LINE = 1.3;
const DESCENT = 0.295;

const MINUS = '−';
const MASK_DOTS = 6;
// Geist has no ₦ or ₵. The system face does, with a real advance, so the symbol
// needs neither a fallback glyph nor the no-break-space workaround.
const SYMBOL_FONT = Platform.select({ ios: 'System', default: undefined });

interface Props {
  value: number;
  symbol: string;
  /** Point size of the whole units; the symbol and fraction scale from it. */
  size: number;
  color: string;
  /** Symbol and fraction, which sit back behind the whole units. */
  mutedColor: string;
  decimals?: number;
  /** Print a "+" on a positive figure — for net amounts, where the sign is the news. */
  showPlus?: boolean;
  /** Masks the figure. The digits stay laid out underneath, so nothing reflows. */
  hidden?: boolean;
  /** Changing this rolls every digit up from zero again (mount, pull to refresh). */
  replayKey?: number;
  fontFamily?: string;
  /** False when a parent reads the figure out as part of a longer label. */
  accessible?: boolean;
}

/**
 * A display figure whose digits roll into place like an odometer.
 *
 * All motion is a translate on the UI thread — the text never changes while it
 * animates, so a count-up costs no React renders and holds 60fps. With reduced
 * motion on, digits are simply set.
 */
export function AnimatedCurrency({
  value,
  symbol,
  size,
  color,
  mutedColor,
  decimals = 2,
  showPlus = false,
  hidden = false,
  replayKey = 0,
  fontFamily = 'Geist-Bold',
  accessible = true,
}: Props) {
  const reduceMotion = useReducedMotion();
  const { negative, whole, fraction } = moneyParts(value, decimals);
  const sign = negative ? MINUS : showPlus && value > 0 ? '+' : '';

  const line = size * LINE;
  const small = Math.round(size * 0.5);
  const signSize = Math.round(size * 0.72);
  const symbolSize = Math.round(size * 0.54);
  const lift = (s: number) => (size - s) * DESCENT;

  const digitStyle: TextStyle = {
    fontFamily,
    fontSize: size,
    lineHeight: line,
    height: line,
    color,
    textAlign: 'center',
    ...TABULAR,
  };
  const fractionStyle: TextStyle = {
    ...digitStyle,
    fontSize: small,
    lineHeight: small * LINE,
    height: small * LINE,
    color: mutedColor,
  };
  // Tighter than the face's default spacing — at display size the default
  // reads as a row of separate digits rather than one figure.
  const tighten = -size * 0.018;

  const hide = useSharedValue(hidden ? 1 : 0);
  useEffect(() => {
    const target = hidden ? 1 : 0;
    hide.value = reduceMotion
      ? target
      : withTiming(target, { duration: 340, easing: Easing.inOut(Easing.cubic) });
  }, [hidden, reduceMotion, hide]);

  const figureStyle = useAnimatedStyle(() => ({
    opacity: 1 - hide.value,
    transform: [{ translateY: -hide.value * size * 0.2 }, { scale: 1 - hide.value * 0.06 }],
  }));

  let order = 0;
  const wholeCells = whole.split('').map((ch, i) => {
    // Keyed from the right, so a figure that gains a digit keeps its columns.
    const key = `w${whole.length - i}`;
    if (ch < '0' || ch > '9') {
      return (
        <Text
          key={key}
          allowFontScaling={false}
          style={[digitStyle, { marginHorizontal: tighten * 1.5 }]}
        >
          {ch}
        </Text>
      );
    }
    return (
      <DigitColumn
        key={key}
        digit={Number(ch)}
        order={order++}
        replayKey={replayKey}
        reduceMotion={reduceMotion}
        textStyle={digitStyle}
        margin={tighten}
      />
    );
  });

  const label = `${negative ? 'minus ' : ''}${symbol}${whole}${fraction ? `.${fraction}` : ''}`;

  return (
    <View
      accessible={accessible}
      accessibilityRole={accessible ? 'text' : undefined}
      accessibilityLabel={accessible ? (hidden ? 'Amount hidden' : label) : undefined}
      importantForAccessibility={accessible ? 'yes' : 'no-hide-descendants'}
      style={{ height: line, justifyContent: 'flex-end' }}
    >
      <Animated.View
        style={[
          { flexDirection: 'row', alignItems: 'flex-end', transformOrigin: 'left' },
          figureStyle,
        ]}
      >
        {!!sign && (
          <Text
            allowFontScaling={false}
            style={{
              fontFamily,
              fontSize: signSize,
              lineHeight: signSize * LINE,
              color,
              marginBottom: lift(signSize),
              marginRight: size * 0.03,
            }}
          >
            {sign}
          </Text>
        )}
        <Text
          allowFontScaling={false}
          style={{
            fontFamily: SYMBOL_FONT,
            fontWeight: '600',
            fontSize: symbolSize,
            lineHeight: symbolSize * LINE,
            color: mutedColor,
            marginBottom: lift(symbolSize),
            marginRight: size * 0.05,
          }}
        >
          {symbol}
        </Text>
        {wholeCells}
        {!!fraction && (
          <View
            style={{ flexDirection: 'row', marginBottom: lift(small), marginLeft: size * 0.02 }}
          >
            <Text allowFontScaling={false} style={fractionStyle}>
              .
            </Text>
            {fraction.split('').map((ch, i) => (
              <DigitColumn
                key={`f${i}`}
                digit={Number(ch)}
                order={order + i}
                replayKey={replayKey}
                reduceMotion={reduceMotion}
                textStyle={fractionStyle}
                margin={0}
              />
            ))}
          </View>
        )}
      </Animated.View>

      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 0,
          // Centred on the digits' cap height rather than on the line box.
          top: size * 0.65 - size * 0.09,
          flexDirection: 'row',
          gap: size * 0.13,
        }}
      >
        {Array.from({ length: MASK_DOTS }, (_, i) => (
          <MaskDot key={i} index={i} progress={hide} diameter={size * 0.18} color={color} />
        ))}
      </View>
    </View>
  );
}

interface DigitColumnProps {
  digit: number;
  /** Position from the left; later digits start later and spin further. */
  order: number;
  replayKey: number;
  reduceMotion: boolean;
  textStyle: TextStyle;
  margin: number;
}

function DigitColumn({
  digit,
  order,
  replayKey,
  reduceMotion,
  textStyle,
  margin,
}: DigitColumnProps) {
  const height = textStyle.height as number;
  const pos = useSharedValue(reduceMotion ? digit : 0);
  const lastReplay = useRef<number | null>(null);

  useEffect(() => {
    const replay = lastReplay.current !== replayKey;
    lastReplay.current = replayKey;

    if (reduceMotion) {
      pos.value = digit;
      return;
    }

    if (replay) {
      // The leading digit rolls straight to its value; the rest take a lap on
      // the way, settling left to right, which is what reads as counting up.
      pos.value = 0;
      pos.value = withDelay(
        order * 35,
        withTiming(digit + (order === 0 ? 0 : 10), {
          duration: 620 + order * 60,
          easing: Easing.out(Easing.cubic),
        }),
      );
      return;
    }

    // A changed figure rolls each digit the short way to its new value.
    pos.value = pos.value % 10;
    pos.value = withTiming(digit, { duration: 420, easing: Easing.out(Easing.cubic) });
  }, [digit, replayKey, reduceMotion, order, pos]);

  const stripStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -(pos.value % 10) * height }],
  }));

  return (
    <View style={{ height, overflow: 'hidden', marginHorizontal: margin }}>
      <Animated.View style={stripStyle}>
        {STRIP.map((d, i) => (
          <Text key={i} allowFontScaling={false} style={textStyle}>
            {d}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

interface MaskDotProps {
  index: number;
  progress: SharedValue<number>;
  diameter: number;
  color: string;
}

/** One dot of the privacy mask; each lands a beat after the one before it. */
function MaskDot({ index, progress, diameter, color }: MaskDotProps) {
  const style = useAnimatedStyle(() => {
    const start = index * 0.07;
    const t = interpolate(progress.value, [start, start + 0.55], [0, 1], 'clamp');
    return { opacity: t, transform: [{ scale: 0.3 + t * 0.7 }, { translateY: (1 - t) * 6 }] };
  });

  return (
    <Animated.View
      style={[
        { width: diameter, height: diameter, borderRadius: diameter / 2, backgroundColor: color },
        style,
      ]}
    />
  );
}
