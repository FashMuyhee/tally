import { File, Directory, Paths } from 'expo-file-system';
import { sql } from 'drizzle-orm';
import { db, sqliteDb } from '@/db/client';

const DB_NAME = 'tally.db';
const BACKUP_DIR_NAME = 'Tally Backups';
const BACKUP_FILENAME = 'tally_backup.db'; // single file — each backup overwrites the last

function dbFile(): File {
  return new File(Paths.document, 'SQLite', DB_NAME);
}

function backupDir(): Directory {
  return new Directory(Paths.document, BACKUP_DIR_NAME);
}

async function checkpointWal(retries = 3): Promise<void> {
  for (let i = 0; i < retries; i++) {
    try {
      await sqliteDb.execAsync('PRAGMA wal_checkpoint(TRUNCATE);');
      return;
    } catch (err) {
      if (i === retries - 1) {
        try {
          await sqliteDb.execAsync('PRAGMA wal_checkpoint(FULL);');
        } catch {
          /* ignore */
        }
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

export interface LocalBackupEntry {
  name: string;
  uri: string;
  createdAt: Date;
}

export function getBackupDir(): Directory {
  const dir = backupDir();
  if (!dir.exists) dir.create();
  return dir;
}

/** Copy the live DB into Documents/Tally Backups/tally_backup.db, replacing any previous backup. */
export async function backupLocally(): Promise<LocalBackupEntry> {
  await checkpointWal();

  const src = dbFile();
  if (!src.exists)
    throw new Error('Your database file could not be found — try restarting the app');

  const dir = getBackupDir();
  const dest = new File(dir, BACKUP_FILENAME);

  // Delete the existing backup so copy() doesn't merge/conflict
  if (dest.exists) dest.delete();
  src.copy(dest);

  return { name: dest.name, uri: dest.uri, createdAt: new Date() };
}

/** Return the single local backup entry if it exists. */
export function listLocalBackups(): LocalBackupEntry[] {
  const dir = backupDir();
  if (!dir.exists) return [];

  const backup = new File(dir, BACKUP_FILENAME);
  if (!backup.exists) return [];

  return [{ name: backup.name, uri: backup.uri, createdAt: new Date() }];
}

/**
 * Restore the live DB from a backup file using ATTACH DATABASE.
 * This copies data through the existing SQLite connection so the app sees changes
 * immediately on both iOS and Android — avoids the open-fd/inode issue on Android
 * that breaks naive file replacement.
 */
export async function restoreFromLocal(backupUri: string): Promise<void> {
  const src = new File(backupUri);
  if (!src.exists)
    throw new Error("The backup file couldn't be found — it may have been moved or deleted");

  // ATTACH needs a decoded filesystem path — strip file:// and decode %20 etc.
  const backupPath = decodeURIComponent(src.uri.replace(/^file:\/\//, ''));

  await sqliteDb.execAsync(`ATTACH DATABASE '${backupPath}' AS bk`);
  try {
    await db.transaction(async (tx) => {
      await tx.run(sql`DELETE FROM budgets;`);
      await tx.run(sql`DELETE FROM transactions;`);
      await tx.run(sql`DELETE FROM categories;`);
      await tx.run(sql`DELETE FROM users;`);
      await tx.run(sql`INSERT INTO users SELECT * FROM bk.users;`);
      await tx.run(sql`INSERT INTO categories SELECT * FROM bk.categories;`);
      await tx.run(sql`INSERT INTO transactions SELECT * FROM bk.transactions;`);
      await tx.run(sql`INSERT INTO budgets SELECT * FROM bk.budgets;`);
    });
  } finally {
    await sqliteDb.execAsync(`DETACH DATABASE bk`);
  }
}

/** Get the local backup entry, or null if none exists. */
export function getLatestLocalBackup(): LocalBackupEntry | null {
  return listLocalBackups()[0] ?? null;
}
