import type { TransactionDoc } from '@/db/schema';

/**
 * Enough to describe a purchase from more than one angle, few enough that the
 * row still reads at a glance. Past about five they stop being labels and
 * become a second description.
 */
export const MAX_TAGS = 5;

/**
 * One canonical form per tag, so `Work`, `work ` and `Work Trip` do not become
 * three separate labels for the same thing.
 *
 * Spaces become hyphens rather than being stripped: `detty december` is one tag
 * the user typed as two words, and `dettydecember` is not what they meant.
 */
export function normaliseTag(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Normalised, de-duplicated, and capped — what actually gets written. */
export function cleanTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];

  for (const tag of tags) {
    const t = normaliseTag(tag);
    if (!t || seen.has(t)) continue;
    seen.add(t);
    out.push(t);
    if (out.length >= MAX_TAGS) break;
  }

  return out;
}

/**
 * Tags the account already uses, most-used first.
 *
 * Derived from the transactions already in the store rather than kept in a
 * collection of their own: a tag exists exactly as long as something is tagged
 * with it, which means there is no separate list to fall out of step, and
 * renaming is the only thing this cannot do cheaply.
 */
export function allTags(transactions: TransactionDoc[]): string[] {
  const counts = new Map<string, number>();

  for (const t of transactions) {
    for (const tag of t.tags ?? []) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([t]) => t);
}

/**
 * Existing tags matching what has been typed so far, minus the ones already on
 * this transaction. Capped, because a suggestion list long enough to scroll is
 * slower than typing the tag out.
 */
export function suggestTags(
  transactions: TransactionDoc[],
  query: string,
  exclude: string[] = [],
  limit = 6,
): string[] {
  const needle = normaliseTag(query);
  const taken = new Set(exclude.map(normaliseTag));

  return allTags(transactions)
    .filter((tag) => !taken.has(tag) && (!needle || tag.includes(needle)))
    .slice(0, limit);
}

/**
 * Merchants the account has used before, for the field people actually fill in.
 *
 * Suggesting what was typed last time removes more keystrokes than any change
 * to the form's shape — and it is the same data, already in memory.
 */
export function suggestMerchants(
  transactions: TransactionDoc[],
  query: string,
  limit = 5,
): string[] {
  const needle = query.trim().toLowerCase();
  if (needle.length < 2) return [];

  const seen = new Map<string, number>();
  for (const t of transactions) {
    const merchant = t.merchant?.trim();
    if (!merchant) continue;
    const key = merchant.toLowerCase();
    if (key === needle) continue;
    if (!key.includes(needle)) continue;
    seen.set(merchant, (seen.get(merchant) ?? 0) + 1);
  }

  return [...seen.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([m]) => m);
}
