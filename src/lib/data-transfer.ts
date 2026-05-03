import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import RNBlobUtil from 'react-native-blob-util';
import { sqliteDb } from '@/db/client';

// ─── Raw DB row types (snake_case — what getAllAsync actually returns) ─────────

interface RawUser {
  id: number;
  name: string;
  currency: string | null;
  currency_symbol: string | null;
  budget_reset_day: number | null;
  theme: string | null;
  online_backup_enabled: number | null;
  last_local_backup: string | null;
  last_online_backup: string | null;
  onboarding_complete: number | null;
  created_at: string;
}

interface RawCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  soft_color: string;
  type: string;
  budget_amount: number | null;
  sort_order: number | null;
  is_default: number | null;
  created_at: string;
}

interface RawTransaction {
  id: string;
  type: string;
  amount: number;
  category_id: string | null;
  merchant: string;
  note: string | null;
  date: string;
  time: string | null;
  is_recurring: number | null;
  recurring_period: string | null;
  receipt_uri: string | null;
  created_at: string;
}

interface RawBudget {
  id: string;
  category_id: string | null;
  month: string;
  amount: number;
  alert_threshold: number | null;
  roll_over: number | null;
  created_at: string;
}

// ─── Format ──────────────────────────────────────────────────────────────────

export const EXPORT_VERSION = 1;

export interface TallyExport {
  version: number;
  exportedAt: string;
  users: RawUser[];
  categories: RawCategory[];
  transactions: RawTransaction[];
  budgets: RawBudget[];
}

// ─── Export ───────────────────────────────────────────────────────────────────

async function queryAll<T>(sql: string): Promise<T[]> {
  const result = await sqliteDb.getAllAsync<T>(sql);
  return result;
}

export async function buildExportPayload(): Promise<TallyExport> {
  const [users, categories, transactions, budgets] = await Promise.all([
    queryAll<RawUser>('SELECT * FROM users'),
    queryAll<RawCategory>('SELECT * FROM categories ORDER BY sort_order'),
    queryAll<RawTransaction>('SELECT * FROM transactions ORDER BY date DESC, time DESC'),
    queryAll<RawBudget>('SELECT * FROM budgets'),
  ]);

  return {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    users,
    categories,
    transactions,
    budgets,
  };
}

export async function exportAndShare(): Promise<void> {
  const payload = await buildExportPayload();
  const json = JSON.stringify(payload, null, 2);

  const filename = `tally-export-${new Date().toISOString().slice(0, 10)}.json`;
  const tmp = new File(Paths.cache, filename);
  tmp.write(json);

  if (Platform.OS === 'android') {
    // Write directly to MediaStore Downloads collection — no share sheet
    await RNBlobUtil.MediaCollection.copyToMediaStore(
      { name: filename, parentFolder: 'Tally', mimeType: 'application/json' },
      'Download',
      tmp.uri.replace('file://', '')
    );
    return;
  }

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) throw new Error("Sharing isn't supported on this device");

  await Sharing.shareAsync(tmp.uri, {
    mimeType: 'application/json',
    dialogTitle: 'Export Tally data',
    UTI: 'public.json',
  });
}

// ─── Import ───────────────────────────────────────────────────────────────────

export class ImportValidationError extends Error {}

export function validateExport(raw: unknown): TallyExport {
  if (!raw || typeof raw !== 'object') throw new ImportValidationError("This doesn't look like a Tally export file — please select a valid export");

  const obj = raw as Record<string, unknown>;

  if (obj.version !== EXPORT_VERSION) {
    throw new ImportValidationError(
      `This export was made with a different version of Tally (v${obj.version}) — please update the app and try again`
    );
  }
  if (!Array.isArray(obj.users) || obj.users.length === 0) {
    throw new ImportValidationError('This file is missing account data — it may be incomplete or corrupted');
  }
  if (!Array.isArray(obj.categories)) throw new ImportValidationError('This file is missing category data — it may be incomplete or corrupted');
  if (!Array.isArray(obj.transactions)) throw new ImportValidationError('This file is missing transaction data — it may be incomplete or corrupted');
  if (!Array.isArray(obj.budgets)) throw new ImportValidationError('This file is missing budget data — it may be incomplete or corrupted');

  return obj as unknown as TallyExport;
}

export async function pickAndParseExport(): Promise<TallyExport> {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/json',
    copyToCacheDirectory: true,
  });

  if (result.canceled || result.assets.length === 0) {
    throw new ImportValidationError('No file selected');
  }

  const file = new File(result.assets[0].uri);
  if (!file.exists) throw new ImportValidationError("Couldn't read the selected file — try again");

  let parsed: unknown;
  try {
    const json = await file.text();
    parsed = JSON.parse(json);
  } catch {
    throw new ImportValidationError("This file doesn't appear to be a valid Tally export — make sure you selected the right file");
  }

  return validateExport(parsed);
}

export async function applyImport(data: TallyExport): Promise<void> {
  await sqliteDb.withTransactionAsync(async () => {
    await sqliteDb.execAsync(`
      DELETE FROM budgets;
      DELETE FROM transactions;
      DELETE FROM categories;
      DELETE FROM users;
    `);

    for (const u of data.users) {
      await sqliteDb.runAsync(
        `INSERT INTO users (id, name, currency, currency_symbol, budget_reset_day, theme,
          online_backup_enabled, last_local_backup, last_online_backup, onboarding_complete, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
        [u.id, u.name, u.currency ?? 'NGN', u.currency_symbol ?? '₦',
         u.budget_reset_day ?? 1, u.theme ?? 'system',
         u.online_backup_enabled ? 1 : 0,
         u.last_local_backup ?? null, u.last_online_backup ?? null, u.created_at]
      );
    }

    for (const c of data.categories) {
      await sqliteDb.runAsync(
        `INSERT INTO categories (id, name, icon, color, soft_color, type, budget_amount, sort_order, is_default, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [c.id, c.name, c.icon, c.color, c.soft_color, c.type,
         c.budget_amount ?? null, c.sort_order ?? 0, c.is_default ? 1 : 0, c.created_at]
      );
    }

    for (const t of data.transactions) {
      await sqliteDb.runAsync(
        `INSERT INTO transactions (id, type, amount, category_id, merchant, note, date, time,
          is_recurring, recurring_period, receipt_uri, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [t.id, t.type, t.amount, t.category_id ?? null, t.merchant, t.note ?? null,
         t.date, t.time ?? null, t.is_recurring ? 1 : 0,
         t.recurring_period ?? null, t.receipt_uri ?? null, t.created_at]
      );
    }

    for (const b of data.budgets) {
      await sqliteDb.runAsync(
        `INSERT INTO budgets (id, category_id, month, amount, alert_threshold, roll_over, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [b.id, b.category_id ?? null, b.month, b.amount,
         b.alert_threshold ?? 0.8, b.roll_over ? 1 : 0, b.created_at]
      );
    }
  });
}
