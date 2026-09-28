import type { LineItem } from '@/db/schema';

/**
 * A basket, not an inventory. Enough for a big market run; past this a single
 * document starts carrying more than a transaction should.
 */
export const MAX_ITEMS = 60;

/** How an expense is entered: one figure on the numpad, or a list of lines. */
export type EntryMode = 'amount' | 'items';

const MAX_QUANTITY = 999;

const UNIT = '(?:pcs?|pieces?|units?|packs?|x|×)';
const TRAILING_QTY = new RegExp(`\\s*(?:[x×]\\s*(\\d+)|(\\d+)\\s*${UNIT})\\.?$`, 'i');
const LEADING_QTY = new RegExp(`^(\\d+)\\s*${UNIT}?\\s+(.+)$`, 'i');

export interface ParsedItem {
  name: string;
  quantity: number | null;
  amount: number | null;
}

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toQuantity(raw: string | undefined): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 && n <= MAX_QUANTITY ? n : null;
}

/** Only an all-lowercase first word — `iPhone` and `KFC` are spelled on purpose. */
function capitalise(s: string) {
  const first = s.split(' ')[0];
  return first === first.toLowerCase() ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

/**
 * Reads a line typed the way people jot a shopping list — `Batteries 2 pcs,
 * 3400`, `2x bread 1,200`, `Rice #45000` — into a name, a quantity and a price.
 *
 * A trailing number is only taken as the price when something marks it as one:
 * a separator (`,` `@` `=` `#`), the currency symbol, or at least three digits.
 * Otherwise `iPhone 15` would be filed as a ₦15 iPhone. Anything it cannot read
 * stays in the name, where the user can see it and fix it.
 */
export function parseItemEntry(raw: string, symbol = '₦'): ParsedItem {
  let rest = raw.trim().replace(/\s+/g, ' ');
  let amount: number | null = null;

  const markers = [',', '@', '=', '#', '₦', symbol].map(escapeRegExp).join('|');
  const price = rest.match(
    new RegExp(`^(.*?)(?:\\s*(${markers})\\s*|\\s+)(\\d[\\d,]*(?:\\.\\d{1,2})?)$`),
  );
  if (price && price[1].trim()) {
    const [, head, marker, digits] = price;
    const value = Number(digits.replace(/,/g, ''));
    const looksLikePrice = !!marker || digits.includes(',') || /^\d{3,}/.test(digits);
    if (looksLikePrice && value > 0 && isFinite(value)) {
      amount = Math.round(value * 100) / 100;
      rest = head
        .trim()
        .replace(/[,@=\-–]+$/, '')
        .trim();
    }
  }

  let quantity: number | null = null;
  const trailing = rest.match(TRAILING_QTY);
  if (trailing && rest.slice(0, trailing.index).trim()) {
    quantity = toQuantity(trailing[1] ?? trailing[2]);
    if (quantity) rest = rest.slice(0, trailing.index).trim();
  } else {
    const leading = rest.match(LEADING_QTY);
    if (leading) {
      quantity = toQuantity(leading[1]);
      if (quantity) rest = leading[2].trim();
    }
  }

  return { name: capitalise(rest.replace(/[,@=]+$/, '').trim()), quantity, amount };
}

export function itemsTotal(items: LineItem[]): number {
  return Math.round(items.reduce((sum, i) => sum + i.amount, 0) * 100) / 100;
}

export function newItemId() {
  return `it_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * The description an itemised expense gets when the user never typed one, so a
 * list saves without asking them to name the shop. Reads well on the row:
 * `Batteries + 3 more`.
 */
export function describeItems(items: LineItem[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0].name;
  return `${items[0].name} + ${items.length - 1} more`;
}
