import React from 'react';
import { Text, View } from 'react-native';
import { Card, Money } from '@/components/ui';
import type { BudgetProjection } from '@/lib';

type Props = {
  dailyAvg: number;
  remaining: number;
  projection: BudgetProjection;
  /** The month's spendable limit, for the projection to be judged against. */
  limit: number;
  /** A finished month has an outcome, not a projection. */
  isCurrentMonth: boolean;
  isFutureMonth?: boolean;
};

export function BudgetStatsRow({
  dailyAvg,
  remaining,
  projection,
  limit,
  isCurrentMonth,
  isFutureMonth,
}: Props) {
  const { projected, committed, runRate, excludedOutlier, reliable, spent } = projection;

  // A projection means nothing on its own — ₦325k reads as fine until you know
  // the budget is ₦40k — so it is coloured against the limit it will blow.
  const willOverspend = limit > 0 && projected > limit;

  const projectionCell = isFutureMonth
    ? { label: 'Spent + due', value: <Money value={spent + committed} short />, color: undefined }
    : !isCurrentMonth
      ? { label: 'Total', value: <Money value={spent} short />, color: undefined }
      : !reliable
        ? { label: 'Projected', value: <Text>—</Text>, color: 'text-text3' }
        : {
            label: 'Projected',
            value: <Money value={projected} short />,
            color: willOverspend ? 'text-neg' : 'text-pos',
          };

  const stats = [
    {
      label: 'Daily avg',
      value: isFutureMonth ? <Text>—</Text> : <Money value={dailyAvg} short />,
      color: undefined,
    },
    {
      label: 'Left',
      value: <Money value={remaining} short />,
      color: remaining > 0 ? 'text-pos' : 'text-neg',
    },
    projectionCell,
  ];

  return (
    <Card padding={0} className="mb-6">
      <View className="flex-row">
        {stats.map((stat, i) => (
          <View
            key={stat.label}
            className={`flex-1 items-center py-[14px] ${i < stats.length - 1 ? 'border-r border-border' : ''}`}
          >
            <Text className="text-[13px] font-geist text-text3 mb-[3px]">{stat.label}</Text>
            <Text className={`text-[15px] font-geist-mono-semibold ${stat.color ?? 'text-text'}`}>
              {stat.value}
            </Text>
          </View>
        ))}
      </View>

      {isFutureMonth && (
        <View className="px-4 pb-3">
          <Text className="text-[11px] font-geist text-text3 text-center">
            Assigned spending plus upcoming recurring expenses. A daily projection starts once the
            month is underway.
          </Text>
        </View>
      )}
      {isCurrentMonth && !reliable && (
        <View className="px-4 pb-3 -mt-1">
          <Text className="text-[11px] font-geist text-text3 text-center">
            A projection needs a few days of the month behind it.
          </Text>
        </View>
      )}

      {/* A number this consequential should show its working, or there is no
          way to tell a real problem from an artefact of one unusual purchase. */}
      {isCurrentMonth && reliable && (
        <View className="px-4 pb-[14px] -mt-1 gap-[3px]">
          <Text className="text-[11px] font-geist text-text3 text-center">
            <Money value={spent} short /> spent
            {committed > 0 && (
              <>
                {' · '}
                <Money value={committed} short /> due
              </>
            )}
            {runRate > 0 && (
              <>
                {' · '}
                <Money value={runRate} short /> at your usual rate
              </>
            )}
          </Text>
          {excludedOutlier > 0 && (
            <Text className="text-[11px] font-geist text-text3 text-center">
              One-off of <Money value={excludedOutlier} short /> left out of the rate.
            </Text>
          )}
        </View>
      )}
    </Card>
  );
}
