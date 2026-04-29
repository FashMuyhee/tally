import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { formatAmountShort } from '@/lib';
import { useTheme } from '@/lib';

const SIZE = 200;
const STROKE = 12;
const r = (SIZE - STROKE) / 2;
const cx = SIZE / 2;
const cy = SIZE / 2;
const CIRCUMFERENCE = 2 * Math.PI * r;

type Props = {
  pct: number;
  spent: number;
  total: number;
  color: string;
};

export function BudgetRing({ pct, spent, total, color }: Props) {
  const { tk } = useTheme();
  const dash = pct * CIRCUMFERENCE;
  // Start arc from 12 o'clock
  const offset = -CIRCUMFERENCE / 4;

  return (
    <View className="items-center my-5">
      <Svg width={SIZE} height={SIZE}>
        <Circle cx={cx} cy={cy} r={r} fill="none" stroke={tk.surface3} strokeWidth={STROKE} />
        <Circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={STROKE}
          strokeDasharray={`${dash} ${CIRCUMFERENCE}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </Svg>
      <View className="absolute inset-0 items-center justify-center">
        <Text className="text-[13px] font-geist text-text3 mb-1">Spent</Text>
        <Text className="text-[32px] font-geist-mono-bold text-text tracking-[-1.5px]">
          {formatAmountShort(spent)}
        </Text>
        <Text className="text-[13px] font-geist text-text3 mt-[2px]">
          of {formatAmountShort(total)}
        </Text>
      </View>
    </View>
  );
}
