/* eslint-env node */
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const cache = new Map();
const writes = [];
const queries = {
  occurrenceId: (id, date) => `${id}_r${date.replaceAll('-', '')}`,
  commitRecurringOccurrences: async (uid, id, records) => writes.push(...records),
};
function load(relative) {
  const filename = path.resolve(__dirname, '..', relative);
  if (cache.has(filename)) return cache.get(filename).exports;
  const module = { exports: {} };
  cache.set(filename, module);
  const code = ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const localRequire = (name) => {
    if (name === '@/db/queries') return queries;
    if (name === './budget-month') return load('src/lib/budget-month/index.ts');
    if (name.startsWith('.'))
      return load(
        path.relative(
          path.resolve(__dirname, '..'),
          path.resolve(path.dirname(filename), `${name}.ts`),
        ),
      );
    return require(name);
  };
  vm.runInThisContext(`(function(require,module,exports){${code}\n})`, { filename })(
    localRequire,
    module,
    module.exports,
  );
  return module.exports;
}
const {
  transactionBudgetMonth,
  occurrenceBudgetMonth,
  isBudgetMonth,
  isAssignableBudgetMonth,
  assertBudgetMonthAssignment,
  nextBudgetMonth,
  transactionsForBudgetMonth,
} = load('src/lib/budget-month/index.ts');
const {
  createBudgetResolver,
  budgetAlertFor,
  projectBudgetSpend,
  budgetMonthSummary,
  carriedShortfall,
} = load('src/lib/budgets.ts');
const { formatMoney } = load('src/lib/format.ts');
const { forecastUpcoming, forecastBudgetExpenses } = load('src/lib/forecast.ts');
const { materialiseRecurringTransactions } = load('src/lib/materialise.ts');
const tx = (id, amount, extra = {}) => ({
  id,
  amount,
  date: '2026-09-26',
  categoryId: 'food',
  type: 'expense',
  ...extra,
});
const budget = (month, extra = {}) => ({
  id: month,
  month,
  categoryId: 'food',
  amount: 100,
  rollOver: false,
  alertThreshold: 0.8,
  ...extra,
});

