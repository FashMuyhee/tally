import { twMerge } from 'tailwind-merge';

type ClassValue = string | false | null | undefined;

/**
 * Merges class name strings using tailwind-merge to handle conflicts.
 * Use instead of inline template-literal conditionals for readability.
 *
 * @example
 * cn('flex-1 py-2', active && 'bg-surface font-geist-semibold', !active && 'bg-transparent')
 */
export function cn(...classes: ClassValue[]): string {
  return twMerge(classes.filter(Boolean) as string[]);
}
