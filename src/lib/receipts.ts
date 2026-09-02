import { getApp } from '@react-native-firebase/app';
import {
  deleteObject,
  getDownloadURL,
  getStorage,
  putFile,
  ref,
} from '@react-native-firebase/storage';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import type { ReceiptImage } from '@/db/schema';

/** Hard cap on photos per transaction. */
export const MAX_RECEIPTS = 3;

/**
 * Receipts are read on a phone screen, never printed, so the long edge is
 * capped and the file is re-encoded as JPEG. A 12MP camera shot lands around
 * 4MB; this brings it to roughly 150–250KB, which keeps the upload quick on a
 * mobile connection and the Storage bill negligible.
 */
const MAX_EDGE = 1600;
const JPEG_QUALITY = 0.6;

/** A photo chosen but not yet uploaded — a local file on this device. */
export interface DraftReceipt {
  id: string;
  /** Local `file://` URI of the already-compressed copy. */
  uri: string;
  width: number;
  height: number;
}

/** Either an uploaded receipt or one still sitting on the device. */
export type ReceiptItem = (ReceiptImage & { local?: false }) | (DraftReceipt & { local: true });

export function isDraft(item: ReceiptItem): item is DraftReceipt & { local: true } {
  return item.local === true;
}

/** The URI to render a receipt from, uploaded or not. */
export function receiptSource(item: ReceiptItem): string {
  return isDraft(item) ? item.uri : item.url;
}

function newId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Resizes to `MAX_EDGE` on the long side and re-encodes as JPEG.
 *
 * Dimensions can come back as 0 from some Android content providers; in that
 * case the resize is skipped rather than guessed at, and the image is only
 * re-compressed.
 */
async function compress(uri: string, width: number, height: number): Promise<DraftReceipt> {
  const context = ImageManipulator.manipulate(uri);
  const longEdge = Math.max(width, height);

  if (longEdge > MAX_EDGE) {
    context.resize(width >= height ? { width: MAX_EDGE } : { height: MAX_EDGE });
  }

  const rendered = await context.renderAsync();
  const saved = await rendered.saveAsync({ compress: JPEG_QUALITY, format: SaveFormat.JPEG });

  return { id: newId(), uri: saved.uri, width: saved.width, height: saved.height };
}

async function compressAll(assets: ImagePicker.ImagePickerAsset[], limit: number) {
  const images = assets.filter((a) => a.type !== 'video').slice(0, limit);
  return Promise.all(images.map((a) => compress(a.uri, a.width, a.height)));
}

/** Raised when the OS permission was refused — call sites turn it into a toast. */
export class ReceiptPermissionError extends Error {
  constructor(public kind: 'camera' | 'library') {
    super(kind);
    this.name = 'ReceiptPermissionError';
  }
}

/** Opens the photo library and returns up to `limit` compressed drafts. */
export async function pickReceiptsFromLibrary(limit: number): Promise<DraftReceipt[]> {
  if (limit <= 0) return [];

  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new ReceiptPermissionError('library');

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: limit > 1,
    selectionLimit: limit,
    // Compression is done afterwards at a known size — asking the picker for it
    // too would cost a second lossy re-encode.
    quality: 1,
    exif: false,
  });

  if (result.canceled) return [];
  return compressAll(result.assets, limit);
}

/** Opens the camera and returns the shot as a single compressed draft. */
export async function captureReceipt(): Promise<DraftReceipt[]> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) throw new ReceiptPermissionError('camera');

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    quality: 1,
    exif: false,
  });

  if (result.canceled) return [];
  return compressAll(result.assets, 1);
}

function storagePath(uid: string, txId: string, id: string) {
  return `receipts/${uid}/${txId}/${id}.jpg`;
}

function storageRef(path: string) {
  return ref(getStorage(getApp()), path);
}

/**
 * Uploads the drafts and returns the records to store on the transaction.
 *
 * Uploads run together rather than in sequence — three small files over one
 * connection finish in about the time the slowest one takes.
 */
export async function uploadReceipts(
  uid: string,
  txId: string,
  drafts: DraftReceipt[],
): Promise<ReceiptImage[]> {
  return Promise.all(
    drafts.map(async (draft) => {
      const path = storagePath(uid, txId, draft.id);
      const target = storageRef(path);

      await putFile(target, draft.uri, { contentType: 'image/jpeg' });
      const url = await getDownloadURL(target);

      return { id: draft.id, path, url, width: draft.width, height: draft.height };
    }),
  );
}

/**
 * Removes receipt files from Storage.
 *
 * Best effort: a file that is already gone, or a delete that fails offline,
 * must not fail the transaction write that called this.
 */
export async function deleteReceiptFiles(receipts: ReceiptImage[]) {
  await Promise.all(
    receipts.map(async (r) => {
      try {
        await deleteObject(storageRef(r.path));
      } catch {
        // Orphaned object — harmless, and not worth interrupting the user for.
      }
    }),
  );
}

/**
 * Splits a mixed list into what needs uploading and what is already uploaded,
 * and works out which previously-saved receipts the user removed.
 */
export function diffReceipts(items: ReceiptItem[], original: ReceiptImage[]) {
  const drafts: DraftReceipt[] = [];
  const kept: ReceiptImage[] = [];

  for (const item of items) {
    if (isDraft(item)) drafts.push(item);
    else kept.push(item);
  }

  const keptIds = new Set(kept.map((r) => r.id));
  const removed = original.filter((r) => !keptIds.has(r.id));

  return { drafts, kept, removed };
}
