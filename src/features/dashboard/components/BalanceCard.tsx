import { router } from 'expo-router';
import { EyeIcon as Eye, EyeOffIcon as EyeOff, PlusIcon as Plus } from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
} from 'react-native-reanimated';
import { AnimatedCurrency, Money, PressableScale } from '@/components/ui';
import { haptics, TABULAR } from '@/lib';
import { useWipeIn } from '../hooks/useWipeIn';
import type { InverseTokens } from './inverse';

export type Tone = 'pos' | 'neg' | 'warn' | 'muted';

type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

export interface FooterFigure {
  label: string;
  /** Null when there is nothing to compare against yet. */
  value: number | null;
  /** A count or other non-money figure, shown as is. */
  text?: string;
  dot?: string;
}

export interface BalancePage {
  key: 'net' | 'in' | 'out';
  label: string;
  amount: number;
  showPlus: boolean;
  chip: { tone: Tone; icon: IconComponent; text: string } | { cta: 'income' };
  footer: FooterFigure[];
  split?: { income: number; spent: number };
}

interface Props {
  page: BalancePage;
  index: number;
  width: number;
  scrollX: SharedValue<number>;
  inv: InverseTokens;
  hidden: boolean;
  isActive: boolean;
  symbol: string;
  decimals: number;
  size: number;
  replayKey: number;
  onToggleHidden: () => void;
  onAdjust: (direction: 1 | -1) => void;
}

/**
 * One page of the balance carousel. Only the content moves with the swipe —
 * the card surface behind it stays put, so the pages read as one card with
 * three faces rather than three cards.
 */
