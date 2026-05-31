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
  const authUser = useAppStore((s) => s.authUser);
  const lastMutationAt = useAppStore((s) => s.lastMutationAt);

  const refresh = async () => {
    if (!authUser) return;
    setLoading(true);
    const tx = await getTransaction(authUser.uid, id);
    setTransaction(tx);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, [id, lastMutationAt, authUser?.uid]);

  return { transaction, loading, refresh };
};
