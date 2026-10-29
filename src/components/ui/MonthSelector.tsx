import { addMonths, format, parseISO } from 'date-fns';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-nativewind';
import { Pressable, Text, View } from 'react-native';
import { haptics } from '@/lib';

export function MonthSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (month: string) => void;
}) {
  const date = parseISO(`${value}-01`);
  function move(offset: number) {
    haptics.select();
    onChange(format(addMonths(date, offset), 'yyyy-MM'));
  }
  return (
    <View className="flex-row items-center justify-between p-1 rounded-[16px] border border-border bg-surface mb-3">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Previous month"
        onPress={() => move(-1)}
        className="w-11 h-11 items-center justify-center rounded-[12px] active:bg-surface2"
      >
        <ChevronLeftIcon size={18} className="text-text2" />
      </Pressable>
      <Text accessibilityLiveRegion="polite" className="text-[15px] font-geist-semibold text-text">
        {format(date, 'MMMM yyyy')}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Next month"
        onPress={() => move(1)}
        className="w-11 h-11 items-center justify-center rounded-[12px] active:bg-surface2"
      >
        <ChevronRightIcon size={18} className="text-text2" />
      </Pressable>
    </View>
  );
}
