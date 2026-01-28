// Indodax + Realtime Exchange Rate API Service
import AsyncStorage from '@react-native-async-storage/async-storage';

const INDODAX_URL = 'https://indodax.com/api';
const EXCHANGE_RATE_URL = 'https://api.frankfurter.app/latest?from=USD&to=IDR';
const CACHE_KEY = '@bitichil_price_cache';
const RATE_CACHE_KEY = '@bitichil_usd_idr_rate';
const CACHE_DURATION = 2000; // 2s for price
const RATE_CACHE_DURATION = 3600000; // 1 hour for exchange rate

export interface BitcoinPrice {
    idr: number;
    usd: number;
    idr_24h_change: number;
    usd_24h_change: number;
    last_updated_at: number;
}

const FALLBACK_PRICE: BitcoinPrice = {
    idr: 1650000000,
    usd: 102000,
    idr_24h_change: 0,
    usd_24h_change: 0,
    last_updated_at: Date.now(),
};

let memoryCache: {
    data: BitcoinPrice | null;
    timestamp: number;
} = {
    data: null,
    timestamp: 0,
};

let usdIdrRate: { rate: number; timestamp: number } = {
    rate: 16300, // Fallback rate
    timestamp: 0,
};

// Fetch USD/IDR rate (cached for 1 hour)
const getUsdIdrRate = async (): Promise<number> => {
    const now = Date.now();

    if (usdIdrRate.rate && (now - usdIdrRate.timestamp < RATE_CACHE_DURATION)) {
        return usdIdrRate.rate;
    }

    try {
        const response = await fetch(EXCHANGE_RATE_URL);
        if (response.ok) {
            const data = await response.json();
            const rate = data.rates?.IDR || 16300;
            usdIdrRate = { rate, timestamp: now };
            console.log('Exchange rate fetched: 1 USD =', rate, 'IDR');
            return rate;
        }
    } catch (error) {
        console.warn('Exchange rate fetch failed:', error);
    }

    return usdIdrRate.rate || 16300;
};

export const getBitcoinPrice = async (): Promise<BitcoinPrice> => {
    const now = Date.now();

    if (memoryCache.data && (now - memoryCache.timestamp < CACHE_DURATION)) {
        return memoryCache.data;
    }

    try {
        // Fetch both in parallel
        const [tickerResponse, exchangeRate] = await Promise.all([
            fetch(`${INDODAX_URL}/btc_idr/ticker`),
            getUsdIdrRate()
        ]);

        if (!tickerResponse.ok) {
            throw new Error(`API error: ${tickerResponse.status}`);
        }

        const data = await tickerResponse.json();
        const ticker = data.ticker;
        const idrPrice = parseFloat(ticker.last);
        const usdPrice = idrPrice / exchangeRate;

        // Calculate 24h change
        const high = parseFloat(ticker.high);
        const low = parseFloat(ticker.low);
        const midPrice = (high + low) / 2;
        const change24h = midPrice > 0 ? ((idrPrice - midPrice) / midPrice) * 100 : 0;

        const price: BitcoinPrice = {
            idr: idrPrice,
            usd: usdPrice,
            idr_24h_change: change24h,
            usd_24h_change: change24h,
            last_updated_at: now,
        };

        memoryCache = { data: price, timestamp: now };
        AsyncStorage.setItem(CACHE_KEY, JSON.stringify(memoryCache)).catch(() => { });

        console.log('Indodax BTC:', idrPrice.toLocaleString(), 'IDR | $', usdPrice.toFixed(2), 'USD');
        return price;
    } catch (error) {
        console.warn('Price fetch failed:', error);
        if (memoryCache.data) return memoryCache.data;
        return { ...FALLBACK_PRICE, last_updated_at: now };
    }
};
