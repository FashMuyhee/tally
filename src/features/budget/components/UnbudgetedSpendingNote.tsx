import { Text, View } from 'react-native';
import { Money } from '@/components/ui';
import { TABULAR } from '@/lib';
import { useAppStore } from '@/stores';

export function UnbudgetedSpendingNote({ amount }: { amount: number }) {
  const hidden = useAppStore((s) => s.hideBalances || s.privacyMode);
  if (amount <= 0) return null;

  return (
    <View className="rounded-xl bg-warn-soft px-3 py-3">
      <Text className="text-[12px] font-geist-semibold text-text2" style={TABULAR}>
        {hidden ? '••••' : <Money value={amount} />} spent without a category budget
      </Text>
      <Text className="text-[12px] font-geist text-text3 leading-[18px] mt-1">
        Included in income left and overall budget progress. Add a budget to track it by category.
      </Text>
    </View>
  );
}
