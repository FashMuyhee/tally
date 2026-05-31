import { SAMPLE } from '@/lib';
import { categoriesRef, createBatch } from './client';
import type { CategoryDoc } from './schema';
import { doc, query, limit, getDocs } from '@react-native-firebase/firestore';

/** Seeds default categories for a newly registered user. No-ops if categories already exist. */
export async function seedUserData(uid: string) {
  const ref = categoriesRef(uid);
  const existing = await getDocs(query(ref, limit(1)));
  if (!existing.empty) return;

  const now = new Date().toISOString();
  const batch = createBatch();

  SAMPLE.categories.forEach((cat, i) => {
    const docRef = doc(ref, cat.id);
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
