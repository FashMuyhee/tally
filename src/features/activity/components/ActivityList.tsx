import { FlashList, type ListRenderItem } from '@shopify/flash-list';
import { format, parseISO } from 'date-fns';
import { RepeatIcon as Repeat } from 'lucide-nativewind';
import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { CatChip } from '@/components/ui';
import type { TransactionWithCategory } from '@/db/queries';
import {
  flowTotals,
  formatDate,
  formatMoney,
  formatTime,
  haptics,
  isBudgetMonth,
  pushOnce,
  spokenNet,
  TABULAR,
  TransactionType,
} from '@/lib';
import { useAppStore } from '@/stores';

type DayGroup = [date: string, transactions: TransactionWithCategory[]];

/** Where a row sits in its day's card. Each is its own FlashList item type. */
type Shape = 'only' | 'first' | 'mid' | 'last';

interface DayItem {
  kind: 'day';
  key: string;
  title: string;
  net: string | null;
  netUp: boolean;
  spoken: string | null;
}

interface RowItem {
  kind: Shape;
  key: string;
  id: string;
  title: string;
  meta: string;
  tag: string | null;
  amount: string;
  isIncome: boolean;
  isRecurring: boolean;
  icon: string;
  color: string;
  softColor: string;
  spoken: string;
}

type Item = DayItem | RowItem;

/**
 * The card each row draws for itself. Fixed per item type, so a recycled cell
 * never changes its corners or borders — on Android a reused view whose
 * rounded clipping changed stopped drawing its content, leaving blank rows.
 */
const SHAPE_CLASS: Record<Shape, string> = {
  only: 'rounded-[20px] border mb-5',
  first: 'rounded-t-[20px] border-t border-x',
  mid: 'border-x',
  last: 'rounded-b-[20px] border-b border-x mb-5',
};

function shapeOf(i: number, count: number): Shape {
  if (count === 1) return 'only';
  if (i === 0) return 'first';
  return i === count - 1 ? 'last' : 'mid';
}

/** Everything a row prints, worked out once per data change, not per render. */
function toRow(tx: TransactionWithCategory, shape: Shape, symbol: string): RowItem {
  const isIncome = tx.type === TransactionType.Income;
  const categoryName = tx.categoryName ?? 'Other';
  const assignment =
    isBudgetMonth(tx.budgetMonth) && tx.budgetMonth !== tx.date?.slice(0, 7)
      ? `${format(parseISO(`${tx.budgetMonth}-01`), 'MMM yyyy')} budget`
      : null;
  const when = tx.time ? formatTime(tx.time) : null;
  const count = tx.items?.length ?? 0;
  const items = count > 0 ? `${count} ${count === 1 ? 'item' : 'items'}` : null;
  const isRecurring = !!(tx.isRecurring || tx.recurringSourceId);
  const money = formatMoney(tx.amount, symbol);

  return {
    kind: shape,
    key: tx.id,
    id: tx.id,
    title: tx.merchant,
    meta: [categoryName, assignment, when, items].filter(Boolean).join(' · '),
    tag: tx.tags?.[0] ?? null,
    amount: `${isIncome ? '+' : ''}${money}`,
    isIncome,
    isRecurring,
    icon: tx.categoryIcon ?? 'MoreHorizontal',
    color: tx.categoryColor ?? '#999',
    softColor: tx.categorySoftColor ?? 'rgba(128,128,128,0.1)',
    spoken: [
      tx.merchant,
      `${money} ${isIncome ? 'received' : 'spent'}`,
      categoryName,
      assignment,
      when,
      items,
      isRecurring ? 'recurring' : null,
      tx.tags?.length ? `tagged ${tx.tags.join(', ')}` : null,
    ]
      .filter(Boolean)
      .join(', '),
  };
}

