import { ChevronRightIcon as ChevronRight } from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

type MetaRow = { label: string; value: string; onPress?: () => void };

type Props = {
  rows: MetaRow[];
};

export function TransactionMetaCard({ rows }: Props) {
  return (
    <View className="bg-surface rounded-[20px] border border-border mb-4 overflow-hidden">
      {rows.map((row, i) => {
        const border = i < rows.length - 1 ? 'border-b border-border' : '';
        const className = `flex-row justify-between items-center px-4 py-3.5 ${border}`;

        const content = (
          <>
            <Text className="text-[14px] font-geist text-text3">{row.label}</Text>
            <View className="flex-row items-center gap-1">
              <Text className="text-[14px] font-geist-semibold text-text">{row.value}</Text>
              {row.onPress && <ChevronRight size={14} className="text-text3" strokeWidth={2} />}
            </View>
          </>
        );

        if (!row.onPress) {
          return (
            <View key={row.label} className={className}>
              {content}
            </View>
          );
        }

        return (
          <Pressable
            key={row.label}
            accessibilityRole="button"
            onPress={row.onPress}
            className={`${className} active:bg-surface2`}
          >
            {content}
          </Pressable>
        );
      })}
    </View>
  );
}
