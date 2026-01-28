// Firebase Database Service - Joint Account Update
import { ref, push, set, get, onValue, remove } from 'firebase/database';
import { database } from './config';

export interface Transaction {
    id?: string;
    userId: string; // 'acil', 'kicil', or 'bersama'
    type: 'buy' | 'sell';
    amount: number; // BTC amount
    pricePerBTC: number; // Price in IDR
    totalValue: number; // Total transaction value in IDR
    notes?: string;
    createdAt: number;
}

export interface UserSummary {
    totalBTC: number;
    totalInvested: number;
    averagePrice: number; // alias for averagePurchasePrice
    transactionCount: number;
    currentValue: number;
    unrealizedPnL: number;
    unrealizedPnLPercent: number;
    // Missing properties added to match PortfolioSummary structure if needed
    // or we just rely on type assertions if we are careful. 
    // But better to align them.
    totalBought: number;
    totalSold: number;
    realizedPnL: number;
    averagePurchasePrice: number;
}

export interface JointSummary {
    total: UserSummary;
    acil: UserSummary;
    kicil: UserSummary;
}

// Transaction Functions

// Add transaction remains the same (adds to specific user)
export const addTransaction = async (transaction: Omit<Transaction, 'id' | 'createdAt'>): Promise<string> => {
    const transactionsRef = ref(database, `transactions/${transaction.userId}`);
    const newTransactionRef = push(transactionsRef);

    const newTransaction: Transaction = {
        ...transaction,
        createdAt: Date.now(),
    };

    await set(newTransactionRef, newTransaction);
    return newTransactionRef.key || '';
};

export const deleteTransaction = async (userId: string, transactionId: string): Promise<void> => {
    const transactionRef = ref(database, `transactions/${userId}/${transactionId}`);
    await remove(transactionRef);
};

// Real-time listener for ALL transactions (Joint View)
export const subscribeToJointTransactions = (
    callback: (transactions: Transaction[]) => void
): (() => void) => {
    const acilRef = ref(database, 'transactions/acil');
    const kicilRef = ref(database, 'transactions/kicil');
    const bersamaRef = ref(database, 'transactions/bersama');

    let acilTransactions: Transaction[] = [];
    let kicilTransactions: Transaction[] = [];
    let bersamaTransactions: Transaction[] = [];

    const updateJoint = () => {
        const combined = [...acilTransactions, ...kicilTransactions, ...bersamaTransactions];
        // Sort by createdAt descending
        callback(combined.sort((a, b) => b.createdAt - a.createdAt));
    };

    const unsubscribeAcil = onValue(acilRef, (snapshot) => {
        acilTransactions = [];
        if (snapshot.exists()) {
            snapshot.forEach((child) => {
                acilTransactions.push({ id: child.key || undefined, ...child.val() });
            });
        }
        updateJoint();
    });

    const unsubscribeKicil = onValue(kicilRef, (snapshot) => {
        kicilTransactions = [];
        if (snapshot.exists()) {
            snapshot.forEach((child) => {
                kicilTransactions.push({ id: child.key || undefined, ...child.val() });
            });
        }
        updateJoint();
    });

    const unsubscribeBersama = onValue(bersamaRef, (snapshot) => {
        bersamaTransactions = [];
        if (snapshot.exists()) {
            snapshot.forEach((child) => {
                bersamaTransactions.push({ id: child.key || undefined, ...child.val() });
            });
        }
        updateJoint();
    });

    // Return a function that unsubscribes both
    return () => {
        unsubscribeAcil();
        unsubscribeKicil();
        unsubscribeBersama();
    };
};

export const updatePriceCache = async (price: { idr: number; usd: number; change24h: number }): Promise<void> => {
    const priceRef = ref(database, 'priceCache/btc');
    await set(priceRef, {
        ...price,
        lastUpdated: Date.now(),
    });
};

export const subscribeToPriceCache = (
    callback: (price: { idr: number; usd: number; change24h: number; lastUpdated: number } | null) => void
): (() => void) => {
    const priceRef = ref(database, 'priceCache/btc');
    const unsubscribe = onValue(priceRef, (snapshot) => {
        if (snapshot.exists()) {
            callback(snapshot.val());
        } else {
            callback(null);
        }
    });
    return unsubscribe;
};

// Initialize user data if not exists
export const initializeUser = async (userId: string): Promise<void> => {
    const userRef = ref(database, `users/${userId}`);
    const snapshot = await get(userRef);

    if (!snapshot.exists()) {
        await set(userRef, {
            displayName: userId === 'acil' ? 'Acil' : 'Kicil',
            createdAt: Date.now(),
        });
    }
};

export default {
    addTransaction,
    deleteTransaction,
    subscribeToJointTransactions,
    updatePriceCache,
    subscribeToPriceCache,
    initializeUser,
};
