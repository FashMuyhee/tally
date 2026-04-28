import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@/lib';

interface NumpadProps {
  onPress: (digit: string) => void;
}

export function Numpad({ onPress }: NumpadProps) {
  const { tk } = useTheme();

  const rows = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['.', '0', 'DEL'],
  ];

  return (
    <View style={styles.container}>
      {rows.map((row, ri) => (
        <View key={ri} style={styles.row}>
          {row.map((d) => (
            <Pressable
              key={String(d)}
              onPress={() => onPress(String(d))}
              style={({ pressed }) => [
                styles.key,
                {
                  backgroundColor: pressed ? tk.surface3 : tk.surface2,
                },
              ]}
            >
              <Text style={[styles.keyText, { color: tk.text }]}>
                {String(d)}
              </Text>
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    gap: 4,
  },
  key: {
    flex: 1,
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: {
    fontSize: 20,
    fontFamily: 'GeistMono-SemiBold',
  },
});
