/**
 * Light theme color tokens.
 * Matches the CSS variables in global.css.
 */
export const LIGHT = {
  bg: '#FAFAF7',
  surface: '#FFFFFF',
  surface2: '#F4F3EE',
  surface3: '#EBEAE3',
  border: '#1414120F',      // rgba(20,20,18,0.06)
  border2: '#1414121A',     // rgba(20,20,18,0.10)
  text: '#141413',
  text2: '#14141399',       // rgba(20,20,19,0.6)
  text3: '#14141366',       // rgba(20,20,19,0.4)
  accent: '#C2733B',
  accentSoft: '#C2733B1A',  // rgba(194,115,59,0.1)
  accentText: '#FFFFFF',
  pos: '#2E8757',
  posSoft: '#2E875714',     // rgba(46,135,87,0.08)
  neg: '#C84A3D',
  negSoft: '#C84A3D14',     // rgba(200,74,61,0.08)
  warn: '#A88224',
  warnSoft: '#A8822414',    // rgba(168,130,36,0.08)
} as const;

/**
 * Dark theme color tokens.
 * Matches the CSS variables in global.css.
 */
export const DARK = {
  bg: '#0A0A0B',
  surface: '#141416',
  surface2: '#1C1C20',
  surface3: '#26262B',
  border: '#FFFFFF14',      // rgba(255,255,255,0.08)
  border2: '#FFFFFF24',     // rgba(255,255,255,0.14)
  text: '#F5F4EF',
  text2: '#F5F4EFA6',       // rgba(245,244,239,0.65)
  text3: '#F5F4EF66',       // rgba(245,244,239,0.4)
  accent: '#E8B27A',
  accentSoft: '#E8B27A24',  // rgba(232,178,122,0.14)
  accentText: '#1A1108',
  pos: '#7DD8A8',
  posSoft: '#7DD8A81F',     // rgba(125,216,168,0.12)
  neg: '#F0A19B',
  negSoft: '#F0A19B1F',     // rgba(240,161,155,0.12)
  warn: '#E8C76B',
  warnSoft: '#E8C76B1F',    // rgba(232,199,107,0.12)
} as const;

/**
 * Solid colors for transaction categories.
 */
export const CAT_COLORS = {
  catFood: '#E8A87C',
  catTrans: '#7BB8E8',
  catShop: '#C4A8E8',
  catHome: '#E8D07B',
  catEnt: '#E87B7B',
  catHealth: '#7BE8B4',
  catBills: '#7B9EE8',
  catOther: '#B0B0B0',
  catSavings: '#A3C4A8',
  catGift: '#FFCCFF',
  catSubs: '#FFFF99',
  catDining: '#FFA366',
  catFees: '#FF6699',
  catCharity: '#8C7BFF',
} as const;

/**
 * Translucent versions of category colors for badges and backgrounds.
 */
export const CAT_SOFT_COLORS = {
  catFood: 'rgba(232,168,124,0.15)',
  catTrans: 'rgba(123,184,232,0.15)',
  catShop: 'rgba(196,168,232,0.15)',
  catHome: 'rgba(232,208,123,0.15)',
  catEnt: 'rgba(232,123,123,0.15)',
  catHealth: 'rgba(123,232,180,0.15)',
  catBills: 'rgba(123,158,232,0.15)',
  catOther: 'rgba(176,176,176,0.15)',
  catSavings: 'rgba(163,196,168,0.15)',
  catGift: 'rgba(255,204,255,0.15)',
  catSubs: 'rgba(255,255,153,0.15)',
  catDining: 'rgba(255,163,102,0.15)',
  catFees: 'rgba(255,102,153,0.15)',
  catCharity: 'rgba(140,123,255,0.15)',
} as const;

export type ThemeTokens = {
  bg: string;
  surface: string;
  surface2: string;
  surface3: string;
  border: string;
  border2: string;
  text: string;
  text2: string;
  text3: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  pos: string;
  posSoft: string;
  neg: string;
  negSoft: string;
  warn: string;
  warnSoft: string;
};

/**
 * Sample data for initial app state and development preview.
 */
