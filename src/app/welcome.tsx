import { router } from 'expo-router';
import { Lock } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TallyIcon } from '../components/icons/TallyIcon';
import { useTheme } from '../lib/theme';

export default function Welcome() {
  const { tk } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tk.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 32 }}>
        {/* Logo */}
        <Animated.View entering={FadeInDown.delay(0).duration(300)}>
          <TallyIcon size={56} />
        </Animated.View>

        {/* Illustration area */}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          {/* Soft circle */}
          <View
            style={{
              position: 'absolute',
              width: 200,
              height: 200,
              borderRadius: 100,
              backgroundColor: tk.accentSoft,
            }}
          />

          {/* Floating card 1 */}
          <Animated.View
            entering={FadeInDown.delay(200).duration(400)}
            style={{
              position: 'absolute',
              top: '10%',
              left: '5%',
              backgroundColor: tk.surface,
              borderRadius: 16,
              padding: 14,
              borderWidth: 1,
              borderColor: tk.border,
              shadowColor: '#000',
              shadowOpacity: 0.06,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 4 },
              minWidth: 160,
            }}
          >
            <Text style={{ fontSize: 12, fontFamily: 'Geist-Medium', color: tk.text3 }}>Groceries</Text>
            <Text style={{ fontSize: 18, fontFamily: 'GeistMono-Bold', color: tk.text, marginTop: 2, letterSpacing: -1 }}>
              ₦14,200
            </Text>
            <View style={{ height: 4, backgroundColor: tk.surface3, borderRadius: 2, marginTop: 8 }}>
              <View style={{ height: 4, width: '72%', backgroundColor: tk.accentSoft, borderRadius: 2 }} />
            </View>
          </Animated.View>

          {/* Floating card 2 */}
          <Animated.View
            entering={FadeInDown.delay(350).duration(400)}
            style={{
              position: 'absolute',
              bottom: '12%',
              right: '2%',
              backgroundColor: tk.surface,
              borderRadius: 16,
              padding: 14,
              borderWidth: 1,
              borderColor: tk.border,
              shadowColor: '#000',
              shadowOpacity: 0.06,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 4 },
              minWidth: 160,
            }}
          >
            <Text style={{ fontSize: 12, fontFamily: 'Geist-Medium', color: tk.text3 }}>Saved this month</Text>
            <Text style={{ fontSize: 18, fontFamily: 'GeistMono-Bold', color: tk.pos, marginTop: 2, letterSpacing: -1 }}>
              +₦84,300
            </Text>
          </Animated.View>

          {/* Coin */}
          <Animated.View
            entering={FadeInDown.delay(500).duration(300)}
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              backgroundColor: tk.accent,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 22, color: tk.accentText, fontFamily: 'GeistMono-Bold' }}>₦</Text>
          </Animated.View>
        </View>

        {/* Copy */}
        <Animated.View entering={FadeInDown.delay(150).duration(400)} style={{ marginBottom: 32 }}>
          <Text
            style={{
              fontSize: 40,
              fontFamily: 'Geist-Bold',
              color: tk.text,
              letterSpacing: -1.6,
              lineHeight: 46,
              marginBottom: 12,
            }}
          >
            {'Money,\nmade quiet.'}
          </Text>
          <Text style={{ fontSize: 15, fontFamily: 'Geist-Regular', color: tk.text2, lineHeight: 22 }}>
            Track every naira, set gentle limits, and watch your savings grow without the noise.
          </Text>
        </Animated.View>

        {/* Dot indicators */}
        <View style={{ flexDirection: 'row', gap: 6, marginBottom: 24, justifyContent: 'center' }}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={{
                height: 6,
                width: i === 0 ? 20 : 6,
                borderRadius: 3,
                backgroundColor: i === 0 ? tk.text : tk.surface3,
              }}
            />
          ))}
        </View>

        {/* CTAs */}
        <View style={{ gap: 12, paddingBottom: 32 }}>
          <Pressable
            onPress={() => router.push('/onboarding/name')}
            style={({ pressed }) => ({
              height: 56,
              borderRadius: 28,
              backgroundColor: tk.text,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <Text style={{ fontSize: 16, fontFamily: 'Geist-SemiBold', color: tk.bg }}>
              Get started →
            </Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => ({
              height: 52,
              borderRadius: 26,
              borderWidth: 1,
              borderColor: tk.border2,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Text style={{ fontSize: 15, fontFamily: 'Geist-Medium', color: tk.text2 }}>
              Restore from backup
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
