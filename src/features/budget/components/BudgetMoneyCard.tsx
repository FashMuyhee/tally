import { ArrowDownLeftIcon, ArrowUpRightIcon, CornerDownRightIcon } from 'lucide-nativewind';
import { Text, View } from 'react-native';
import { Money } from '@/components/ui';
import { TABULAR } from '@/lib';
import { useAppStore } from '@/stores';

type Props = {
  monthLabel: string;
  income: number;
  spent: number;
  earlyIncome: number;
  earlySpent: number;
  /** Shortfall carried in from earlier months, ≤ 0. */
  carried: number;
  previousMonthLabel: string;
};
export function BudgetMoneyCard({
  monthLabel,
  income,
  spent,
  earlyIncome,
  earlySpent,
  carried,
  previousMonthLabel,
}: Props) {
  const hidden = useAppStore((s) => s.hideBalances);
  const remaining = income - spent + carried;
  return (
    <View className="rounded-[24px] bg-surface border border-border overflow-hidden mb-4">
      <View className="px-5 pt-5 pb-4">
        <Text className="text-[11px] font-geist-semibold uppercase tracking-[1px] text-text3">
          {monthLabel}&rsquo;s money
        </Text>
        <Text
          className={`text-[40px] font-geist-bold tracking-[-1.5px] mt-2 ${remaining < 0 ? 'text-neg' : 'text-text'}`}
          style={TABULAR}
        >
          {hidden ? '••••' : <Money value={remaining} />}
        </Text>
        <Text className="text-[13px] font-geist text-text2 mt-1">
          {remaining < 0 ? 'Spent beyond assigned income' : 'Income left after spending'}
        </Text>
        {carried < 0 && (
          <Text className="text-[12px] font-geist text-warn mt-1" style={TABULAR}>
            {hidden ? (
              `After ${previousMonthLabel}'s shortfall`
            ) : (
              <>
                After <Money value={-carried} short /> short from {previousMonthLabel}
              </>
            )}
          </Text>
        )}
        <View className="flex-row mt-5 pt-4 border-t border-border">
          <View className="flex-1 pr-4 border-r border-border">
            <View className="flex-row items-center gap-1 mb-1">
              <ArrowDownLeftIcon size={13} className="text-pos" />
              <Text className="text-[12px] font-geist text-text3">Income assigned</Text>
            </View>
            <Text className="text-[17px] font-geist-semibold text-text" style={TABULAR}>
              {hidden ? '••••' : <Money value={income} short />}
            </Text>
          </View>
          <View className="flex-1 pl-4">
            <View className="flex-row items-center gap-1 mb-1">
              <ArrowUpRightIcon size={13} className="text-text3" />
              <Text className="text-[12px] font-geist text-text3">Spent from this month</Text>
            </View>
            <Text className="text-[17px] font-geist-semibold text-text" style={TABULAR}>
              {hidden ? '••••' : <Money value={spent} short />}
            </Text>
          </View>
        </View>
      </View>
      {(earlyIncome > 0 || earlySpent > 0) && (
        <View className="flex-row items-start gap-2 px-5 py-3 bg-accent-soft">
          <CornerDownRightIcon size={15} className="text-accent mt-[2px]" />
          <View className="flex-1">
            <Text className="text-[12px] font-geist-semibold text-text2">
              A head start on {monthLabel}
            </Text>
            <Text className="text-[12px] font-geist text-text2 mt-1 leading-[18px]" style={TABULAR}>
              {hidden ? (
                'Includes income or spending recorded before this month began.'
              ) : (
                <>
                  {earlyIncome > 0 ? (
                    <>
                      <Money value={earlyIncome} short /> income
                    </>
                  ) : null}
                  {earlyIncome > 0 && earlySpent > 0 ? ' and ' : ''}
                  {earlySpent > 0 ? (
                    <>
                      <Money value={earlySpent} short /> spending
                    </>
                  ) : null}
                  {' recorded earlier, assigned here.'}
                </>
              )}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}