function toItems(groups: DayGroup[], symbol: string): Item[] {
  const out: Item[] = [];
  for (const [date, txs] of groups) {
    const { net } = flowTotals(txs);
    out.push({
      kind: 'day',
      key: `day-${date}`,
      title: formatDate(date),
      net: net === 0 ? null : `${net > 0 ? '+' : ''}${formatMoney(Math.abs(net), symbol)}`,
      netUp: net > 0,
      spoken: net === 0 ? null : spokenNet(net, symbol),
    });
    txs.forEach((tx, i) => out.push(toRow(tx, shapeOf(i, txs.length), symbol)));
  }
  return out;
}

interface Props {
  groups: DayGroup[];
  ListEmptyComponent: React.ReactElement;
}

/**
 * Activity: day headers and transaction rows in one flat, virtualised list.
 *
 * Built for recycling. Rows are uniform and cheap — every string is prepared
 * in `toItems`, so binding a recycled cell to a new transaction only swaps
 * text — and each position in a day's card (only, first, middle, last) is a
 * separate item type with fixed styling, so a cell is only ever reused for the
 * same shape. Rows press with a background change rather than an animated
 * scale; there is no Reanimated view per row.
 */
export function ActivityList({ groups, ListEmptyComponent }: Props) {
  const symbol = useAppStore((s) => s.user?.currencySymbol) ?? '₦';
  const items = useMemo(() => toItems(groups, symbol), [groups, symbol]);

  return (
    <FlashList
      data={items}
      keyExtractor={keyOf}
      getItemType={typeOf}
      renderItem={renderItem}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 }}
      maintainVisibleContentPosition={{ disabled: true }}
      ListEmptyComponent={ListEmptyComponent}
    />
  );
}

const keyOf = (item: Item) => item.key;
const typeOf = (item: Item) => item.kind;
const renderItem: ListRenderItem<Item> = ({ item }) =>
  item.kind === 'day' ? <DayHeader item={item} /> : <Row item={item} />;

const DayHeader = React.memo(function DayHeader({ item }: { item: DayItem }) {
  return (
    <View className="flex-row justify-between items-center mb-2 px-1">
      <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px]">
        {item.title}
      </Text>
      {item.net !== null && (
        <Text
          className={`text-[13px] font-geist-medium ${item.netUp ? 'text-pos' : 'text-text3'}`}
          style={TABULAR}
          accessibilityLabel={item.spoken ?? undefined}
        >
          {item.net}
        </Text>
      )}
    </View>
  );
});

const Row = React.memo(function Row({ item }: { item: RowItem }) {
  return (
    <Pressable
      onPress={() => {
        haptics.tap();
        pushOnce(`/(modals)/transaction/${item.id}` as never);
      }}
      accessibilityRole="button"
      accessibilityLabel={item.spoken}
      accessibilityHint="Opens the transaction"
      className={`flex-row items-center px-4 py-3 bg-surface border-border active:bg-surface2 ${SHAPE_CLASS[item.kind]}`}
    >
      {(item.kind === 'mid' || item.kind === 'last') && (
        <View className="absolute top-0 left-[68px] right-0 h-px bg-border" />
      )}
      <CatChip
        icon={item.icon}
        color={item.color}
        softColor={item.softColor}
        size={40}
        radius={12}
      />
      <View className="flex-1 ml-3 mr-3">
        <Text className="text-[15px] font-geist-semibold text-text" numberOfLines={1}>
          {item.title}
        </Text>
        <View className="flex-row items-center mt-[2px]">
          {item.isRecurring && <Repeat size={11} className="text-text3 mr-1" strokeWidth={2.4} />}
          <Text className="text-[12.5px] font-geist text-text3 shrink" numberOfLines={1}>
            {item.meta}
            {item.tag ? <Text className="text-accent">{` · #${item.tag}`}</Text> : null}
          </Text>
        </View>
      </View>
      <Text
        className={`text-[15px] font-geist-semibold tracking-[-0.2px] ${item.isIncome ? 'text-pos' : 'text-text'}`}
        style={TABULAR}
      >
        {item.amount}
      </Text>
    </Pressable>
  );
});
