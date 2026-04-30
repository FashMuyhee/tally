export enum TransactionType {
  Expense = 'expense',
  Income = 'income',
  Savings = 'savings',
}

export enum CategoryType {
  Expense = 'expense',
  Income = 'income',
}

/** Period options used by the transaction filter bar. */
export enum FilterPeriod {
  All = 'all',
  Today = 'today',
  Yesterday = 'yesterday',
  ThisWeek = 'this_week',
  LastWeek = 'last_week',
  ThisMonth = 'this_month',
  LastMonth = 'last_month',
  ThisYear = 'this_year',
  LastYear = 'last_year',
  /** User-defined start/end date range. Requires `customRange` on the filter state. */
  Custom = 'custom',
}

/** Human-readable labels for FilterPeriod values. */
export const FILTER_PERIOD_LABELS: Record<FilterPeriod, string> = {
  [FilterPeriod.All]: 'All time',
  [FilterPeriod.Today]: 'Today',
  [FilterPeriod.Yesterday]: 'Yesterday',
  [FilterPeriod.ThisWeek]: 'This week',
  [FilterPeriod.LastWeek]: 'Last week',
  [FilterPeriod.ThisMonth]: 'This month',
  [FilterPeriod.LastMonth]: 'Last month',
  [FilterPeriod.ThisYear]: 'This year',
  [FilterPeriod.LastYear]: 'Last year',
  [FilterPeriod.Custom]: 'Custom range',
};
