import {
  AlertCircleIcon as AlertCircle,
  CloudIcon as Cloud,
  DownloadIcon as Download,
  HardDriveIcon as HardDrive,
  RefreshCwIcon as RefreshCw,
  UploadIcon as Upload,
} from 'lucide-nativewind';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { haptics, useTheme } from '@/lib';
import { useBottomSheet } from '@/hooks';
import { listLocalBackups, LocalBackupEntry } from '@/lib/local-backup';
import { useBackup } from '../hooks/useBackup';
import { AppSwitch } from '@/components';

const ANIM_MS = 240;
const SCREEN_HEIGHT = Dimensions.get('screen').height;

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionCard({ children }: { children: React.ReactNode }) {
  const { tk } = useTheme();
  return (
    <View
      className="rounded-[20px] overflow-hidden"
      style={{ borderWidth: 1.5, borderColor: tk.border }}
    >
      {children}
    </View>
  );
}

function SectionHeader({
  icon,
  label,
  right,
}: {
  icon: React.ReactNode;
  label: string;
  right?: React.ReactNode;
}) {
  const { tk } = useTheme();
  return (
    <View
      className="flex-row items-center px-4 py-3 gap-2"
      style={{ backgroundColor: tk.surface2 }}
    >
      {icon}
      <Text className="flex-1 text-[12px] font-geist-semibold text-text2 uppercase tracking-wider">
        {label}
      </Text>
      {right}
    </View>
  );
}

function SectionBody({ children }: { children: React.ReactNode }) {
  const { tk } = useTheme();
  return (
    <View className="px-4 py-3 gap-3" style={{ backgroundColor: tk.surface }}>
      {children}
    </View>
  );
}

function ActionButton({
  onPress,
  disabled,
  loading,
  icon,
  label,
  loadingLabel,
}: {
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  icon: React.ReactNode;
  label: string;
  loadingLabel: string;
}) {
  const { tk } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className="flex-1 h-11 rounded-[14px] flex-row items-center justify-center gap-2"
      style={({ pressed }) => ({
        opacity: pressed || loading ? 0.7 : 1,
        backgroundColor: tk.surface2,
        borderWidth: 1.5,
        borderColor: tk.border,
      })}
    >
      {loading ? <ActivityIndicator size="small" color={tk.text2} /> : icon}
      <Text className="text-[14px] font-geist-semibold text-text2">
        {loading ? loadingLabel : label}
      </Text>
    </Pressable>
  );
}

function BackupFileRow({
  entry,
  onRestore,
  disabled,
}: {
  entry: LocalBackupEntry;
  onRestore: (entry: LocalBackupEntry) => void;
  disabled?: boolean;
}) {
  const { tk } = useTheme();
  return (
    <Pressable
      onPress={() => onRestore(entry)}
      disabled={disabled}
      className="flex-row items-center gap-3 py-2.5 px-3 rounded-[12px]"
      style={({ pressed }) => ({
        opacity: pressed || disabled ? 0.6 : 1,
        backgroundColor: tk.surface2,
      })}
    >
      <Download size={13} strokeWidth={2} color={tk.text3} />
      <View className="flex-1">
        <Text className="text-[13px] font-geist-semibold text-text" numberOfLines={1}>
          {entry.name}
        </Text>
        <Text className="text-[11px] font-geist text-text3">
          {entry.createdAt.toLocaleString()}
        </Text>
      </View>
    </Pressable>
  );
}

function LocalBackupPanel({
  backups,
  backupLabel,
  backingUp,
  restoring,
  onBackup,
  onRestore,
}: {
  backups: LocalBackupEntry[];
  backupLabel: string | null;
  backingUp: boolean;
  restoring: boolean;
  onBackup: () => void;
  onRestore: (entry: LocalBackupEntry) => void;
}) {
  const { tk } = useTheme();
  return (
    <SectionCard>
      <SectionHeader
        icon={<HardDrive size={14} strokeWidth={2} color={tk.text2} />}
        label="Local Backup"
      />
      <SectionBody>
        <Text className="text-[13px] font-geist text-text3">
          Saved to <Text className="font-geist-semibold text-text2">Tally Backups/</Text> on your
          device. Visible in the Files app.
        </Text>

        <Text className="text-[12px] font-geist text-text3">
          {backupLabel ? `Last backup ${backupLabel}` : 'No local backup yet'}
        </Text>

        <ActionButton
          onPress={onBackup}
          disabled={backingUp}
          loading={backingUp}
          icon={<Upload size={14} strokeWidth={2} color={tk.text2} />}
          label="Back up now"
          loadingLabel="Backing up…"
        />

        {backups.length > 0 && (
          <View className="gap-2">
            <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-wider">
              Restore from
            </Text>
            {backups.map((entry) => (
              <BackupFileRow
                key={entry.uri}
                entry={entry}
                onRestore={onRestore}
                disabled={restoring}
              />
            ))}
          </View>
        )}
      </SectionBody>
    </SectionCard>
  );
}