test('legacy transactions use actual month; invalid assignments safely fall back', () => {
  assert.equal(transactionBudgetMonth(tx('a', 10)), '2026-09');
  assert.equal(transactionBudgetMonth(tx('a', 10, { budgetMonth: '2026-13' })), '2026-09');
  assert.equal(isBudgetMonth('2026-00'), false);
  assert.equal(isBudgetMonth(['2026-10']), false);
});
test('September spending assigned to October consumes only October and excludes income', () => {
  const resolver = createBudgetResolver(
    [],
    [
      tx('a', 20),
      tx('b', 40, { budgetMonth: '2026-10' }),
      tx('c', 500, { type: 'income', budgetMonth: '2026-10' }),
    ],
  );
  assert.equal(resolver.spendFor('food', '2026-09'), 20);
  assert.equal(resolver.spendFor('food', '2026-10'), 40);
});
test('moving an expense updates rollover and the new month without double counting', () => {
  const budgets = [budget('2026-09'), budget('2026-10', { rollOver: true })];
  const before = createBudgetResolver(budgets, [tx('a', 80)]);
  const after = createBudgetResolver(budgets, [tx('a', 80, { budgetMonth: '2026-10' })]);
  assert.equal(before.effective(budgets[1]).total, 120);
  assert.equal(after.effective(budgets[1]).total, 200);
  assert.equal(after.spendFor('food', '2026-10'), 80);
});
test('save alerts target the assigned month and exclude an edited row exactly once', () => {
  const result = budgetAlertFor({
    budgets: [budget('2026-10')],
    transactions: [tx('old', 99), tx('saved', 90, { budgetMonth: '2026-10' })],
    categoryId: 'food',
    categoryName: 'Food',
    date: '2026-09-26',
    budgetMonth: '2026-10',
    amount: 85,
    type: 'expense',
    excludeTransactionId: 'saved',
  });
  assert.equal(result.spent, 85);
  assert.equal(result.level, 'warning');
});
test('recurring assignments advance across year boundaries, default series remain calendar based', () => {
  const template = tx('salary', 500, { date: '2026-12-26', budgetMonth: '2027-01' });
  assert.equal(occurrenceBudgetMonth(template, '2027-01-26'), '2027-02');
  assert.equal(occurrenceBudgetMonth(tx('plain', 10), '2026-10-26'), null);
});
test('future planning includes known spending and commitments without inventing a daily rate', () => {
  const result = projectBudgetSpend({
    monthTransactions: [tx('a', 40, { budgetMonth: '2026-10' })],
    committed: 20,
    daysElapsed: 0,
    daysInMonth: 31,
    rateMonth: '2026-10',
  });
  assert.equal(result.projected, 60);
  assert.equal(result.dailyRate, 0);
  assert.equal(result.reliable, false);
});
test('early purchases do not inflate the next month daily spending rate', () => {
  const result = projectBudgetSpend({
    monthTransactions: [
      tx('a', 100, { budgetMonth: '2026-10' }),
      tx('b', 10, { date: '2026-10-03' }),
    ],
    committed: 0,
    daysElapsed: 5,
    daysInMonth: 31,
    rateMonth: '2026-10',
  });
  assert.equal(result.spent, 110);
  assert.equal(result.dailyRate, 2);
});
test('forecasts exclude shifted expenses from calendar-month commitments', () => {
  const template = tx('rent', 50, {
    date: '2026-08-26',
    budgetMonth: '2026-09',
    isRecurring: true,
    recurringPeriod: 'monthly',
    recurringNextDate: '2026-09-26',
  });
  const result = forecastUpcoming([template], 10, new Date(2026, 8, 20));
  assert.equal(result.items[0].budgetMonth, '2026-10');
  assert.equal(result.committedThisMonth, 0);
});
test('materialised occurrences match forecasts and never inherit a frozen budget month', async () => {
  writes.length = 0;
  const template = tx('rent', 50, {
    date: '2025-08-26',
    budgetMonth: '2025-09',
    isRecurring: true,
    recurringPeriod: 'monthly',
    recurringNextDate: '2025-09-26',
  });
  await materialiseRecurringTransactions('owner', [template]);
  assert.ok(writes.length > 0);
  assert.equal(writes[0].budgetMonth, '2025-10');
  assert.equal(writes[0].date, '2025-09-26');
  assert.equal(writes[0].isRecurring, false);
});

test('a materialised occurrence is not counted a second time as upcoming', () => {
  const template = tx('rent', 50, {
    date: '2026-08-26',
    budgetMonth: '2026-09',
    isRecurring: true,
    recurringPeriod: 'monthly',
    recurringNextDate: '2026-09-26',
  });
  const existing = tx('rent_r20260926', 50, { budgetMonth: '2026-10', recurringSourceId: 'rent' });
  const result = forecastUpcoming([template, existing], 10, new Date(2026, 8, 20));
  assert.equal(result.items.length, 0);
  assert.equal(result.committed, 0);
});

test('legacy invalid offsets do not propagate into new recurring transactions', () => {
  const template = tx('bill', 50, {
    date: '2026-09-26',
    budgetMonth: '2026-08',
    isRecurring: true,
    recurringPeriod: 'monthly',
    recurringNextDate: '2026-10-26',
  });
  const result = forecastBudgetExpenses([template], '2026-10', new Date(2026, 8, 27));
  assert.equal(result.length, 1);
  assert.equal(result[0].date, '2026-10-26');
  assert.equal(result[0].budgetMonth, null);
});

