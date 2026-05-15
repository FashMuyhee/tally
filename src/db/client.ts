import * as SQLite from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { sql } from 'drizzle-orm';
import * as schema from './schema';

export const sqliteDb = SQLite.openDatabaseSync('tally.db');

export const db = drizzle(sqliteDb, { schema });

/**
 * Runs DDL via raw execAsync instead of drizzle migrations because
 * expo-sqlite does not support the drizzle migrate() API on native.
 * `IF NOT EXISTS` makes every call idempotent — safe to call on every launch.
 */
export async function initDatabase() {
  await sqliteDb.execAsync('PRAGMA journal_mode = WAL;');
  await sqliteDb.execAsync('PRAGMA foreign_keys = ON;');
  await sqliteDb.execAsync('PRAGMA busy_timeout = 5000;');

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      currency TEXT DEFAULT 'NGN',
      currency_symbol TEXT DEFAULT '₦',
      budget_reset_day INTEGER DEFAULT 1,
      theme TEXT DEFAULT 'system',
      online_backup_enabled INTEGER DEFAULT 0,
      last_local_backup TEXT,
      last_online_backup TEXT,
      onboarding_complete INTEGER DEFAULT 0,
      avatar_seed TEXT,
      created_at TEXT NOT NULL
    );
  `);

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      color TEXT NOT NULL,
      soft_color TEXT NOT NULL DEFAULT 'rgba(128,128,128,0.1)',
      type TEXT NOT NULL,
      budget_amount REAL,
      sort_order INTEGER DEFAULT 0,
      is_default INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      category_id TEXT REFERENCES categories(id),
      merchant TEXT NOT NULL,
      note TEXT,
      date TEXT NOT NULL,
      time TEXT,
      is_recurring INTEGER DEFAULT 0,
      recurring_period TEXT,
      receipt_uri TEXT,
      created_at TEXT NOT NULL
    );
  `);

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS budgets (
      id TEXT PRIMARY KEY,
      category_id TEXT REFERENCES categories(id),
      month TEXT NOT NULL,
      amount REAL NOT NULL,
      alert_threshold REAL DEFAULT 0.8,
      roll_over INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);

  // Migration: add new backup columns to existing installs (idempotent — SQLite
  // throws on duplicate columns, so we catch and ignore those errors individually).
  for (const query of [
    sql`ALTER TABLE users ADD COLUMN online_backup_enabled INTEGER DEFAULT 0`,
    sql`ALTER TABLE users ADD COLUMN last_local_backup TEXT`,
    sql`ALTER TABLE users ADD COLUMN last_online_backup TEXT`,
    sql`ALTER TABLE users ADD COLUMN avatar_seed TEXT`,
  ]) {
    try {
      await db.run(query);
    } catch {
      /* column already exists */
    }
  }
}
