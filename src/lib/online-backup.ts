import { File, Directory, Paths } from 'expo-file-system';
import { ref, putFile, writeToFile, getMetadata } from '@react-native-firebase/storage';
import { sql } from 'drizzle-orm';
import { getStorage, getOrCreateAnonymousUid } from './firebase';
import { db, sqliteDb } from '@/db/client';
import { restoreFromLocal } from './local-backup';

const DB_NAME = 'tally.db';
const STORAGE_PATH = 'backups';

async function checkpointWal(retries = 3): Promise<void> {
  for (let i = 0; i < retries; i++) {
    try {
      // TRUNCATE is best but fails if any other connection (even a reader) is active.
      await sqliteDb.execAsync('PRAGMA wal_checkpoint(TRUNCATE);');
      return;
    } catch (err) {
      if (i === retries - 1) {
        // Fallback to FULL which flushes the WAL but doesn't truncate it.
        // Less aggressive, less likely to fail with "database table is locked".
        try {
          await sqliteDb.execAsync('PRAGMA wal_checkpoint(FULL);');
        } catch {
          /* ignore final fallback failure */
        }
        return;
      }
      // Wait a bit before retrying
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }
}

async function backupRef() {
  const [uid, storage] = await Promise.all([getOrCreateAnonymousUid(), getStorage()]);
  return ref(storage, `${STORAGE_PATH}/${uid}/${DB_NAME}`);
}

export async function backupOnline(): Promise<void> {
  await checkpointWal();

  const src = new File(Paths.document, 'SQLite', DB_NAME);
  if (!src.exists)
    throw new Error('Your database file could not be found — try restarting the app');

  const storageRef = await backupRef();
  await putFile(storageRef, src.uri);
}

export async function restoreFromOnline(): Promise<void> {
  const storageRef = await backupRef();

  try {
    await getMetadata(storageRef);
  } catch {
    throw new Error('No online backup was found for this device — back up first before restoring');
  }

  // Download to a temp file — never write directly over the live DB while the
  // connection is open (causes silent no-op on Android).
  const tmpDir = new Directory(Paths.cache);
  if (!tmpDir.exists) tmpDir.create();
  const tmp = new File(tmpDir, `restore_${Date.now()}.db`);

  try {
    await writeToFile(storageRef, tmp.uri);
    await restoreFromLocal(tmp.uri);
  } finally {
    if (tmp.exists) tmp.delete();
  }
}

export async function getOnlineBackupDate(): Promise<Date | null> {
  try {
    const storageRef = await backupRef();
    const meta = await getMetadata(storageRef);
    return meta.updated ? new Date(meta.updated) : null;
  } catch {
    return null;
  }
}

export async function onlineBackupExists(): Promise<boolean> {
  try {
    const storageRef = await backupRef();
    await getMetadata(storageRef);
    return true;
  } catch {
    return false;
  }
}
