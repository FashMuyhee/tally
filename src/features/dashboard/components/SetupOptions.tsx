import { router } from 'expo-router';
import {
  ChevronRightIcon as ChevronRight,
  PiggyBankIcon as PiggyBank,
  ReceiptTextIcon as ReceiptText,
} from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { haptics, useTheme } from '@/lib';

type IconComponent = React.ComponentType<{
  size?: number;
  strokeWidth?: number;
  color?: string;
}>;

interface OptionProps {
  icon: IconComponent;
  title: string;
  description: string;
  emphasis: boolean;
  showBorder: boolean;
  onPress: () => void;
}

function SetupOption({
  icon: Icon,
  title,
  description,
  emphasis,
  showBorder,
  onPress,
}: OptionProps) {
  const { tk } = useTheme();

  return (
    <Pressable
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${description}`}
      className={`flex-row items-center gap-4 px-4 py-4 ${showBorder ? 'border-b border-border' : ''}`}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      <View
        className="w-11 h-11 rounded-[15px] items-center justify-center"
        style={{ backgroundColor: emphasis ? tk.accentSoft : tk.surface2 }}
      >
        <Icon size={20} strokeWidth={1.8} color={emphasis ? tk.accent : tk.text2} />
      </View>

      <View className="flex-1">
        <Text className="text-[15px] font-geist-semibold text-text mb-[2px]">{title}</Text>
        <Text className="text-[12.5px] font-geist text-text3 leading-[17px]">{description}</Text>
      </View>

      <ChevronRight size={16} color={tk.text3} strokeWidth={2} />
    </Pressable>
  );
}

/**
 * The two things that turn an empty dashboard into a working one. Neither is a
 * prerequisite for the other, so both are offered as real, tappable rows
 * rather than one button and a text link. The budget is only weighted first
 * because it is the number the rest of the app measures against.
 */
export function SetupOptions() {
  return (
    <View className="rounded-[20px] bg-surface border border-border overflow-hidden">
      <SetupOption
        icon={PiggyBank}
        title="Set a budget"
        description="Cap what you plan to spend this month"
        emphasis
        showBorder
        onPress={() => router.push('/budget/add' as never)}
      />
      <SetupOption
        icon={ReceiptText}
        title="Log a transaction"
        description="Record something you spent or earned"
        emphasis={false}
        showBorder={false}
        onPress={() => router.push('/(modals)/add-transaction' as never)}
      />
    </View>
  );
}
