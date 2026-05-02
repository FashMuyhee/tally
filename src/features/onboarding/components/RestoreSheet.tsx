import React from 'react';
import { ActivityIndicator, Modal, Pressable, Text, View } from 'react-native';
import { useTheme } from '@/lib';
import { type RestoreOption, type RestoreSource } from '../hooks/useRestoreBackup';

interface Props {
  visible: boolean;
  loadingOptions: boolean;
  restoring: boolean;
  options: RestoreOption[];
  onClose: () => void;
  onRestore: (source: RestoreSource) => void;
}

export function RestoreSheet({ visible, loadingOptions, restoring, options, onClose, onRestore }: Props) {
  console.log("🚀 ~ RestoreSheet ~ visible:", visible)
  const { tk } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable className="flex-1 bg-black/50" onPress={onClose} />
      <View className="bg-surface rounded-t-3xl px-5 pt-5 pb-10">
        <View className="w-10 h-1 rounded-full bg-surface3 self-center mb-5" />
        <Text className="text-[20px] font-geist-bold text-text mb-1">Restore backup</Text>
        <Text className="text-[13px] font-geist text-text2 mb-5 leading-[19px]">
          This will replace all current app data with the backup.
        </Text>

        {loadingOptions ? (
          <ActivityIndicator color={tk.accent} className="my-6" />
        ) : options.length === 0 ? (
          <Text className="text-[14px] font-geist text-text3 text-center py-6">
            No backups found on this device.
          </Text>
        ) : (
          <View className="gap-3">
            {options.map((opt) => {
              const Icon = opt.icon;
              return (
                <Pressable
                  key={opt.source}
                  onPress={() => onRestore(opt.source)}
                  disabled={restoring}
                  className="flex-row items-center gap-3 p-4 rounded-2xl bg-surface2 active:opacity-70"
                >
                  <View className="w-10 h-10 rounded-xl bg-accent-soft items-center justify-center">
                    <Icon size={18} className="text-accent" strokeWidth={2} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-[15px] font-geist-semibold text-text">{opt.label}</Text>
                    <Text className="text-[12px] font-geist text-text3">{opt.sublabel}</Text>
                  </View>
                  {restoring && <ActivityIndicator size="small" color={tk.accent} />}
                </Pressable>
              );
            })}
          </View>
        )}
      </View>
    </Modal>
  );
}
