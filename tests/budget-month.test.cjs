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
const { createBudgetResolver, budgetAlertFor, projectBudgetSpend } = load('src/lib/budgets.ts');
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
