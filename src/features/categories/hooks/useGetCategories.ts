import { useEffect, useState } from 'react';
import { getCategories } from '@/db/queries';
import { useAppStore } from '@/stores';
import { Category } from '@/db/schema';

/**
 * Hook to get all categories
 */
export function useGetCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const lastMutationAt = useAppStore((s) => s.lastMutationAt);
  const authUser = useAppStore((s) => s.authUser);

  useEffect(() => {
    refresh();
  }, [lastMutationAt, authUser?.uid]);

  function refresh() {
    if (!authUser) {
      setLoading(false);
      return;
    }
    setLoading(true);
    getCategories(authUser.uid)
      .then(setCategories)
      .finally(() => setLoading(false));
  }

  return { categories, loading, refresh };
}
