import React from 'react';
import { Text, View } from 'react-native';

type MetaRow = { label: string; value: string };

type Props = {
  rows: MetaRow[];
};

export function TransactionMetaCard({ rows }: Props) {
  return (
    <View className="bg-surface rounded-[20px] border border-border mb-4 overflow-hidden">
      {rows.map((row, i) => (
        <View
          key={row.label}
          className={`flex-row justify-between items-center px-4 py-3.5 ${i < rows.length - 1 ? 'border-b border-border' : ''}`}
        >
          <Text className="text-[14px] font-geist text-text3">{row.label}</Text>
          <Text className="text-[14px] font-geist-semibold text-text">{row.value}</Text>
        </View>
      ))}
    </View>
  );
}
