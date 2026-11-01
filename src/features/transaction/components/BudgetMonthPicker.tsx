import { format, parseISO } from 'date-fns';
import { CalendarDaysIcon, CheckIcon } from 'lucide-nativewind';
import { Pressable, Text, View } from 'react-native';
import { haptics, isAssignableBudgetMonth, nextBudgetMonth } from '@/lib';

type Props = { date: Date; value: string | null; onChange: (month: string | null) => void };
export function BudgetMonthPicker({ date, value, onChange }: Props) {
  const dateKey = format(date, 'yyyy-MM-dd');
  const ownMonth = format(date, 'yyyy-MM');
  const nextMonth = nextBudgetMonth(dateKey);
  const valid = isAssignableBudgetMonth(dateKey, value);
  const selected = value ?? ownMonth;
  const crossesYear = ownMonth.slice(0, 4) !== nextMonth.slice(0, 4);
  return (
    <View className="mb-4">
      <View className="flex-row items-center justify-between gap-2 rounded-[14px] bg-surface2 px-3 py-1">
        <View className="flex-row items-center gap-[6px] shrink">
          <CalendarDaysIcon size={14} className="text-text3" />
          <Text className="text-[12px] font-geist-medium text-text2">Budget month</Text>
        </View>
        <View className="flex-row items-center gap-1">
          {[
            { month: ownMonth, caption: 'Transaction month' },
            { month: nextMonth, caption: 'Next month' },
          ].map((option) => {
            const active = selected === option.month;
            return (
              <Pressable
                key={option.month}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                accessibilityLabel={`${option.caption}, ${format(parseISO(`${option.month}-01`), 'MMMM yyyy')}`}
                onPress={() => {
                  if (active) return;
                  haptics.select();
                  onChange(option.month === ownMonth ? null : option.month);
                }}
                className="min-h-11 justify-center"
              >
                <View
                  className={`flex-row items-center justify-center gap-1 rounded-[10px] px-[10px] py-2 ${active ? 'bg-accent-soft' : 'bg-transparent'}`}
                >
                  {active && <CheckIcon size={12} className="text-accent" />}
                  <Text
                    className={`text-[12px] ${active ? 'font-geist-semibold text-accent' : 'font-geist-medium text-text3'}`}
                  >
                    {format(parseISO(`${option.month}-01`), crossesYear ? 'MMM yy' : 'MMM')}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
      {(!valid || selected === nextMonth) && (
        <Text
          accessibilityLiveRegion="polite"
          className={`text-[11px] font-geist mt-[6px] px-1 leading-[16px] ${valid ? 'text-text3' : 'text-neg'}`}
        >
          {!valid
            ? 'Choose the transaction month or next month to save.'
            : `Recorded ${format(date, 'd MMM')}, counted in ${format(parseISO(`${nextMonth}-01`), 'MMMM')}.`}
        </Text>
      )}
    </View>
  );
}
