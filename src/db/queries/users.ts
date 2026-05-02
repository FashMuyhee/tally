import { eq } from 'drizzle-orm';
import { db } from '../client';
import { users } from '../schema';

export async function getUser() {
  const rows = await db.select().from(users).limit(1);
  return rows[0] ?? null;
}

/** Creates the singleton user row on first launch (id = 1). */
export async function createUser(data: Omit<typeof users.$inferInsert, 'id'>) {
  await db.insert(users).values({ id: 1, ...data });
}

/** Updates the singleton user row (id = 1). Always targets id=1 — the app has no multi-account support. */
export async function updateUser(data: Partial<typeof users.$inferInsert>) {
  await db.update(users).set(data).where(eq(users.id, 1));
}
