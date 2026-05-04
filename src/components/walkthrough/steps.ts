import type { WalkthroughStep } from './types';

export const WALKTHROUGH_STEPS: WalkthroughStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Tally',
    description:
      'Money, made quiet. Let\'s take a quick tour so you know exactly where everything lives.',
    emoji: '👋',
    spotlight: null,
    tooltipPosition: 'center',
    tab: '/(tabs)',
  },
  {
    id: 'dashboard-balance',
    title: 'Your Balance at a Glance',
    description:
      'This card shows your total balance, income, spending, and savings — all at once.',
    emoji: '💰',
    spotlight: { top: 0.08, left: 0.025, width: 0.95, height: 0.20, radius: 20 },
    tooltipPosition: 'bottom',
    tab: '/(tabs)',
  },
  {
    id: 'dashboard-budget',
    title: 'Budget Progress',
    description:
      'Track how much of your monthly budget you\'ve used and what\'s still available.',
    emoji: '📊',
    spotlight: { top: 0.29, left: 0.025, width: 0.95, height: 0.16, radius: 20 },
    tooltipPosition: 'top',
    tab: null,
  },
  {
    id: 'dashboard-categories',
    title: 'Top Spending Categories',
    description:
      'See where your money is going, broken down by the categories you care about most.',
    emoji: '🏷️',
    spotlight: { top: 0.43, left: 0.025, width: 0.95, height: 0.30, radius: 20 },
    tooltipPosition: 'top',
    tab: null,
  },
  {
    id: 'activity-list',
    title: 'All Your Transactions',
    description:
      'Every expense and income entry lives here, grouped by date so nothing gets lost.',
    emoji: '🧾',
    spotlight: { top: 0.10, left: 0.025, width: 0.95, height: 0.45, radius: 16 },
    tooltipPosition: 'bottom',
    tab: '/(tabs)/activity',
  },
  {
    id: 'activity-filter',
    title: 'Filter by Type',
    description:
      'Switch between All, Expenses, and Income to zero in on exactly what you need.',
    emoji: '🔍',
    spotlight: { top: 0.11, left: 0.025, width: 0.95, height: 0.08, radius: 24 },
    tooltipPosition: 'bottom',
    tab: null,
  },
  {
    id: 'insights-chart',
    title: 'Visual Spending Insights',
    description:
      'Charts and breakdowns show your spending patterns over weeks, months, or the full year.',
    emoji: '📈',
    spotlight: { top: 0.08, left: 0.025, width: 0.95, height: 0.56, radius: 20 },
    tooltipPosition: 'bottom',
    tab: '/(tabs)/insights',
  },
  {
    id: 'profile-settings',
    title: 'Your Preferences',
    description:
      'Manage your profile, currency, appearance, privacy settings, and data backup.',
    emoji: '⚙️',
    spotlight: { top: 0.08, left: 0.04, width: 0.92, height: 0.68, radius: 20 },
    tooltipPosition: 'bottom',
    tab: '/(tabs)/profile',
  },
  {
    id: 'fab',
    title: 'Add a Transaction',
    description:
      'Tap the + button any time to quickly log an expense or income entry.',
    emoji: '➕',
    spotlight: { top: 0.88, left: 0.38, width: 0.24, height: 0.09, radius: 100 },
    tooltipPosition: 'top',
    tab: '/(tabs)',
  },
  {
    id: 'done',
    title: 'You\'re All Set!',
    description:
      'That\'s everything. Start by adding your first transaction — Tally keeps the rest quiet.',
    emoji: '🎉',
    spotlight: null,
    tooltipPosition: 'center',
    tab: null,
  },
];
