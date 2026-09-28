import React from 'react';
import { Text, View } from 'react-native';
import { Money } from '@/components/ui';
import type { LineItem } from '@/db/schema';
import { itemsTotal } from '@/lib';

type Props = {
  items: LineItem[];
};

/** The lines of an itemised expense on the detail screen, receipt-style. */
export function ItemBreakdown({ items }: Props) {
  if (items.length === 0) return null;

  return (
    <View className="bg-surface rounded-[20px] border border-border mb-4 overflow-hidden">
      <View className="flex-row justify-between items-center px-4 pt-3.5 pb-2">
        <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px]">
          Items
        </Text>
        <Text className="text-[11px] font-geist-mono text-text3">{items.length}</Text>
      </View>

      {items.map((item) => (
        <View key={item.id} className="flex-row items-start px-4 py-2.5 gap-3">
          <Text className="w-[30px] text-[13px] font-geist-mono text-text3 pt-[1px]">
            {item.quantity}×
          </Text>
          <View className="flex-1">
            <Text className="text-[14px] font-geist-medium text-text">{item.name}</Text>
            {item.quantity > 1 && (
              <Text className="text-[11px] font-geist-mono text-text3 mt-[1px]">
                <Money value={Math.round((item.amount / item.quantity) * 100) / 100} /> each
              </Text>
            )}
          </View>
          <Text className="text-[14px] font-geist-mono-semibold text-text tracking-[-0.3px]">
            <Money value={item.amount} />
          </Text>
        </View>
      ))}

      <View className="flex-row justify-between items-center mx-4 mt-1 py-3.5 border-t border-dashed border-border2">
        <Text className="text-[14px] font-geist-semibold text-text">Total</Text>
        <Text className="text-[15px] font-geist-mono-bold text-text tracking-[-0.4px]">
          <Money value={itemsTotal(items)} />
        </Text>
      </View>
    </View>
  );
}
