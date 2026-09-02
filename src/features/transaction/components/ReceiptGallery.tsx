import React, { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import type { ReceiptImage } from '@/db/schema';
import { haptics } from '@/lib';
import { ReceiptViewer } from './ReceiptViewer';

type Props = {
  receipts: ReceiptImage[];
};

/** Read-only receipt thumbnails on the transaction detail screen. */
export function ReceiptGallery({ receipts }: Props) {
  const [viewing, setViewing] = useState<number | null>(null);

  if (receipts.length === 0) return null;

  return (
    <View className="bg-surface rounded-[18px] border border-border p-4 mb-5">
      <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-3">
        {receipts.length > 1 ? 'Receipts' : 'Receipt'}
      </Text>

      <View className="flex-row gap-2.5">
        {receipts.map((r, i) => (
          <Pressable
            key={r.id}
            onPress={() => {
              haptics.tap();
              setViewing(i);
            }}
            accessibilityLabel={`View receipt ${i + 1}`}
            className="w-[84px] h-[84px] rounded-xl overflow-hidden bg-surface2 active:opacity-80"
          >
            <Image source={{ uri: r.url }} className="w-full h-full" />
          </Pressable>
        ))}
      </View>

      <ReceiptViewer
        sources={receipts.map((r) => r.url)}
        index={viewing}
        onClose={() => setViewing(null)}
      />
    </View>
  );
}
