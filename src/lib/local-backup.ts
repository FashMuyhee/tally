import { File, Directory, Paths } from 'expo-file-system';
import * as SQLite from 'expo-sqlite';

const DB_NAME = 'tally.db';
const BACKUP_DIR_NAME = 'Tally Backups';
const BACKUP_FILENAME = 'tally_backup.db'; // single file — each backup overwrites the last

function dbFile(): File {
  return new File(Paths.document, 'SQLite', DB_NAME);
}

function backupDir(): Directory {
  return new Directory(Paths.document, BACKUP_DIR_NAME);
}

function checkpointWal(): void {
  const db = SQLite.openDatabaseSync(DB_NAME);
  try {
    db.execSync('PRAGMA wal_checkpoint(TRUNCATE);');
  } finally {
    db.closeSync();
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
export function backupLocally(): LocalBackupEntry {
  checkpointWal();

  const src = dbFile();
  if (!src.exists) throw new Error('Database file not found');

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

/** Overwrite the live DB with the chosen backup file. */
export function restoreFromLocal(backupUri: string): void {
  const src = new File(backupUri);
  if (!src.exists) throw new Error('Backup file not found');

  const sqliteDir = new Directory(Paths.document, 'SQLite');
  if (!sqliteDir.exists) sqliteDir.create();

  const dest = new File(sqliteDir, DB_NAME);
  if (dest.exists) dest.delete();
  src.copy(dest);
}

/** Get the local backup entry, or null if none exists. */
export function getLatestLocalBackup(): LocalBackupEntry | null {
  return listLocalBackups()[0] ?? null;
}