test('income and expenses can only be assigned to their actual month or the next month', () => {
  assert.equal(isAssignableBudgetMonth('2026-11-01', null), true);
  assert.equal(isAssignableBudgetMonth('2026-11-01', '2026-11'), true);
  assert.equal(isAssignableBudgetMonth('2026-11-01', '2026-12'), true);
  for (const month of ['2026-10', '2027-01', '2027-02', 'bad-month', 12, ['2026-12']]) {
    assert.equal(isAssignableBudgetMonth('2026-11-01', month), false);
    assert.throws(() => assertBudgetMonthAssignment('2026-11-01', month));
  }
  assert.throws(() => assertBudgetMonthAssignment(undefined, '2026-12'));
  assert.doesNotThrow(() => assertBudgetMonthAssignment(undefined, undefined));
});

test('next-month choices handle December and leap years correctly', () => {
  assert.equal(nextBudgetMonth('2026-12-31'), '2027-01');
  assert.equal(isAssignableBudgetMonth('2026-12-31', '2027-01'), true);
  assert.equal(isAssignableBudgetMonth('2026-12-31', '2027-02'), false);
  assert.equal(nextBudgetMonth('2028-01-31'), '2028-02');
  assert.equal(nextBudgetMonth('2028-02-29'), '2028-03');
});

test('dashboard month flow counts early salary and expenses once, and excludes money set aside for next month', () => {
  const { flowTotals } = load('src/lib/totals.ts');
  const ledger = [
    tx('salary', 450000, { type: 'income', date: '2026-10-26', budgetMonth: '2026-11' }),
    tx('early-purchase', 123000, { date: '2026-10-28', budgetMonth: '2026-11' }),
    tx('nov-purchase', 1000, { date: '2026-11-01' }),
    tx('dec-salary', 500000, { type: 'income', date: '2026-11-26', budgetMonth: '2026-12' }),
    tx('dec-purchase', 2500, { date: '2026-11-27', budgetMonth: '2026-12' }),
  ];
  const november = flowTotals(transactionsForBudgetMonth(ledger, '2026-11'));
  assert.equal(november.received, 450000);
  assert.equal(november.spent, 124000);
  assert.equal(november.net, 326000);
  assert.equal(november.incomeCount, 1);
  assert.equal(november.expenseCount, 2);
  const december = flowTotals(transactionsForBudgetMonth(ledger, '2026-12'));
  assert.equal(december.received, 500000);
  assert.equal(december.spent, 2500);
  assert.equal(flowTotals(transactionsForBudgetMonth(ledger, '2026-10')).net, 0);
});

const {
  expensesForInsights,
  insightsBarData,
  insightsDateRange,
  previousInsightsDateRange,
  previousPeriodExpenses,
} = load('src/lib/insights.ts');
const { flowTotals } = load('src/lib/totals.ts');
const novemberNow = new Date(2026, 10, 1, 12);
const reconciliationLedger = [
  tx('early-income', 500000, { type: 'income', date: '2026-10-27', budgetMonth: '2026-11' }),
  tx('nov-income', 50000, { type: 'income', date: '2026-11-01' }),
  tx('early-food', 24050, { date: '2026-10-29', budgetMonth: '2026-11' }),
  tx('nov-food', 11950, { date: '2026-11-01' }),
  tx('early-other', 54100, { categoryId: 'other', date: '2026-10-31', budgetMonth: '2026-11' }),
  tx('nov-other', 4000, { categoryId: 'other', date: '2026-11-01' }),
  tx('nov-subscription', 2500, { categoryId: 'subscriptions', date: '2026-11-01' }),
  tx('early-shopping', 68150, {
    categoryId: 'shopping',
    date: '2026-10-30',
    budgetMonth: '2026-11',
  }),
  tx('oct-only', 11522, { categoryId: 'shopping', date: '2026-10-30' }),
  tx('dec-only', 10000, { date: '2026-11-01', budgetMonth: '2026-12' }),
];

