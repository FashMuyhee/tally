import React from 'react';
import { ActivityIndicator, Modal, Pressable, Text, View } from 'react-native';
import { FileJsonIcon as FileJson, AlertCircleIcon as AlertCircle } from 'lucide-nativewind';
import { useTheme } from '@/lib';
import type { TallyExport } from '@/lib/data-transfer';

interface Props {
  visible: boolean;
  step: 'idle' | 'picking' | 'preview' | 'importing' | 'error';
  preview: TallyExport | null;
  errorMessage: string | null;
  onClose: () => void;
  onConfirm: () => void;
  onRetry: () => void;
}

export function ImportSheet({ visible, step, preview, errorMessage, onClose, onConfirm, onRetry }: Props) {
  const { tk } = useTheme();
  const busy = step === 'picking' || step === 'importing';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable className="flex-1 bg-black/50" onPress={busy ? undefined : onClose} />
      <View className="bg-surface rounded-t-3xl px-5 pt-5 pb-10">
        <View className="w-10 h-1 rounded-full bg-surface3 self-center mb-5" />

        {(step === 'picking' || step === 'idle') && (
          <View className="items-center py-8 gap-3">
            <ActivityIndicator color={tk.accent} />
            <Text className="text-[14px] font-geist text-text2">Selecting file…</Text>
          </View>
        )}

        {step === 'preview' && preview && (
          <>
            <View className="w-12 h-12 rounded-2xl bg-accent-soft items-center justify-center mb-4">
              <FileJson size={22} className="text-accent" strokeWidth={2} />
            </View>
            <Text className="text-[20px] font-geist-bold text-text mb-1">Import data</Text>
            <Text className="text-[13px] font-geist text-text2 mb-6 leading-[19px]">
              This will replace all current app data with the imported file.
            </Text>

            <View className="bg-surface2 rounded-2xl p-4 gap-2 mb-6">
              <StatRow label="Transactions" value={preview.transactions.length} />
              <StatRow label="Categories" value={preview.categories.length} />
              <StatRow label="Budgets" value={preview.budgets.length} />
              <StatRow
                label="Exported"
                value={new Date(preview.exportedAt).toLocaleDateString()}
              />
            </View>

            <View className="gap-3">
              <Pressable
                onPress={onConfirm}
                className="h-14 rounded-full bg-text items-center justify-center active:opacity-85"
              >
                <Text className="text-[16px] font-geist-semibold text-bg">Import & replace data</Text>
              </Pressable>
              <Pressable
                onPress={onClose}
                className="h-[50px] rounded-full border border-border2 items-center justify-center active:opacity-70"
              >
                <Text className="text-[15px] font-geist-medium text-text2">Cancel</Text>
              </Pressable>
            </View>
          </>
        )}

        {step === 'importing' && (
          <View className="items-center py-8 gap-3">
            <ActivityIndicator color={tk.accent} />
            <Text className="text-[14px] font-geist text-text2">Importing data…</Text>
          </View>
        )}

        {step === 'error' && (
          <>
            <View className="w-12 h-12 rounded-2xl bg-neg-soft items-center justify-center mb-4">
              <AlertCircle size={22} className="text-neg" strokeWidth={2} />
            </View>
            <Text className="text-[20px] font-geist-bold text-text mb-1">Import failed</Text>
            <Text className="text-[13px] font-geist text-text2 mb-6 leading-[19px]">
              {errorMessage ?? 'Something went wrong reading the file.'}
            </Text>
            <View className="gap-3">
              <Pressable
                onPress={onRetry}
                className="h-14 rounded-full bg-text items-center justify-center active:opacity-85"
              >
                <Text className="text-[16px] font-geist-semibold text-bg">Try another file</Text>
              </Pressable>
              <Pressable
                onPress={onClose}
                className="h-[50px] rounded-full border border-border2 items-center justify-center active:opacity-70"
              >
                <Text className="text-[15px] font-geist-medium text-text2">Cancel</Text>
              </Pressable>
            </View>
          </>
        )}
      </View>
    </Modal>
  );
}

function StatRow({ label, value }: { label: string; value: string | number }) {
  return (
    <View className="flex-row justify-between">
      <Text className="text-[13px] font-geist text-text2">{label}</Text>
      <Text className="text-[13px] font-geist-semibold text-text">{value}</Text>
    </View>
  );
}
