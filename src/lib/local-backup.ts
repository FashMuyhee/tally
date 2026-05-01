import { File, Directory, Paths } from 'expo-file-system';
import { format } from 'date-fns';
import * as SQLite from 'expo-sqlite';

const DB_NAME = 'tally.db';
const BACKUP_DIR_NAME = 'Tally Backups';
// Keep at most this many local snapshots — oldest are pruned automatically.
const MAX_LOCAL_BACKUPS = 5;

// ─── Path helpers ─────────────────────────────────────────────────────────────

function dbFile(): File {
  return new File(Paths.document, 'SQLite', DB_NAME);
}

function backupDir(): Directory {
  return new Directory(Paths.document, BACKUP_DIR_NAME);
}

function backupFilename(): string {
  return `tally_${format(new Date(), 'yyyy-MM-dd_HH-mm-ss')}.db`;
}

// ─── WAL checkpoint ───────────────────────────────────────────────────────────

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

/** Copy the live DB into Documents/Tally Backups/{timestamp}.db */
export function backupLocally(): LocalBackupEntry {
  checkpointWal();

  const src = dbFile();
  if (!src.exists) throw new Error('Database file not found');

  const dir = getBackupDir();
  const dest = new File(dir, backupFilename());

  src.copy(dest);
  pruneOldBackups(dir);

  return { name: dest.name, uri: dest.uri, createdAt: new Date() };
}

/** Return all local backup entries sorted newest-first. */
export function listLocalBackups(): LocalBackupEntry[] {
  const dir = backupDir();
  if (!dir.exists) return [];

  return dir
    .list()
    .filter((f): f is File => f instanceof File && f.name.endsWith('.db'))
    .map((f) => ({
      name: f.name,
      uri: f.uri,
      // Parse timestamp from filename: tally_2025-04-30_14-22-01.db
      createdAt: parseDateFromFilename(f.name),
    }))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

/** Overwrite the live DB with the chosen backup file, then force a WAL checkpoint. */
export function restoreFromLocal(backupUri: string): void {
  const src = new File(backupUri);
  if (!src.exists) throw new Error('Backup file not found');

  const sqliteDir = new Directory(Paths.document, 'SQLite');
  if (!sqliteDir.exists) sqliteDir.create();

  const dest = new File(sqliteDir, DB_NAME);
  src.copy(dest);
}

/** Get the most recent local backup entry, or null if none exist. */
export function getLatestLocalBackup(): LocalBackupEntry | null {
  return listLocalBackups()[0] ?? null;
}

// ─── Internals ────────────────────────────────────────────────────────────────

function pruneOldBackups(dir: Directory): void {
  const all = dir
    .list()
    .filter((f): f is File => f instanceof File && f.name.endsWith('.db'))
    .sort((a, b) => b.name.localeCompare(a.name)); // newest filename first (ISO sort)

  all.slice(MAX_LOCAL_BACKUPS).forEach((f) => f.delete());
}

function parseDateFromFilename(name: string): Date {
  // tally_2025-04-30_14-22-01.db → 2025-04-30T14:22:01
  const match = name.match(/tally_(\d{4}-\d{2}-\d{2})_(\d{2}-\d{2}-\d{2})\.db/);
  if (!match) return new Date(0);
  return new Date(`${match[1]}T${match[2].replaceAll('-', ':')}`);
}
