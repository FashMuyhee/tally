import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { haptics } from '@/lib';

const PRESETS = [0.5, 0.7, 0.8, 0.9];

interface Props {
  value: number;
  onChange: (v: number) => void;
}

/** Row of percentage chips for selecting a budget alert threshold. */
export function AlertThresholdPicker({ value, onChange }: Props) {
  return (
    <View>
      <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-3">
        Alert me at
      </Text>
      <View className="flex-row gap-2">
        {PRESETS.map((p) => {
          const active = value === p;
          return (
            <Pressable
              key={p}
              onPress={() => {
                haptics.select();
                onChange(p);
              }}
              className={`flex-1 py-2 rounded-[12px] items-center border ${
                active ? 'bg-text border-text' : 'bg-surface border-border'
              }`}
            >
              <Text
                className={`text-[13px] font-geist-semibold ${active ? 'text-bg' : 'text-text2'}`}
              >
                {Math.round(p * 100)}%
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
