import React, { useEffect } from 'react';
import { Pressable, Text, View, Platform } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FingerprintIcon, ScanFaceIcon } from 'lucide-nativewind';
import { useTheme } from '@/lib/theme';
import { TallyIcon } from '../icons';

// ─── Ripple ring ─────────────────────────────────────────────────────────────

function RippleRing({
  delay,
  size,
  color,
}: {
  delay: number;
  size: number;
  color: string;
}) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.6);

  useEffect(() => {
    const cfg = { duration: 2000, easing: Easing.out(Easing.cubic) };
    opacity.value = withDelay(
      delay,
      withRepeat(
        withSequence(withTiming(0.35, { duration: 600 }), withTiming(0, { duration: 1400, easing: Easing.out(Easing.cubic) })),
        -1,
        false
      )
    );
    scale.value = withDelay(
      delay,
      withRepeat(withTiming(1, cfg), -1, false)
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    position: 'absolute',
    width: size,
    height: size,
    borderRadius: size / 2,
    borderWidth: 1.5,
    borderColor: color,
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return <Animated.View style={style} />;
}

// ─── Breathing icon container ─────────────────────────────────────────────────

function BiometricOrb({
  biometricType,
  color,
  onPress,
}: {
  biometricType: 'face' | 'fingerprint';
  color: string;
  onPress: () => void;
}) {
  const { tk } = useTheme();
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, []);

  const orbStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const Icon = biometricType === 'face' ? ScanFaceIcon : FingerprintIcon;

  return (
    <Pressable onPress={onPress}>
      <View style={{ width: 160, height: 160, alignItems: 'center', justifyContent: 'center' }}>
        {/* Ripple rings */}
        <RippleRing delay={0} size={160} color={color} />
        <RippleRing delay={600} size={160} color={color} />
        <RippleRing delay={1200} size={160} color={color} />

        {/* Core orb */}
        <Animated.View
          style={[
            orbStyle,
            {
              width: 88,
              height: 88,
              borderRadius: 44,
              backgroundColor: tk.accentSoft,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1.5,
              borderColor: color,
            },
          ]}
        >
          <Icon size={38} color={color} strokeWidth={1.5} />
        </Animated.View>
      </View>
    </Pressable>
  );
}

// ─── Lock screen ─────────────────────────────────────────────────────────────

interface Props {
  name: string;
  biometricType: 'face' | 'fingerprint';
  onUnlock: () => void;
}

export function LockScreen({ name, biometricType, onUnlock }: Props) {
  const { tk } = useTheme();
  const insets = useSafeAreaInsets();

  const biometricLabel =
    Platform.OS === 'ios'
      ? biometricType === 'face'
        ? 'Face ID'
        : 'Touch ID'
      : 'Biometrics';

  return (
    <Animated.View
      entering={FadeIn.duration(280)}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9000,
        backgroundColor: tk.bg,
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: insets.top + 48,
        paddingBottom: insets.bottom + 40,
        paddingHorizontal: 32,
      }}
    >
      {/* Top: Logo + greeting */}
      <Animated.View
        entering={FadeInDown.delay(80).duration(400)}
        style={{ alignItems: 'center', gap: 12 }}
      >
        {/* Tally logomark */}
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 18,
            backgroundColor: tk.text,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 8,
          }}
        >
          <TallyIcon  />
        </View>

        <Text
          style={{
            fontFamily: 'Geist-Bold',
            fontSize: 28,
            color: tk.text,
            letterSpacing: -0.8,
            textAlign: 'center',
          }}
        >
          Welcome back{name ? `,\n${name}` : ''}
        </Text>

        <Text
          style={{
            fontFamily: 'Geist-Regular',
            fontSize: 15,
            color: tk.text2,
            textAlign: 'center',
            lineHeight: 22,
          }}
        >
          Unlock to access your finances
        </Text>
      </Animated.View>

      {/* Middle: animated biometric orb */}
      <Animated.View entering={FadeInDown.delay(200).duration(500)}>
        <BiometricOrb
          biometricType={biometricType}
          color={tk.accent}
          onPress={onUnlock}
        />
      </Animated.View>

      {/* Bottom: Unlock button */}
      <Animated.View
        entering={FadeInDown.delay(320).duration(400)}
        style={{ width: '100%', alignItems: 'center', gap: 16 }}
      >
        <Pressable
          onPress={onUnlock}
          style={({ pressed }) => ({
            width: '100%',
            paddingVertical: 16,
            borderRadius: 100,
            backgroundColor: tk.accent,
            alignItems: 'center',
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Text
            style={{
              fontFamily: 'Geist-SemiBold',
              fontSize: 16,
              color: tk.accentText,
              letterSpacing: -0.2,
            }}
          >
            Unlock with {biometricLabel}
          </Text>
        </Pressable>

        <Text
          style={{
            fontFamily: 'Geist-Regular',
            fontSize: 12,
            color: tk.text3,
            textAlign: 'center',
          }}
        >
          Tap the icon above or the button to authenticate
        </Text>
      </Animated.View>
    </Animated.View>
  );
}
