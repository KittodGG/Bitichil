import { useState, useEffect, useCallback, useRef } from 'react';
import { getBitcoinPrice, BitcoinPrice } from '../services/api/indodax';

// Coinbase WebSocket endpoint for BTC-USD
const WS_URL = 'wss://ws-feed.exchange.coinbase.com';

// USD to IDR conversion rate (updated periodically)
const USD_TO_IDR_RATE = 16200; // Approximate rate

export interface WebSocketPrice {
    usd: number;
    idr: number;
    usd_24h_change: number;
    idr_24h_change: number;
    high_24h: number;
    low_24h: number;
    volume_24h: number;
    last_updated_at: number;
}

interface UseWebSocketPriceResult {
    price: WebSocketPrice | null;
    previousPrice: WebSocketPrice | null;
    priceDirection: 'up' | 'down' | 'same';
    isConnected: boolean;
    isConnecting: boolean;
    error: Error | null;
    reconnect: () => void;
    usingFallback: boolean;
}

export const useWebSocketPrice = (): UseWebSocketPriceResult => {
    const [price, setPrice] = useState<WebSocketPrice | null>(null);
    const [previousPrice, setPreviousPrice] = useState<WebSocketPrice | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [usingFallback, setUsingFallback] = useState(false);

    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const reconnectAttemptsRef = useRef(0);
    const priceRef = useRef<WebSocketPrice | null>(null);
    const maxReconnectAttempts = 3; // Reduced for faster fallback
    const baseReconnectDelay = 1000;

    // Polling function for fallback
    const pollPrice = useCallback(async () => {
        try {
            const data = await getBitcoinPrice();
            const newPrice: WebSocketPrice = {
                usd: data.usd,
                idr: data.idr,
                usd_24h_change: data.usd_24h_change,
                idr_24h_change: data.idr_24h_change,
                high_24h: 0, // Not available in simple price
                low_24h: 0,  // Not available in simple price
                volume_24h: 0, // Not available in simple price
                last_updated_at: Date.now(),
            };

            if (priceRef.current) {
                setPreviousPrice(priceRef.current);
            }
            priceRef.current = newPrice;
            setPrice(newPrice);
            setError(null);
        } catch (e) {
            console.warn('[Polling] Failed to fetch price:', e);
            // Don't set error here to avoid UI flickering, just keep old price
        }
    }, []);

    const startPolling = useCallback(() => {
        console.log('[WebSocket] Switching to polling fallback...');
        setUsingFallback(true);
        setIsConnecting(false);
        setIsConnected(true); // Technically "connected" to a data source

        // Initial fetch
        pollPrice();

        // Clear existing interval
        if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
        }

        // Poll every 10 seconds
        pollingIntervalRef.current = setInterval(pollPrice, 10000);
    }, [pollPrice]);

    const connect = useCallback(() => {
        // If already using fallback, don't try to connect WS unless explicitly forced
        if (usingFallback && reconnectAttemptsRef.current >= maxReconnectAttempts) {
            return;
        }

        // Clear any existing reconnect timeout
        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
            reconnectTimeoutRef.current = null;
        }

        // Close existing connection if any
        if (wsRef.current) {
            wsRef.current.close();
        }

        setIsConnecting(true);
        setError(null);

        try {
            const ws = new WebSocket(WS_URL);
            wsRef.current = ws;

            ws.onopen = () => {
                console.log('[WebSocket] Connected to Coinbase');
                setIsConnected(true);
                setIsConnecting(false);
                setError(null);
                setUsingFallback(false);
                reconnectAttemptsRef.current = 0;

                // Stop polling if active
                if (pollingIntervalRef.current) {
                    clearInterval(pollingIntervalRef.current);
                    pollingIntervalRef.current = null;
                }

                // Subscribe to BTC-USD ticker
                const subscribeMessage = {
                    type: 'subscribe',
                    product_ids: ['BTC-USD'],
                    channels: ['ticker']
                };
                ws.send(JSON.stringify(subscribeMessage));
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);

                    if (data.type !== 'ticker') return;

                    const usdPrice = parseFloat(data.price);
                    const open24h = parseFloat(data.open_24h);
                    const priceChangePercent = ((usdPrice - open24h) / open24h) * 100;

                    const newPrice: WebSocketPrice = {
                        usd: usdPrice,
                        idr: usdPrice * USD_TO_IDR_RATE,
                        usd_24h_change: priceChangePercent,
                        idr_24h_change: priceChangePercent,
                        high_24h: parseFloat(data.high_24h),
                        low_24h: parseFloat(data.low_24h),
                        volume_24h: parseFloat(data.volume_24h),
                        last_updated_at: Date.now(),
                    };

                    if (priceRef.current) {
                        setPreviousPrice(priceRef.current);
                    }

                    priceRef.current = newPrice;
                    setPrice(newPrice);
                } catch (e) {
                    console.warn('[WebSocket] Failed to parse message:', e);
                }
            };

            ws.onerror = (event) => {
                console.error('[WebSocket] Error:', event);
                // Don't set error immediately, wait for close to decide next step
            };

            ws.onclose = (event) => {
                console.log('[WebSocket] Disconnected:', event.code, event.reason);
                setIsConnected(false);

                // If clean close, stop
                if (event.code === 1000) {
                    setIsConnecting(false);
                    return;
                }

                // Failed connection
                if (reconnectAttemptsRef.current < maxReconnectAttempts) {
                    const delay = baseReconnectDelay * Math.pow(2, reconnectAttemptsRef.current);
                    console.log(`[WebSocket] Reconnecting in ${delay}ms (attempt ${reconnectAttemptsRef.current + 1})`);

                    reconnectTimeoutRef.current = setTimeout(() => {
                        reconnectAttemptsRef.current++;
                        connect();
                    }, delay);
                } else {
                    console.warn('[WebSocket] Max reconnect attempts reached. Switching to fallback.');
                    setError(new Error('Connection failed, using fallback data source'));
                    startPolling();
                }
            };

        } catch (e) {
            console.error('[WebSocket] Failed to create connection:', e);
            // Immediate fallback if creation fails
            startPolling();
        }
    }, [startPolling, usingFallback]);

    const reconnect = useCallback(() => {
        reconnectAttemptsRef.current = 0;
        setUsingFallback(false);
        connect();
    }, [connect]);

    // Connect on mount
    useEffect(() => {
        connect();

        return () => {
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }
            if (pollingIntervalRef.current) {
                clearInterval(pollingIntervalRef.current);
            }
            if (wsRef.current) {
                wsRef.current.close(1000, 'Component unmounting');
            }
        };
    }, [connect]);

    // Determine price direction
    const priceDirection = (() => {
        if (!price || !previousPrice) return 'same';
        if (price.usd > previousPrice.usd) return 'up';
        if (price.usd < previousPrice.usd) return 'down';
        return 'same';
    })();

    return {
        price,
        previousPrice,
        priceDirection,
        isConnected,
        isConnecting,
        error,
        reconnect,
        usingFallback
    };
};

export default useWebSocketPrice;
