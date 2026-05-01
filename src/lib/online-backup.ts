import { File, Directory, Paths } from 'expo-file-system';
import * as SQLite from 'expo-sqlite';
import { getStorage, getOrCreateAnonymousUid } from './firebase';

const DB_NAME = 'tally.db';
const STORAGE_PATH = 'backups'; // Firebase Storage: backups/{uid}/tally.db

// ─── WAL checkpoint ───────────────────────────────────────────────────────────

function checkpointWal(): void {
  const db = SQLite.openDatabaseSync(DB_NAME);
  try {
    db.execSync('PRAGMA wal_checkpoint(TRUNCATE);');
  } finally {
    db.closeSync();
  }
}

// ─── Storage reference helper ─────────────────────────────────────────────────

async function backupRef() {
  const [uid, storage] = await Promise.all([getOrCreateAnonymousUid(), getStorage()]);
  return storage.ref(`${STORAGE_PATH}/${uid}/${DB_NAME}`);
}

// ─── Public API ───────────────────────────────────────────────────────────────

/** Upload the local DB to Firebase Storage under the anonymous user's path. */
export async function backupOnline(): Promise<void> {
  checkpointWal();

  const src = new File(Paths.document, 'SQLite', DB_NAME);
  if (!src.exists) throw new Error('Database file not found');

  const ref = await backupRef();
  await ref.putFile(src.uri);
}

/** Download the Firebase backup and overwrite the local DB. */
export async function restoreFromOnline(): Promise<void> {
  const ref = await backupRef();

  const sqliteDir = new Directory(Paths.document, 'SQLite');
  if (!sqliteDir.exists) sqliteDir.create();

  const dest = new File(sqliteDir, DB_NAME);
  await ref.writeToFile(dest.uri);
}

/** Return the last-modified date of the remote backup, or null if none exists. */
export async function getOnlineBackupDate(): Promise<Date | null> {
  try {
    const ref = await backupRef();
    const meta = await ref.getMetadata();
    return meta.updated ? new Date(meta.updated) : null;
  } catch {
    return null;
  }
}

/** True if a remote backup exists for this device's anonymous uid. */
export async function onlineBackupExists(): Promise<boolean> {
  try {
    const ref = await backupRef();
    await ref.getMetadata();
    return true;
  } catch {
    return false;
  }
}
