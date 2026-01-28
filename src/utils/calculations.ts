// Portfolio Calculations

import { Transaction } from '../services/firebase/database';

export interface PortfolioSummary {
    totalBTC: number;
    totalInvested: number;       // Total IDR spent on buying
    averagePurchasePrice: number; // Average price per BTC
    currentValue: number;         // Current portfolio value in IDR
    unrealizedPnL: number;        // Profit/Loss in IDR
    unrealizedPnLPercent: number; // Profit/Loss percentage
    totalBought: number;          // Total BTC bought
    totalSold: number;            // Total BTC sold
    realizedPnL: number;          // Realized profit from sales
}

/**
 * Calculate complete portfolio summary from transactions
 */
export const calculatePortfolioSummary = (
    transactions: Transaction[],
    currentPrice: number
): PortfolioSummary => {
    let totalBTC = 0;
    let totalInvested = 0;
    let totalBought = 0;
    let totalSold = 0;
    let buyValue = 0;
    let sellValue = 0;

    transactions.forEach((tx) => {
        if (tx.type === 'buy') {
            totalBTC += tx.amount;
            totalBought += tx.amount;
            totalInvested += tx.totalValue;
            buyValue += tx.totalValue;
        } else {
            totalBTC -= tx.amount;
            totalSold += tx.amount;
            sellValue += tx.totalValue;
        }
    });

    // Calculate average purchase price (only from buys)
    const averagePurchasePrice = totalBought > 0 ? buyValue / totalBought : 0;

    // Current portfolio value
    const currentValue = totalBTC * currentPrice;

    // Unrealized P&L (based on current holdings)
    const costBasisOfCurrentHoldings = totalBTC * averagePurchasePrice;
    const unrealizedPnL = currentValue - costBasisOfCurrentHoldings;
    const unrealizedPnLPercent = costBasisOfCurrentHoldings > 0
        ? (unrealizedPnL / costBasisOfCurrentHoldings) * 100
        : 0;

    // Realized P&L (from sold BTC)
    const costBasisOfSold = totalSold * averagePurchasePrice;
    const realizedPnL = sellValue - costBasisOfSold;

    return {
        totalBTC,
        totalInvested: buyValue - sellValue, // Net investment
        averagePurchasePrice,
        currentValue,
        unrealizedPnL,
        unrealizedPnLPercent,
        totalBought,
        totalSold,
        realizedPnL,
    };
};

/**
 * Calculate profit/loss for a specific transaction at current price
 */
export const calculateTransactionPnL = (
    transaction: Transaction,
    currentPrice: number
): { pnl: number; pnlPercent: number } => {
    if (transaction.type === 'sell') {
        return { pnl: 0, pnlPercent: 0 }; // Sales are realized, no unrealized P&L
    }

    const costBasis = transaction.amount * transaction.pricePerBTC;
    const pnl = (transaction.amount * currentPrice) - costBasis; // Calculate PnL based on current price vs cost basis
    const pnlPercent = (pnl / costBasis) * 100; // Percentage based on cost basis

    return { pnl, pnlPercent };
};

/**
 * Calculate Dollar-Cost-Average (DCA) price
 */
export const calculateDCA = (transactions: Transaction[]): number => {
    const buyTransactions = transactions.filter(tx => tx.type === 'buy');

    if (buyTransactions.length === 0) return 0;

    const totalValue = buyTransactions.reduce((sum, tx) => sum + tx.totalValue, 0);
    const totalBTC = buyTransactions.reduce((sum, tx) => sum + tx.amount, 0);

    return totalBTC > 0 ? totalValue / totalBTC : 0;
};

/**
 * Calculate break-even price (price at which portfolio P&L = 0)
 */
export const calculateBreakEvenPrice = (
    transactions: Transaction[]
): number => {
    const summary = calculatePortfolioSummary(transactions, 0);

    if (summary.totalBTC <= 0) return 0;

    // Break-even is the average purchase price
    return summary.averagePurchasePrice;
};

/**
 * Calculate ROI (Return on Investment)
 */
export const calculateROI = (
    totalInvested: number,
    currentValue: number
): number => {
    if (totalInvested <= 0) return 0;
    return ((currentValue - totalInvested) / totalInvested) * 100;
};

/**
 * Calculate HODL value (if you held from first purchase)
 */
export const calculateHODLValue = (
    transactions: Transaction[],
    currentPrice: number
): number => {
    const firstBuy = transactions
        .filter(tx => tx.type === 'buy')
        .sort((a, b) => a.createdAt - b.createdAt)[0];

    if (!firstBuy) return 0;

    // If you just held from first purchase at same cost
    const theoreticalBTC = firstBuy.totalValue / firstBuy.pricePerBTC;
    return theoreticalBTC * currentPrice;
};
