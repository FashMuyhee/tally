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
  const authUser = useAppStore((s) => s.authUser);

  useEffect(() => {
    refresh();
  }, [lastMutationAt, authUser?.uid]);

  function refresh() {
    if (!authUser) return;
    getCategories(authUser.uid).then(setCategories);
  }

  return { categories, refresh };
}
