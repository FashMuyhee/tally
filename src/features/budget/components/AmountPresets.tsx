import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { formatAmountShort, haptics } from '@/lib';

interface Props {
  presets: number[];
  /** Current amount as a number for comparison */
  current: number;
  onSelect: (value: number) => void;
}

/** Horizontal row of tappable amount shortcut chips. */
export function AmountPresets({ presets, current, onSelect }: Props) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {presets.map((p) => {
        const active = current === p;
        return (
          <Pressable
            key={p}
            onPress={() => {
              haptics.select();
              onSelect(p);
            }}
            className={`px-[14px] py-2 rounded-full border ${
              active ? 'bg-text border-text' : 'bg-surface2 border-border'
            }`}
          >
            <Text
              className={`text-[13px] font-geist-mono-semibold ${
                active ? 'text-bg' : 'text-text2'
              }`}
            >
              {formatAmountShort(p)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
