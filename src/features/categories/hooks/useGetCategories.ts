import { useEffect, useState } from 'react';
import { getCategories } from '@/db/queries';
import { useAppStore } from '@/stores';
import { Category } from '@/db/schema';

/**
 * Hook to get all categories
 */
export function useGetCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const lastMutationAt = useAppStore((s) => s.lastMutationAt);

  useEffect(() => {
    refresh();
  }, [lastMutationAt]);

  function refresh() {
    getCategories().then(setCategories);
  }

  return { categories, refresh };
}