function OnlineBackupPanel({
  enabled,
  backupLabel,
  backingUp,
  restoring,
  onToggle,
  onBackup,
  onRestore,
}: {
  enabled: boolean;
  backupLabel: string | null;
  backingUp: boolean;
  restoring: boolean;
  onToggle: (value: boolean) => void;
  onBackup: () => void;
  onRestore: () => void;
}) {
  const { tk } = useTheme();
  return (
    <SectionCard>
      <SectionHeader
        icon={<Cloud size={14} strokeWidth={2} color={tk.text2} />}
        label="Online Backup"
        right={<AppSwitch value={enabled} onValueChange={onToggle} />}
      />
      <SectionBody>
        <Text className="text-[13px] font-geist text-text3">
          Uploaded to Firebase Storage using an anonymous device ID — only you can access it.
        </Text>

        <Text className="text-[12px] font-geist text-text3">
          {backupLabel ? `Last backup ${backupLabel}` : 'No online backup yet'}
        </Text>

        {enabled && (
          <View className="flex-row gap-2">
            <ActionButton
              onPress={onBackup}
              disabled={backingUp}
              loading={backingUp}
              icon={<Upload size={14} strokeWidth={2} color={tk.text2} />}
              label="Back up"
              loadingLabel="Uploading…"
            />
            <ActionButton
              onPress={onRestore}
              disabled={restoring}
              loading={restoring}
              icon={<Download size={14} strokeWidth={2} color={tk.text2} />}
              label="Restore"
              loadingLabel="Restoring…"
            />
          </View>
        )}
      </SectionBody>
    </SectionCard>
  );
}

// ─── Sheet ────────────────────────────────────────────────────────────────────

interface SyncSheetProps {
  visible: boolean;
  onClose: () => void;
}

export function SyncSheet({ visible, onClose }: SyncSheetProps) {
  const { tk } = useTheme();
  const { mounted, dismiss, sheetStyle, backdropStyle } = useBottomSheet(
    visible,
    onClose,
    ANIM_MS,
    SCREEN_HEIGHT,
  );
  const [localBackups, setLocalBackups] = useState<LocalBackupEntry[]>([]);

  const {
    onlineBackupEnabled,
    localBackupLabel,
    onlineBackupLabel,
    backingUpLocal,
    backingUpOnline,
    restoringLocal,
    restoringOnline,
    error,
    clearError,
    runLocalBackup,
    runLocalRestore,
    runOnlineBackup,
    runOnlineRestore,
    enableOnlineBackup,
    disableOnlineBackup,
  } = useBackup();

  useEffect(() => {
    if (visible) {
      setLocalBackups(listLocalBackups());
    }
  }, [visible]);

  async function handleLocalBackup() {
    haptics.select();
    await runLocalBackup();
    setLocalBackups(listLocalBackups());
    dismiss(onClose);
    haptics.success();
  }

  async function handleLocalRestore(entry: LocalBackupEntry) {
    haptics.select();
    await runLocalRestore(entry.uri);
    dismiss(onClose);
    haptics.success();
  }

  async function handleOnlineToggle(value: boolean) {
    haptics.select();
    value ? await enableOnlineBackup() : await disableOnlineBackup();
  }

  async function handleOnlineBackup() {
    haptics.select();
    await runOnlineBackup();
    dismiss(onClose);
    haptics.success();
  }

  async function handleOnlineRestore() {
    haptics.select();
    await runOnlineRestore();
    dismiss(onClose);
    haptics.success();
  }

  if (!mounted) return null;

  return (
    <Modal transparent visible={visible} statusBarTranslucent animationType="none">
      <TouchableWithoutFeedback
        onPress={() => {
          clearError();
          dismiss(onClose);
        }}
      >
        <Animated.View
          className="absolute inset-0"
          style={[{ backgroundColor: 'rgba(0,0,0,0.45)' }, backdropStyle]}
        />
      </TouchableWithoutFeedback>

      <Animated.View
        className="absolute bottom-0 left-0 right-0 bg-surface rounded-t-[28px] pt-3"
        style={sheetStyle}
      >
        {/* Handle */}
        <View className="items-center mb-5">
          <View className="w-9 h-1 rounded-full bg-surface3" />
        </View>

        {/* Header */}
        <View className="flex-row items-center px-5 mb-5 gap-3">
          <View className="w-9 h-9 rounded-[12px] bg-accent-soft items-center justify-center">
            <RefreshCw size={16} className="text-accent" strokeWidth={2} />
          </View>
          <View className="flex-1">
            <Text className="text-[17px] font-geist-bold text-text">Backup & Restore</Text>
            <Text className="text-[12px] font-geist text-text3">
              Your data stays on-device — backups are yours
            </Text>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          bounces={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 16 }}
        >
          {error && (
            <View
              className="flex-row items-start gap-2 p-3 rounded-[12px]"
              style={{ backgroundColor: tk.negSoft }}
            >
              <AlertCircle size={15} strokeWidth={2} color={tk.neg} style={{ marginTop: 1 }} />
              <Text className="flex-1 text-[13px] font-geist" style={{ color: tk.neg }}>
                {error}
              </Text>
            </View>
          )}

          <LocalBackupPanel
            backups={localBackups}
            backupLabel={localBackupLabel}
            backingUp={backingUpLocal}
            restoring={restoringLocal}
            onBackup={handleLocalBackup}
            onRestore={handleLocalRestore}
          />

          <OnlineBackupPanel
            enabled={onlineBackupEnabled}
            backupLabel={onlineBackupLabel}
            backingUp={backingUpOnline}
            restoring={restoringOnline}
            onToggle={handleOnlineToggle}
            onBackup={handleOnlineBackup}
            onRestore={handleOnlineRestore}
          />
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}
