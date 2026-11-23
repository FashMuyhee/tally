import {
  CreditCardIcon as CreditCard,
  LogOutIcon as LogOut,
  MoonIcon as Moon,
  ShieldIcon as Shield,
  SmartphoneIcon as Smartphone,
  InfoIcon,
  RouteIcon as Route,
  TagIcon as Tag,
  Trash2Icon as Trash2,
  WalletIcon as Wallet,
  HandCoinsIcon as HandCoins,
  BellIcon as Bell,
  ZapIcon as Zap,
  VibrateIcon as Vibrate,
} from 'lucide-nativewind';
import React from 'react';
import { Text, View } from 'react-native';
import { Screen } from '@/components/layout';
import { ConfirmSheet } from '@/components/ui';
import { WalkthroughTarget } from '@/components/walkthrough';
import {
  AvatarSheet,
  CurrencySheet,
  NotificationsSheet,
  ResetOverlay,
  SettingsRow,
  SettingsSection,
  UserCard,
} from '@/features/profile/components';
import { useProfileSettings, useResetData } from '@/features/profile/hooks';
import { pushOnce } from '@/lib';

export default function Profile() {
  const settings = useProfileSettings();
  const reset = useResetData();

  return (
    <View className="flex-1 bg-bg">
      <Screen scroll padBottom={120}>
        <View className="px-5 pt-2 pb-4">
          <Text className="text-[32px] font-geist-bold text-text tracking-[-1px]">Profile</Text>
        </View>

        <WalkthroughTarget id="profile-settings" className="px-4 gap-5">
          <UserCard
            name={settings.name}
            email={settings.email}
            emailVerified={settings.emailVerified}
            avatarSeed={settings.avatarSeed}
            onPressAvatar={settings.openAvatarSheet}
          />

          <SettingsSection title="Preferences" delay={100}>
            <SettingsRow
              icon={<Wallet size={16} className="text-text2" strokeWidth={2} />}
              label="Budgets"
              value={settings.budgetCount > 0 ? `${settings.budgetCount} this month` : 'None set'}
              onPress={() => pushOnce('/budget' as never)}
            />
            <SettingsRow
              icon={<HandCoins size={16} className="text-text2" strokeWidth={2} />}
              label="Debts"
              value={settings.debtLabel}
              onPress={() => pushOnce('/debts' as never)}
            />
            <SettingsRow
              icon={<Tag size={16} className="text-text2" strokeWidth={2} />}
              label="Categories"
              value={settings.categoryCount.toString()}
              onPress={() => pushOnce('/(modals)/categories' as never)}
            />
            <SettingsRow
              icon={<Moon size={16} className="text-text2" strokeWidth={2} />}
              label="Appearance"
              value={settings.themeLabel}
              onPress={settings.cycleTheme}
            />
            <SettingsRow
              icon={<CreditCard size={16} className="text-text2" strokeWidth={2} />}
              label="Currency"
              value={`${settings.currencySymbol} ${settings.currencyCode}`}
              onPress={settings.openCurrencySheet}
              last
            />
          </SettingsSection>

          <SettingsSection title="Alerts" delay={140}>
            <SettingsRow
              icon={<Bell size={16} className="text-text2" strokeWidth={2} />}
              label="Notifications"
              value={settings.notificationsLabel}
              onPress={settings.openNotificationsSheet}
              last
            />
          </SettingsSection>

          <SettingsSection title="Privacy" delay={150}>
            <SettingsRow
              icon={<Smartphone size={16} className="text-text2" strokeWidth={2} />}
              label="App lock"
              isToggle
              toggleValue={settings.appLockEnabled}
              onToggleChange={settings.setAppLockEnabled}
            />
            <SettingsRow
              icon={<Shield size={16} className="text-text2" strokeWidth={2} />}
              label="Hide balances"
              isToggle
              toggleValue={settings.hideBalances}
              onToggleChange={settings.setHideBalances}
            />
            <SettingsRow
              icon={<Vibrate size={16} className="text-text2" strokeWidth={2} />}
              label="Shake for privacy mode"
              isToggle
              toggleValue={settings.shakeToPrivacyEnabled}
              onToggleChange={settings.setShakeToPrivacyEnabled}
            />
            <SettingsRow
              icon={<Zap size={16} className="text-text2" strokeWidth={2} />}
              label="Haptic feedback"
              isToggle
              toggleValue={settings.hapticsEnabled}
              onToggleChange={settings.setHapticsEnabled}
              last
            />
          </SettingsSection>

          <SettingsSection title="About" delay={200}>
            <SettingsRow
              icon={<Route size={16} className="text-text2" strokeWidth={2} />}
              label="Replay walkthrough"
              onPress={settings.handleReplayWalkthrough}
            />
            <SettingsRow
              icon={<InfoIcon size={16} className="text-text2" strokeWidth={2} />}
              label="Version"
              value={settings.appVersion}
              showChevron={false}
              last
            />
          </SettingsSection>

          <SettingsSection title="Account" delay={250}>
            <SettingsRow
              icon={<LogOut size={16} className="text-neg" strokeWidth={2} />}
              label="Sign out"
              danger
              showChevron={false}
              onPress={settings.openSignOutConfirm}
            />
            <SettingsRow
              icon={<Trash2 size={16} className="text-neg" strokeWidth={2} />}
              label="Reset all data"
              danger
              showChevron={false}
              onPress={reset.openConfirm}
              last
            />
          </SettingsSection>
        </WalkthroughTarget>
      </Screen>

      <AvatarSheet visible={settings.avatarSheetOpen} onClose={settings.closeAvatarSheet} />

      <CurrencySheet
        visible={settings.currencySheetOpen}
        currentCode={settings.currencyCode}
        onSelect={settings.handleCurrencySelect}
        onClose={settings.closeCurrencySheet}
      />

      <NotificationsSheet
        visible={settings.notificationsSheetOpen}
        onClose={settings.closeNotificationsSheet}
      />

      <ConfirmSheet
        visible={settings.signOutConfirmOpen}
        title="Sign out"
        message="You'll need to sign back in to access your data."
        confirmLabel="Sign out"
        danger
        onConfirm={settings.doSignOut}
        onCancel={settings.closeSignOutConfirm}
      />

      <ConfirmSheet
        visible={reset.confirmOpen}
        title="Reset all data"
        message="This will permanently delete all transactions, budgets, and custom categories. Default categories will be restored. This cannot be undone."
        confirmLabel="Reset"
        danger
        onConfirm={reset.confirmReset}
        onCancel={reset.closeConfirm}
      />

      <ResetOverlay {...reset.overlay} />
    </View>
  );
}
