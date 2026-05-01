import { File, Directory, Paths } from 'expo-file-system';
import * as SQLite from 'expo-sqlite';
import { ref, putFile, writeToFile, getMetadata } from '@react-native-firebase/storage';
import { getStorage, getOrCreateAnonymousUid } from './firebase';

const DB_NAME = 'tally.db';
const STORAGE_PATH = 'backups';

function checkpointWal(): void {
  const db = SQLite.openDatabaseSync(DB_NAME);
  try {
    db.execSync('PRAGMA wal_checkpoint(TRUNCATE);');
  } finally {
    db.closeSync();
  }
}

async function backupRef() {
  const [uid, storage] = await Promise.all([getOrCreateAnonymousUid(), getStorage()]);
  return ref(storage, `${STORAGE_PATH}/${uid}/${DB_NAME}`);
}

export async function backupOnline(): Promise<void> {
  checkpointWal();

  const src = new File(Paths.document, 'SQLite', DB_NAME);
  if (!src.exists) throw new Error('Database file not found');

  const storageRef = await backupRef();
  await putFile(storageRef, src.uri);
}

export async function restoreFromOnline(): Promise<void> {
  const storageRef = await backupRef();

  // Check existence before downloading — throws object-not-found otherwise
  try {
    await getMetadata(storageRef);
  } catch {
    throw new Error('No online backup found for this device');
  }

  const sqliteDir = new Directory(Paths.document, 'SQLite');
  if (!sqliteDir.exists) sqliteDir.create();

  const dest = new File(sqliteDir, DB_NAME);
  await writeToFile(storageRef, dest.uri);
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
