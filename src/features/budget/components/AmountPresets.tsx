import React from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import { haptics } from '@/lib';
import { Money } from '@/components/ui';

interface Props {
  presets: number[];
  /** Current amount as a number for comparison */
  current: number;
  onSelect: (value: number) => void;
}

/**
 * Horizontal row of tappable amount shortcut chips.
 *
 * Chips size to their own content and scroll rather than sharing the width
 * equally: five equal columns are narrower than "₦ 100k" renders, so the label
 * wrapped mid-number ("20.0" above "0k"). Scrolling also keeps this working for
 * currencies whose presets are longer than the naira ladder.
 */
export function AmountPresets({ presets, current, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ gap: 8, paddingRight: 8 }}
    >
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
              numberOfLines={1}
              className={`text-[13px] font-geist-mono-semibold text-center ${
                active ? 'text-bg' : 'text-text2'
              }`}
            >
              <Money value={p} short />
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
