import { db } from './client';
import { budgets, categories, transactions, users } from './schema';
import { SAMPLE } from '@/lib';

async function insertSeedData() {
  const now = new Date().toISOString();

  await db.insert(users).values({
    id: 1,
    name: SAMPLE.user.name,
    currency: SAMPLE.user.currency,
    currencySymbol: SAMPLE.user.symbol,
    theme: 'system',
    onboardingComplete: false,
    createdAt: now,
  });

  for (let i = 0; i < SAMPLE.categories.length; i++) {
    const cat = SAMPLE.categories[i];
    await db.insert(categories).values({
      id: cat.id,
      name: cat.name,
      icon: cat.icon,
      color: cat.color,
      softColor: cat.softColor,
      type: cat.type,
      budgetAmount: cat.budget ?? null,
      sortOrder: i,
      isDefault: true,
      createdAt: now,
    });
  }

  for (const tx of SAMPLE.transactions) {
    await db.insert(transactions).values({
      id: tx.id,
      type: tx.type,
      amount: tx.amount,
      categoryId: tx.categoryId,
      merchant: tx.merchant,
      note: tx.note,
      date: tx.date,
      time: tx.time,
      isRecurring: tx.isRecurring,
      createdAt: now,
    });
  }

  for (const bud of SAMPLE.budgets) {
    await db.insert(budgets).values({
      id: bud.id,
      categoryId: bud.categoryId,
      month: bud.month,
      amount: bud.amount,
      alertThreshold: bud.alertThreshold,
      rollOver: bud.rollOver,
      createdAt: now,
    });
  }
}

/** Populates the DB with demo data on first launch. No-ops if a user row already exists. */
export async function seedDatabase() {
  const existing = await db.select().from(users).limit(1);
  if (existing.length > 0) return;
  await insertSeedData();
}

/** Wipes all four tables in dependency order then re-seeds with demo data. */
export async function resetAndReseed() {
  await db.delete(budgets);
  await db.delete(transactions);
  await db.delete(categories);
  await db.delete(users);
  await insertSeedData();
}
