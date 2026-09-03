import { BellIcon as Bell } from 'lucide-nativewind';
import React from 'react';
import {
  Dimensions,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { toast } from 'sonner-native';
import { AppSwitch } from '@/components/ui';
import { useBottomSheet } from '@/hooks';
import { hasNotificationPermission, requestNotificationPermission, useTheme } from '@/lib';
import { useAppStore } from '@/stores';

const ANIM_MS = 240;
const SCREEN_HEIGHT = Dimensions.get('screen').height;

interface Props {
  visible: boolean;
  onClose: () => void;
}

/**
 * Every notification the app can fire, in one place.
 *
 * Turning the master switch on prompts for permission the first time. If the
 * user has revoked it in Settings since, the sheet says so and offers a jump
 * to the OS settings — asking again from JS won't work once denied.
 */
export function NotificationsSheet({ visible, onClose }: Props) {
  const { mounted, dismiss, sheetStyle, backdropStyle } = useBottomSheet(
    visible,
    onClose,
    ANIM_MS,
    SCREEN_HEIGHT,
  );
  const { tk } = useTheme();

  const prefs = useAppStore((s) => s.notificationPrefs);
  const setPrefs = useAppStore((s) => s.setNotificationPrefs);

  async function handleMasterToggle(next: boolean) {
    if (!next) {
      setPrefs({ enabled: false });
      return;
    }

    const granted = (await hasNotificationPermission()) || (await requestNotificationPermission());
    if (!granted) {
      // Once denied at the OS level a second requestPermissions is a no-op, so
      // the switch flips back and the user gets pointed at Settings instead.
      toast.error('Turn on notifications in Settings to receive alerts', {
        action: { label: 'Open', onClick: () => Linking.openSettings() },
      });
      setPrefs({ enabled: false });
      return;
    }
    setPrefs({ enabled: true });
  }

  if (!mounted) return null;

  return (
    <Modal transparent visible={visible} statusBarTranslucent animationType="none">
      <TouchableWithoutFeedback onPress={() => dismiss(onClose)}>
        <Animated.View
          className="absolute inset-0"
          style={[{ backgroundColor: 'rgba(0,0,0,0.45)' }, backdropStyle]}
        />
      </TouchableWithoutFeedback>

      <Animated.View
        className="absolute bottom-0 left-0 right-0 bg-surface rounded-t-[28px] pb-10 pt-3"
        style={sheetStyle}
      >
        <View className="items-center mb-5">
          <View className="w-9 h-1 rounded-full bg-surface3" />
        </View>

        <View className="flex-row items-center px-5 mb-5 gap-3">
          <View className="w-9 h-9 rounded-[12px] bg-accent-soft items-center justify-center">
            <Bell size={16} color={tk.accent} strokeWidth={2} />
          </View>
          <View className="flex-1">
            <Text className="text-[17px] font-geist-bold text-text">Notifications</Text>
            <Text className="text-[12px] font-geist text-text3">
              Local only — never leaves the device
            </Text>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 10, gap: 12 }}
        >
          <Row
            title="Enable notifications"
            subtitle={prefs.enabled ? 'On for this account' : 'Off — nothing is scheduled'}
            value={prefs.enabled}
            onChange={handleMasterToggle}
          />

          <View
            style={{ opacity: prefs.enabled ? 1 : 0.4 }}
            pointerEvents={prefs.enabled ? 'auto' : 'none'}
          >
            <View className="gap-2">
              <Row
                title="Budget alerts"
                subtitle="Fires as you cross a threshold or overspend"
                value={prefs.budgetAlerts}
                onChange={(v) => setPrefs({ budgetAlerts: v })}
              />
              <Row
                title="Bills due tomorrow"
                subtitle="Once per recurring transaction, the day before at 9am"
                value={prefs.billsDue}
                onChange={(v) => setPrefs({ billsDue: v })}
              />
              <Row
                title="Daily log reminder"
                subtitle={`A quick nudge at ${prefs.logReminderTime}`}
                value={prefs.logReminder}
                onChange={(v) => setPrefs({ logReminder: v })}
              />
              <Row
                title="Month-end summary"
                subtitle="How the month landed against your budgets"
                value={prefs.monthEnd}
                onChange={(v) => setPrefs({ monthEnd: v })}
              />
            </View>
          </View>
        </ScrollView>

        <View className="px-5 pt-2">
          <Pressable
            onPress={() => dismiss(onClose)}
            className="h-14 rounded-[28px] bg-text items-center justify-center"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Text className="text-[15px] font-geist-semibold text-bg">Done</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
}

function Row({
  title,
  subtitle,
  value,
  onChange,
}: {
  title: string;
  subtitle: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View className="bg-surface2 rounded-[14px] border border-border p-[14px] flex-row items-center gap-3">
      <View className="flex-1">
        <Text className="text-[14px] font-geist-medium text-text">{title}</Text>
        <Text className="text-[12px] font-geist text-text3 mt-[2px]">{subtitle}</Text>
      </View>
      <AppSwitch value={value} onValueChange={onChange} />
    </View>
  );
}