export const SAMPLE = {
  user: { currency: 'NGN', symbol: '₦' },
  balance: 0,
  income: 0,
  spent: 0,
  budget: 0,
  categories: [
    {
      id: 'cat_food',
      name: 'Groceries & Food',
      icon: 'ShoppingCart',
      color: CAT_COLORS.catFood,
      softColor: CAT_SOFT_COLORS.catFood,
      type: 'expense',
      budget: 0,
    },
    {
      id: 'cat_trans',
      name: 'Transport',
      icon: 'Car',
      color: CAT_COLORS.catTrans,
      softColor: CAT_SOFT_COLORS.catTrans,
      type: 'expense',
      budget: 0,
    },
    {
      id: 'cat_home',
      name: 'Rent & Utilities',
      icon: 'Home',
      color: CAT_COLORS.catHome,
      softColor: CAT_SOFT_COLORS.catHome,
      type: 'expense',
      budget: 0,
    },
    {
      id: 'cat_ent',
      name: 'Entertainment',
      icon: 'Play',
      color: CAT_COLORS.catEnt,
      softColor: CAT_SOFT_COLORS.catEnt,
      type: 'expense',
      budget: 0
    },
    {
      id: 'cat_shop',
      name: 'Shopping',
      icon: 'Bag',
      color: CAT_COLORS.catShop,
      softColor: CAT_SOFT_COLORS.catShop,
      type: 'expense',
      budget: 0,
    },
    {
      id: 'cat_health',
      name: 'Health',
      icon: 'Heart',
      color: CAT_COLORS.catHealth,
      softColor: CAT_SOFT_COLORS.catHealth,
      type: 'expense',
      budget: 0,
    },
    {
      id: 'cat_bills',
      name: 'Subscriptions',
      icon: 'CreditCard',
      color: CAT_COLORS.catBills,
      softColor: CAT_SOFT_COLORS.catBills,
      type: 'expense',
      budget: 0,
    },
    {
      id: 'cat_savings',
      name: 'Savings',
      icon: 'PiggyBank',
      color: CAT_COLORS.catSavings,
      softColor: CAT_SOFT_COLORS.catSavings,
      type: 'expense',
      budget: 0,
    },
    {
      id: 'cat_income',
      name: 'Income',
      icon: 'TrendingUp',
      color: '#2E8757',
      softColor: 'rgba(46,135,87,0.12)',
      type: 'income',
      budget: null,
    },
    {
      id: 'cat_other',
      name: 'Other',
      icon: 'MoreHorizontal',
      color: CAT_COLORS.catOther,
      softColor: CAT_SOFT_COLORS.catOther,
      type: 'expense',
      budget: 0,
    },
    {
      id: 'cat_gift',
      name: 'Gifts',
      icon: 'Gift',
      color: CAT_COLORS.catGift,
      softColor: CAT_SOFT_COLORS.catGift,
      type: 'expense',
      budget: 0,
    },
    {
      id: 'cat_subs',
      name: 'Subscriptions',
      icon: 'Podcast',
      color: CAT_COLORS.catSubs,
      softColor: CAT_SOFT_COLORS.catSubs,
      type: 'expense',
      budget: 0,
    },
    {
      id: 'cat_dining',
      name: 'Dining',
      icon: 'CookingPot',
      color: CAT_COLORS.catDining,
      softColor: CAT_SOFT_COLORS.catDining,
      type: 'expense',
      budget: 0,
    },
    {
      id: 'cat_fees',
      name: 'Fees',
      icon: 'Receipt',
      color: CAT_COLORS.catFees,
      softColor: CAT_SOFT_COLORS.catFees,
      type: 'expense',
      budget: 0,
    },
    {
      id: 'cat_charity',
      name: 'Charity',
      icon: 'HeartHandshake',
      color: CAT_COLORS.catCharity,
      softColor: CAT_SOFT_COLORS.catCharity,
      type: 'expense',
      budget: 0,
    },
  ],
  transactions: [] as Array<{
    id: string;
    type: string;
    amount: number;
    categoryId: string;
    merchant: string;
    note?: string | null;
    date: string;
    time?: string | null;
    isRecurring?: boolean | null;
  }>,
  budgets: [] as Array<{
    id: string;
    categoryId: string;
    month: string;
    amount: number;
    alertThreshold?: number | null;
    rollOver?: boolean | null;
  }>,
};
