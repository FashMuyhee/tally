import { eq } from 'drizzle-orm';
import { db } from '../client';
import { categories } from '../schema';

export async function getCategories() {
  return db.select().from(categories).orderBy(categories.sortOrder);
}

export async function getCategory(id: string) {
  const rows = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
  return rows[0] ?? null;
}
