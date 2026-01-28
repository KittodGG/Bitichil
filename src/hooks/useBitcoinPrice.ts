// Bitcoin Price Hook - Realtime price, no history dependency
import { useState, useEffect, useCallback, useRef } from 'react';
import { getBitcoinPrice, BitcoinPrice } from '../services/api/indodax';

const REFRESH_INTERVAL = 2000; // 2 seconds for realtime

interface UseBitcoinPriceResult {
    price: BitcoinPrice | null;
    previousPrice: BitcoinPrice | null;
    priceChange: 'up' | 'down' | 'same';
    isLoading: boolean;
    error: Error | null;
    lastUpdated: Date | null;
    isRefreshing: boolean;
    secondsUntilRefresh: number;
    refetch: () => Promise<void>;
}

export const useBitcoinPrice = (): UseBitcoinPriceResult => {
    const [price, setPrice] = useState<BitcoinPrice | null>(null);
    const [previousPrice, setPreviousPrice] = useState<BitcoinPrice | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
    const [secondsUntilRefresh, setSecondsUntilRefresh] = useState(REFRESH_INTERVAL / 1000);

    const priceRef = useRef<BitcoinPrice | null>(null);

    const fetchPrice = useCallback(async (showRefreshing = false) => {
        try {
            if (showRefreshing) setIsRefreshing(true);
            if (showRefreshing) setError(null);

            const newPrice = await getBitcoinPrice();

            // Store previous price for comparison
            if (priceRef.current) {
                setPreviousPrice(priceRef.current);
            }

            priceRef.current = newPrice;
            setPrice(newPrice);
            setLastUpdated(new Date());
            setError(null);

            // Reset timer on success
            setSecondsUntilRefresh(REFRESH_INTERVAL / 1000);
        } catch (err: any) {
            console.warn('Price fetch failed:', err);
            setError(err as Error);
        } finally {
            setIsLoading(false);
            if (showRefreshing) setIsRefreshing(false);
        }
    }, []);

    // Initial fetch
    useEffect(() => {
        fetchPrice();
    }, [fetchPrice]);

    // Auto-refresh interval
    useEffect(() => {
        const interval = setInterval(() => {
            fetchPrice(false);
        }, REFRESH_INTERVAL);

        return () => clearInterval(interval);
    }, [fetchPrice]);

    // Countdown timer
    useEffect(() => {
        const countdownInterval = setInterval(() => {
            setSecondsUntilRefresh(prev => {
                if (prev <= 0) return REFRESH_INTERVAL / 1000;
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(countdownInterval);
    }, []);

    // Determine price direction
    const priceChange = (() => {
        if (!price || !previousPrice) return 'same';
        if (price.idr > previousPrice.idr) return 'up';
        if (price.idr < previousPrice.idr) return 'down';
        return 'same';
    })();

    return {
        price,
        previousPrice,
        priceChange,
        isLoading,
        error,
        lastUpdated,
        isRefreshing,
        secondsUntilRefresh,
        refetch: () => {
            setSecondsUntilRefresh(REFRESH_INTERVAL / 1000);
            return fetchPrice(true);
        },
    };
};

export default useBitcoinPrice;
