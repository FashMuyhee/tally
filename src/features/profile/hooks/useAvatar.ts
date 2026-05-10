import { useMemo } from 'react';

/**
 * Generates a unique avatar URL using the DiceBear HTTP API based on the user's name.
 * Utilizes the 'lorelei' style and returns a PNG image URL.
 * The result is memoized to prevent unnecessary recalculations across renders.
 *
 * @param {string} name - The seed string (typically the user's name) used to generate the avatar if seedOverride is not provided.
 * @param {string | null} [seedOverride] - Optional predefined seed to use instead of the name.
 * @returns {string} The formatted DiceBear image URL.
 */
export function useAvatar(name: string, seedOverride?: string | null): string {
  return useMemo(() => {
    const seed = seedOverride || name;
    return `https://api.dicebear.com/9.x/toon-head/png?seed=${encodeURIComponent(seed)}&size=128`;
  }, [name, seedOverride]);
}
