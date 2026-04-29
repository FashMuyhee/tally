type ClassValue = string | false | null | undefined;

/**
 * Merges class name strings, filtering out falsy values.
 * Use instead of inline template-literal conditionals for readability.
 *
 * @example
 * cn('flex-1 py-2', active && 'bg-surface font-geist-semibold', !active && 'bg-transparent')
 */
export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(' ');
}
