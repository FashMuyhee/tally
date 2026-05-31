import { SAMPLE } from '@/lib';
import { categoriesRef, getDb } from './client';
import type { CategoryDoc } from './schema';

/** Seeds default categories for a newly registered user. No-ops if categories already exist. */
export async function seedUserData(uid: string) {
  const ref = categoriesRef(uid);
  const existing = await ref.limit(1).get();
  if (!existing.empty) return;

  const now = new Date().toISOString();
  const batch = getDb().batch();

  SAMPLE.categories.forEach((cat, i) => {
    const docRef = ref.doc(cat.id);
    const data: CategoryDoc = {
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
    };
    batch.set(docRef, data);
  });

  await batch.commit();
}
