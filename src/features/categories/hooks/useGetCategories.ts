import { useDataStore } from '@/stores/useDataStore';

/**
 * Hook to get all categories
 */
export function useGetCategories() {
  const categories = useDataStore((s) => s.categories);
  const categoriesLoaded = useDataStore((s) => s.loaded.categories);

  function refresh() {
    // Refresh is now automatically handled by Firestore onSnapshot
    // We can keep the signature for compatibility if needed.
  }

  return { categories, loading: !categoriesLoaded, refresh };
}