test('October expenses assigned to November reduce income left even without a category budget', () => {
  const assigned = transactionsForBudgetMonth(reconciliationLedger, '2026-11');
  const flow = flowTotals(assigned);
  assert.equal(flow.received, 550000);
  assert.equal(flow.spent, 164750);
  assert.equal(flow.net, 385250);
  const budgets = [
    budget('2026-11', { amount: 180000 }),
    budget('2026-11', { categoryId: 'other', amount: 80000 }),
    budget('2026-11', { categoryId: 'subscriptions', amount: 60000 }),
    budget('2026-11', { categoryId: 'allowances', amount: 100000 }),
    budget('2026-11', { categoryId: 'internet', amount: 50000 }),
  ];
  const resolver = createBudgetResolver(budgets, reconciliationLedger);
  const budgetedSpent = budgets.reduce(
    (sum, b) => sum + resolver.spendFor(b.categoryId, b.month),
    0,
  );
  assert.equal(budgetedSpent, 96600);
  assert.equal(flow.spent - budgetedSpent, 68150);
  assert.equal(
    budgets.reduce((sum, b) => sum + resolver.effective(b).total, 0) - budgetedSpent,
    373400,
  );
  const summary = budgetMonthSummary(budgets, reconciliationLedger, '2026-11');
  assert.equal(summary.flow.net, 385250);
  assert.equal(summary.flow.spent, 164750);
  assert.equal(summary.earlyFlow.spent, 146300);
  assert.equal(summary.unbudgetedSpent, 68150);
  assert.equal(summary.totalBudget, 470000);
  assert.equal(summary.budgetRemaining, 305250);
  assert.equal(summary.budgetUsed, 164750 / 470000);
  assert.equal(
    flowTotals(transactionsForBudgetMonth(reconciliationLedger, '2026-10')).spent,
    11522,
  );
});

test('monthly Insights, comparison and chart reconcile with the overview across early assignments', () => {
  const range = insightsDateRange('Month', undefined, novemberNow);
  const previous = previousInsightsDateRange('Month', undefined, novemberNow);
  assert.equal(flowTotals(expensesForInsights(reconciliationLedger, 'Month', range)).spent, 164750);
  assert.equal(
    flowTotals(expensesForInsights(reconciliationLedger, 'Month', previous)).spent,
    11522,
  );
  const bars = insightsBarData('Month', reconciliationLedger, range, novemberNow);
  assert.equal(bars.find((b) => b.label === 'Early').value, 146300);
  assert.equal(bars.find((b) => b.label === 'W1').value, 18450);
  assert.equal(
    bars.reduce((sum, b) => sum + b.value, 0),
    164750,
  );
  assert.equal(reconciliationLedger.find((t) => t.id === 'early-shopping').date, '2026-10-30');
});

test('Week and Custom Insights retain actual dates instead of budget-month assignments', () => {
  const customRange = { start: new Date(2026, 10, 1), end: new Date(2026, 10, 1, 23, 59, 59) };
  const customExpenses = expensesForInsights(reconciliationLedger, 'Custom', customRange);
  assert.equal(flowTotals(customExpenses).spent, 28450);
  assert.equal(
    insightsBarData('Custom', reconciliationLedger, customRange, novemberNow)[0].value,
    28450,
  );
  const weekRange = insightsDateRange('Week', undefined, novemberNow);
  const weekSpent = flowTotals(expensesForInsights(reconciliationLedger, 'Week', weekRange)).spent;
  assert.equal(weekSpent, 186272);
  assert.equal(
    insightsBarData('Week', reconciliationLedger, weekRange, novemberNow).reduce(
      (s, b) => s + b.value,
      0,
    ),
    weekSpent,
  );
});

