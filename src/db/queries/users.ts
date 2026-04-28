import { eq } from 'drizzle-orm';
import { db } from '../client';
import { users } from '../schema';

export async function getUser() {
  const rows = await db.select().from(users).limit(1);
  return rows[0] ?? null;
}

export async function updateUser(data: Partial<typeof users.$inferInsert>) {
  await db.update(users).set(data).where(eq(users.id, 1));
}
