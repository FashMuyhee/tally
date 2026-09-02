import { CameraIcon as Camera, PlusIcon as Plus, XIcon as X } from 'lucide-nativewind';
import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import { MAX_RECEIPTS, receiptSource, useTheme, type ReceiptItem } from '@/lib';
import { ReceiptSourceSheet } from './ReceiptSourceSheet';
import { ReceiptViewer } from './ReceiptViewer';

type Props = {
  items: ReceiptItem[];
  remaining: number;
  busy: boolean;
  onAddFromCamera: () => void;
  onAddFromLibrary: () => void;
  onRemove: (id: string) => void;
};

/**
 * Receipt attachments on the add/edit transaction form.
 *
 * Photos are compressed by `useReceipts` before they reach this component, so
 * every thumbnail here is already the file that will be uploaded.
 */
export function ReceiptPicker({
  items,
  remaining,
  busy,
  onAddFromCamera,
  onAddFromLibrary,
  onRemove,
}: Props) {
  const { tk } = useTheme();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [viewing, setViewing] = useState<number | null>(null);

  const canAdd = remaining > 0;

  return (
    <View className="bg-surface rounded-[18px] border border-border p-4 mb-5">
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px]">
          Receipt
        </Text>
        <Text className="text-[11px] font-geist-mono text-text3">
          {items.length}/{MAX_RECEIPTS}
        </Text>
      </View>

      {items.length === 0 ? (
        <Pressable
          onPress={() => setSheetOpen(true)}
          disabled={busy}
          accessibilityLabel="Attach a receipt photo"
          className="h-[100px] rounded-xl border-[1.5px] border-border2 border-dashed items-center justify-center gap-1.5 active:opacity-60"
        >
          {busy ? (
            <ActivityIndicator color={tk.text3} />
          ) : (
            <>
              <Camera size={20} className="text-text3" strokeWidth={2} />
              <Text className="text-[13px] font-geist-medium text-text3">+ Attach photo</Text>
              <Text className="text-[11px] font-geist text-text3">
                Up to {MAX_RECEIPTS} — receipt or item
              </Text>
            </>
          )}
        </Pressable>
      ) : (
        <View className="flex-row gap-2.5">
          {items.map((item, i) => (
            <View key={item.id} className="w-[76px] h-[76px]">
              <Pressable
                onPress={() => setViewing(i)}
                accessibilityLabel={`View receipt ${i + 1}`}
                className="w-full h-full rounded-xl overflow-hidden bg-surface2 active:opacity-80"
              >
                <Image source={{ uri: receiptSource(item) }} className="w-full h-full" />
              </Pressable>
              <Pressable
                onPress={() => onRemove(item.id)}
                accessibilityLabel={`Remove receipt ${i + 1}`}
                hitSlop={8}
                className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-text items-center justify-center"
              >
                <X size={12} color={tk.bg} strokeWidth={2.5} />
              </Pressable>
            </View>
          ))}

          {canAdd && (
            <Pressable
              onPress={() => setSheetOpen(true)}
              disabled={busy}
              accessibilityLabel="Attach another receipt photo"
              className="w-[76px] h-[76px] rounded-xl border-[1.5px] border-border2 border-dashed items-center justify-center active:opacity-60"
            >
              {busy ? (
                <ActivityIndicator color={tk.text3} />
              ) : (
                <Plus size={18} className="text-text3" strokeWidth={2} />
              )}
            </Pressable>
          )}
        </View>
      )}

      <ReceiptSourceSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onCamera={() => {
          setSheetOpen(false);
          onAddFromCamera();
        }}
        onLibrary={() => {
          setSheetOpen(false);
          onAddFromLibrary();
        }}
      />

      <ReceiptViewer
        sources={items.map(receiptSource)}
        index={viewing}
        onClose={() => setViewing(null)}
      />
    </View>
  );
}