test('Year Insights groups December purchases under January when assigned to the next year', () => {
  const ledger = [
    tx('dec-only', 5, { date: '2026-12-30' }),
    tx('early-jan', 20.1, { date: '2026-12-31', budgetMonth: '2027-01' }),
    tx('jan', 10.2, { date: '2027-01-01' }),
    tx('next-year', 100, { date: '2027-12-31', budgetMonth: '2028-01' }),
  ];
  const now = new Date(2027, 0, 1, 12);
  const range = insightsDateRange('Year', undefined, now);
  assert.equal(flowTotals(expensesForInsights(ledger, 'Year', range)).spent, 30.3);
  const bars = insightsBarData('Year', ledger, range, now);
  assert.equal(bars.find((b) => b.label === 'Jan').value, 30.3);
  assert.equal(
    bars.reduce((sum, b) => sum + b.value, 0),
    30.3,
  );
  // On 1 January the comparison is 1 January last year, which spent nothing.
  assert.equal(flowTotals(previousPeriodExpenses(ledger, 'Year', undefined, now)).spent, 0);
  const lateNow = new Date(2028, 0, 1, 12);
  assert.equal(
    flowTotals(previousPeriodExpenses(ledger, 'Year', undefined, lateNow)).spent,
    20.1 + 10.2,
  );
});

test('unbudgeted expenses can exhaust the overall plan and balance without changing category bars', () => {
  const ledger = [
    tx('salary', 100, { type: 'income', date: '2026-10-25', budgetMonth: '2026-11' }),
    tx('food', 20, { date: '2026-10-26', budgetMonth: '2026-11' }),
    tx('unbudgeted', 90, { categoryId: null, date: '2026-10-27', budgetMonth: '2026-11' }),
  ];
  const summary = budgetMonthSummary([budget('2026-11')], ledger, '2026-11');
  assert.equal(summary.flow.net, -10);
  assert.equal(summary.budgetRemaining, -10);
  assert.equal(summary.budgetUsed, 1.1);
  assert.equal(summary.unbudgetedSpent, 90);
  assert.equal(summary.resolver.spendFor('food', '2026-11'), 20);
  const october = budgetMonthSummary([budget('2026-10')], ledger, '2026-10');
  assert.equal(october.flow.net, 0);
  assert.equal(october.budgetRemaining, 100);
});

test('editing an assignment moves its effect on income left and overall budget to the selected month', () => {
  const budgets = [budget('2026-10'), budget('2026-11')];
  const ledger = [
    tx('salary', 500, { type: 'income', date: '2026-10-25', budgetMonth: '2026-11' }),
    tx('expense', 80, { date: '2026-10-26' }),
  ];
  assert.equal(budgetMonthSummary(budgets, ledger, '2026-11').flow.net, 500);
  assert.equal(budgetMonthSummary(budgets, ledger, '2026-10').budgetRemaining, 20);
  const moved = ledger.map((t) => (t.id === 'expense' ? { ...t, budgetMonth: '2026-11' } : t));
  assert.equal(budgetMonthSummary(budgets, moved, '2026-11').flow.net, 420);
  assert.equal(budgetMonthSummary(budgets, moved, '2026-11').budgetRemaining, 20);
  assert.equal(budgetMonthSummary(budgets, moved, '2026-10').budgetRemaining, 100);
});

test('monthly chart includes every day exactly once, including Mondays at the start of later weeks', () => {
  const ledger = Array.from({ length: 30 }, (_, i) =>
    tx(`day-${i + 1}`, 1, {
      date: `2026-11-${String(i + 1).padStart(2, '0')}`,
    }),
  );
  const range = insightsDateRange('Month', undefined, novemberNow);
  const bars = insightsBarData('Month', ledger, range, novemberNow);
  assert.deepEqual(
    bars.map((b) => b.value),
    [1, 7, 7, 7, 7, 1],
  );
  assert.equal(
    bars.reduce((sum, b) => sum + b.value, 0),
    30,
  );
});

// The account as reconciled on device, 1 Nov 2026.
const balanceLedger = [
  tx('aug-salary', 560000, { type: 'income', date: '2026-09-01' }),
  tx('sep-spend', 557841, { date: '2026-09-15' }),
  tx('sep-salary', 500000, { type: 'income', date: '2026-10-02' }),
  tx('oct-interest', 180700, { type: 'income', date: '2026-10-17' }),
  tx('oct-spend', 737582, { date: '2026-10-20' }),
  tx('oct-salary', 500000, { type: 'income', date: '2026-10-29', budgetMonth: '2026-11' }),
  tx('nov-early', 146300, { date: '2026-10-30', budgetMonth: '2026-11' }),
  tx('nov-interest', 50000, { type: 'income', date: '2026-11-01' }),
  tx('nov-spend', 18450, { date: '2026-11-01' }),
];

