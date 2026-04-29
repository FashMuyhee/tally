import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@/lib';

interface NumpadProps {
  onPress: (digit: string) => void;
}

export function Numpad({ onPress }: NumpadProps) {
  const rows = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['.', '0', 'DEL'],
  ];

  return (
    <View className="gap-1 mb-5">
      {rows.map((row, ri) => (
        <View key={ri} className="flex-row gap-1">
          {row.map((d) => (
            <Pressable
              key={String(d)}
              onPress={() => onPress(String(d))}
              className="flex-1 h-14 rounded-xl items-center justify-center bg-surface2 active:bg-surface3"
            >
              <Text className="text-[20px] font-geist-mono-semibold text-text">
                {String(d)}
              </Text>
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}
