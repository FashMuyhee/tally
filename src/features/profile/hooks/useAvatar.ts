import { useMemo } from 'react';

/**
 * Generates a unique avatar URL using the DiceBear HTTP API based on the user's name.
 * Utilizes the 'lorelei' style and returns a PNG image URL.
 * The result is memoized to prevent unnecessary recalculations across renders.
 *
 * @param {string} name - The seed string (typically the user's name) used to generate the avatar.
 * @returns {string} The formatted DiceBear image URL.
 */
export function useAvatar(name: string): string {
  return useMemo(() => {
    return `https://api.dicebear.com/9.x/lorelei/png?seed=${encodeURIComponent(name)}&size=128`;
  }, [name]);
}