test('a month that overspends its income carries the shortfall into the next', () => {
  assert.equal(carriedShortfall(balanceLedger, '2026-10'), 0);
  assert.equal(carriedShortfall(balanceLedger, '2026-11'), -56882);
  const november = budgetMonthSummary([], balanceLedger, '2026-11');
  assert.equal(november.flow.net, 385250);
  assert.equal(november.moneyLeft, 328368);
  // Carrying moves money between months; October and November together are unchanged.
  const october = budgetMonthSummary([], balanceLedger, '2026-10');
  assert.equal(october.moneyLeft + november.moneyLeft - november.carried, 328368);
  assert.equal(flowTotals(balanceLedger.filter((t) => t.date >= '2026-10-01')).net, 328368);
});

test('shortfalls compound until a later month absorbs them, and surpluses never carry', () => {
  const ledger = [
    tx('oct-in', 100, { type: 'income', date: '2026-10-01' }),
    tx('oct-out', 160, { date: '2026-10-02' }),
    tx('nov-in', 100, { type: 'income', date: '2026-11-01' }),
    tx('nov-out', 70, { date: '2026-11-02' }),
    tx('dec-in', 100, { type: 'income', date: '2026-12-01' }),
  ];
  assert.equal(carriedShortfall(ledger, '2026-11'), -60);
  assert.equal(carriedShortfall(ledger, '2026-12'), -30);
  assert.equal(carriedShortfall(ledger, '2027-01'), 0);
  assert.equal(budgetMonthSummary([], ledger, '2027-01').moneyLeft, 0);
});

test('months before any income was logged do not invent a shortfall', () => {
  const ledger = [
    tx('jun-out', 90000, { date: '2026-06-10' }),
    tx('jul-in', 100, { type: 'income', date: '2026-07-01' }),
    tx('jul-out', 40, { date: '2026-07-05' }),
  ];
  assert.equal(carriedShortfall(ledger, '2026-07'), 0);
  assert.equal(carriedShortfall(ledger, '2026-08'), 0);
});

test('the Insights comparison stops at the same point in the previous period', () => {
  const ledger = [
    tx('sep-early', 300, { date: '2026-09-30', budgetMonth: '2026-10' }),
    tx('oct-1', 1000, { date: '2026-10-01' }),
    tx('oct-20', 5000, { date: '2026-10-20' }),
    tx('oct-for-nov', 700, { date: '2026-10-01', budgetMonth: '2026-11' }),
  ];
  assert.equal(
    flowTotals(previousPeriodExpenses(ledger, 'Month', undefined, novemberNow)).spent,
    1300,
  );
  const midNovember = new Date(2026, 10, 25, 12);
  assert.equal(
    flowTotals(previousPeriodExpenses(ledger, 'Month', undefined, midNovember)).spent,
    6300,
  );
  const march31 = new Date(2027, 2, 31, 12);
  assert.equal(previousInsightsDateRange('Month', undefined, march31).end.getDate(), 28);
  const week = previousInsightsDateRange('Week', undefined, novemberNow);
  assert.equal(week.end.getDate(), 25);
  assert.equal(week.start.getDate(), 19);
});

test('money with minor units always shows both digits', () => {
  assert.equal(formatMoney(3050070.1), '₦ 3,050,070.10');
  assert.equal(formatMoney(1500), '₦ 1,500');
  assert.equal(formatMoney(-56882), '-₦ 56,882');
  assert.equal(formatMoney(12.345, '$'), '$12.35');
  assert.equal(formatMoney(0.004, '$'), '$0');
});
