// Portfolio Hook
import { useMemo } from 'react';
import { Transaction } from '../services/firebase/database';
import {
    calculatePortfolioSummary,
    calculateDCA,
    calculateBreakEvenPrice,
    PortfolioSummary,
} from '../utils/calculations';

export interface UsePortfolioReturn {
    summary: PortfolioSummary;
    dcaPrice: number;
    breakEvenPrice: number;
    isProfitable: boolean;
    profitColor: string;
}

export const usePortfolio = (
    transactions: Transaction[],
    currentPrice: number
): UsePortfolioReturn => {
    const summary = useMemo(
        () => calculatePortfolioSummary(transactions, currentPrice),
        [transactions, currentPrice]
    );

    const dcaPrice = useMemo(
        () => calculateDCA(transactions),
        [transactions]
    );

    const breakEvenPrice = useMemo(
        () => calculateBreakEvenPrice(transactions),
        [transactions]
    );

    const isProfitable = summary.unrealizedPnL >= 0;
    const profitColor = isProfitable ? '#52B788' : '#E5484D';

    return {
        summary,
        dcaPrice,
        breakEvenPrice,
        isProfitable,
        profitColor,
    };
};

export default usePortfolio;
