import { getTransaction, TransactionWithCategory } from '@/db';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/stores';

interface Props {
  id: string;
}

/**
 * Hook to get transaction by id
 */
export const useGetTransactionById = (props: Props) => {
  const { id } = props;
  const [transaction, setTransaction] = useState<TransactionWithCategory | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    const tx = await getTransaction(id);
    setTransaction(tx);
    setLoading(false);
  };

  const lastMutationAt = useAppStore((s) => s.lastMutationAt);

  useEffect(() => {
    refresh();
  }, [id, lastMutationAt]);

  return { transaction, loading, refresh };
};
