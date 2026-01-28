// Updated useTransactions Hook - Joint Account Logic
import { useState, useEffect, useCallback } from 'react';
import {
    Transaction,
    subscribeToJointTransactions,
    addTransaction as addTx,
    deleteTransaction as deleteTx,
    JointSummary
} from '../services/firebase/database';
import { calculatePortfolioSummary } from '../utils/calculations';

interface UseTransactionsResult {
    transactions: Transaction[]; // Merged transactions
    jointSummary: JointSummary;  // Calculated summary
    isLoading: boolean;
    error: Error | null;
    addTransaction: (transaction: Omit<Transaction, 'id' | 'userId' | 'createdAt'>, userId: string) => Promise<string>;
    deleteTransaction: (transactionId: string, userId: string) => Promise<void>;
    refetch: () => void;
    getUserTransactions: (userId: string) => Transaction[];
}

export const useTransactions = (currentPrice: number = 0): UseTransactionsResult => {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        setIsLoading(true);

        const loaded = { acil: false, kicil: false }; // Track if both fired? No, callback fires for each. Note: Logic in service handles merging.
        // Actually, the service fires callback on Every update.
        // We just need ANY update to clear loading? Or wait? 
        // Service fires updateJoint() for Acil and Kicil separately. 
        // We can just rely on the first callback to clear loading.

        let timeoutId = setTimeout(() => {
            if (isLoading) {
                console.warn('[Bitichil] Transactions subscription timed out after 5s, showing cached data');
                setIsLoading(false);
            }
        }, 5000); // 5s safety timeout - reduced for better UX

        // Subscribe to ALL transactions
        const unsubscribe = subscribeToJointTransactions((txs) => {
            setTransactions(txs);
            setIsLoading(false);
            setError(null);
            clearTimeout(timeoutId);
        });

        return () => {
            unsubscribe();
            clearTimeout(timeoutId);
        };
    }, [refreshKey]);

    const addTransaction = useCallback(async (
        transaction: Omit<Transaction, 'id' | 'userId' | 'createdAt'>,
        userId: string
    ): Promise<string> => {
        try {
            const id = await addTx({
                ...transaction,
                notes: transaction.notes || '', // Sanitize undefined notes
                userId,
            });
            return id;
        } catch (err) {
            setError(err as Error);
            throw err;
        }
    }, []);

    const deleteTransaction = useCallback(async (transactionId: string, userId: string): Promise<void> => {
        try {
            await deleteTx(userId, transactionId);
        } catch (err) {
            setError(err as Error);
            throw err;
        }
    }, []);

    // Calculate summaries on the fly
    const jointSummary = (() => {
        const acilTx = transactions.filter(t => t.userId === 'acil');
        const kicilTx = transactions.filter(t => t.userId === 'kicil');

        const total = calculatePortfolioSummary(transactions, currentPrice);
        const acil = calculatePortfolioSummary(acilTx, currentPrice);
        const kicil = calculatePortfolioSummary(kicilTx, currentPrice);

        // Map to UserSummary shape (including averagePrice alias)
        return {
            total: { ...total, averagePrice: total.averagePurchasePrice, transactionCount: transactions.length },
            acil: { ...acil, averagePrice: acil.averagePurchasePrice, transactionCount: acilTx.length },
            kicil: { ...kicil, averagePrice: kicil.averagePurchasePrice, transactionCount: kicilTx.length },
        };
    })();

    const getUserTransactions = useCallback((userId: string) => {
        return transactions.filter(t => t.userId === userId);
    }, [transactions]);

    return {
        transactions,
        jointSummary,
        isLoading,
        error,
        addTransaction,
        deleteTransaction,
        refetch: () => setRefreshKey((k) => k + 1),
        getUserTransactions,
    };
};

export default useTransactions;