function BalanceCardBase({
  page,
  index,
  width,
  scrollX,
  inv,
  hidden,
  isActive,
  symbol,
  decimals,
  size,
  replayKey,
  onToggleHidden,
  onAdjust,
}: Props) {
  const reduceMotion = useReducedMotion();

  // The content trails the page slightly and fades out well before the edge,
  // which gives the swipe depth without moving anything the eye has to chase.
  // Trailing pulls a neighbour's content towards the centre, so it has to be
  // fully transparent at rest or it peeks in at the card's edge.
  const parallax = useAnimatedStyle(() => {
    const input = [(index - 1) * width, index * width, (index + 1) * width];
    const fade = [(index - 0.6) * width, index * width, (index + 0.6) * width];
    return {
      opacity: interpolate(scrollX.value, fade, [0, 1, 0], 'clamp'),
      transform: [
        {
          translateX: reduceMotion
            ? 0
            : interpolate(scrollX.value, input, [-width * 0.14, 0, width * 0.14], 'clamp'),
        },
      ],
    };
  });

  const chipText = 'text' in page.chip ? page.chip.text : 'Nothing logged yet';
  const spokenAmount = hidden
    ? 'hidden'
    : `${page.amount < 0 ? 'minus ' : ''}${symbol}${Math.abs(page.amount).toLocaleString('en-NG')}`;

  return (
    <View
      style={{ width }}
      accessibilityElementsHidden={!isActive}
      importantForAccessibility={isActive ? 'auto' : 'no-hide-descendants'}
    >
      <Animated.View style={parallax} className="px-6 pt-5 pb-6">
        <View className="flex-row items-center h-[20px]">
          <Text
            className="text-[11px] font-geist-semibold tracking-[1.1px] uppercase"
            style={{ color: inv.text3 }}
          >
            {page.label}
          </Text>
          <EyeToggle hidden={hidden} color={inv.text3} onToggle={onToggleHidden} />
        </View>

        <View
          className="mt-3"
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={`${page.label}, ${spokenAmount}. ${chipText}`}
          accessibilityHint="Swipe up or down for net, money in and money out"
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => onAdjust(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
        >
          <AnimatedCurrency
            value={page.amount}
            symbol={symbol}
            size={size}
            decimals={decimals}
            color={inv.text}
            mutedColor={inv.text3}
            showPlus={page.showPlus}
            hidden={hidden}
            replayKey={replayKey}
            accessible={false}
          />
        </View>

        <View className="mt-3 h-[28px] flex-row items-center">
          {'cta' in page.chip ? (
            <LogIncomeButton inv={inv} />
          ) : (
            <Chip tone={page.chip.tone} icon={page.chip.icon} text={page.chip.text} inv={inv} />
          )}
        </View>

        <View className="mt-5 pt-4 border-t min-h-[70px]" style={{ borderTopColor: inv.border }}>
          <View className="flex-row">
            {page.footer.map((fig) => (
              <FooterColumn
                key={fig.label}
                figure={fig}
                inv={inv}
                symbol={symbol}
                hidden={hidden}
              />
            ))}
          </View>
          {page.split && (
            <SplitBar
              income={page.split.income}
              spent={page.split.spent}
              inv={inv}
              width={width - 48}
              replayKey={replayKey}
            />
          )}
        </View>
      </Animated.View>
    </View>
  );
}

export const BalanceCard = React.memo(BalanceCardBase);

function EyeToggle({
  hidden,
  color,
  onToggle,
}: {
  hidden: boolean;
  color: string;
  onToggle: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const Icon = hidden ? EyeOff : Eye;

  return (
    <Pressable
      hitSlop={14}
      accessibilityRole="button"
      accessibilityLabel={hidden ? 'Show amounts' : 'Hide amounts'}
      onPress={() => {
        haptics.tap();
        onToggle();
      }}
      className="ml-2"
    >
      <Animated.View
        key={hidden ? 'off' : 'on'}
        entering={reduceMotion ? undefined : FadeIn.duration(200)}
      >
        <Icon size={15} color={color} strokeWidth={2.25} />
      </Animated.View>
    </Pressable>
  );
}

function toneColors(tone: Tone, inv: InverseTokens) {
  switch (tone) {
    case 'pos':
      return { fg: inv.pos, bg: inv.posSoft };
    case 'neg':
      return { fg: inv.neg, bg: inv.negSoft };
    case 'warn':
      return { fg: inv.warn, bg: inv.warnSoft };
    default:
      return { fg: inv.text2, bg: inv.border };
  }
}

function Chip({
  tone,
  icon: Icon,
  text,
  inv,
}: {
  tone: Tone;
  icon: IconComponent;
  text: string;
  inv: InverseTokens;
}) {
  const { fg, bg } = toneColors(tone, inv);
  return (
    <View
      className="h-[26px] px-[10px] rounded-full flex-row items-center gap-[6px] max-w-full"
      style={{ backgroundColor: bg }}
    >
      <Icon size={13} color={fg} strokeWidth={2.4} />
      <Text
        className="text-[12px] font-geist-medium shrink"
        style={[{ color: fg }, TABULAR]}
        numberOfLines={1}
      >
        {text}
      </Text>
    </View>
  );
}

/** An empty "Money in" page is a prompt, not a zero: it offers the one action that fills it. */
function LogIncomeButton({ inv }: { inv: InverseTokens }) {
  return (
    <PressableScale
      scaleTo={0.94}
      accessibilityRole="button"
      accessibilityLabel="Log income"
      onPress={() => {
        haptics.tap();
        router.push('/(modals)/add-transaction?type=income' as never);
      }}
    >
      <View
        className="h-[28px] pl-[9px] pr-3 rounded-full flex-row items-center gap-[5px]"
        style={{ backgroundColor: inv.accent }}
      >
        <Plus size={14} color={inv.accentText} strokeWidth={2.6} />
        <Text className="text-[12.5px] font-geist-semibold" style={{ color: inv.accentText }}>
          Log income
        </Text>
      </View>
    </PressableScale>
  );
}

function FooterColumn({
  figure,
  inv,
  symbol,
  hidden,
}: {
  figure: FooterFigure;
  inv: InverseTokens;
  symbol: string;
  hidden: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const masked = hidden && figure.value !== null;

  return (
    <View className="flex-1">
      <View className="flex-row items-center gap-[6px]">
        {figure.dot && (
          <View className="w-[6px] h-[6px] rounded-full" style={{ backgroundColor: figure.dot }} />
        )}
        <Text className="text-[11px] font-geist-medium" style={{ color: inv.text3 }}>
          {figure.label}
        </Text>
      </View>
      <Animated.Text
        key={masked ? 'masked' : 'shown'}
        accessibilityLabel={
          masked
            ? 'hidden'
            : figure.value === null && figure.text === undefined
              ? 'none yet'
              : undefined
        }
        entering={reduceMotion ? undefined : FadeIn.duration(260)}
        className="text-[15px] font-geist-semibold mt-[3px]"
        style={[{ color: inv.text }, TABULAR]}
        numberOfLines={1}
      >
        {masked ? (
          '••••'
        ) : figure.text !== undefined ? (
          figure.text
        ) : figure.value === null ? (
          '—'
        ) : (
          <Money value={figure.value} symbol={symbol} short />
        )}
      </Animated.Text>
    </View>
  );
}

/** Money in against money out, as one bar split between them. */
function SplitBar({
  income,
  spent,
  inv,
  width,
  replayKey,
}: {
  income: number;
  spent: number;
  inv: InverseTokens;
  width: number;
  replayKey: number;
}) {
  const wipe = useWipeIn(width, replayKey, 250);

  return (
    <View
      className="mt-3 h-[4px] rounded-full overflow-hidden"
      style={{ backgroundColor: inv.border2 }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View style={[{ flexDirection: 'row', height: 4, width: '100%', gap: 3 }, wipe]}>
        {income > 0 && <View style={{ flex: income, backgroundColor: inv.pos, borderRadius: 2 }} />}
        {spent > 0 && (
          <View style={{ flex: spent, backgroundColor: inv.accent, borderRadius: 2 }} />
        )}
      </Animated.View>
    </View>
  );
}
