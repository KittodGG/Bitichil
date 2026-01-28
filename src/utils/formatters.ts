// Formatting Utilities

/**
 * Format number as Indonesian Rupiah
 */
export const formatIDR = (amount: number, compact: boolean = false): string => {
    if (compact && Math.abs(amount) >= 1_000_000_000) {
        return `Rp ${(amount / 1_000_000_000).toFixed(2)}B`;
    }
    if (compact && Math.abs(amount) >= 1_000_000) {
        return `Rp ${(amount / 1_000_000).toFixed(2)}M`;
    }
    if (compact && Math.abs(amount) >= 1_000) {
        return `Rp ${(amount / 1_000).toFixed(2)}K`;
    }

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

/**
 * Format number as US Dollar
 */
export const formatUSD = (amount: number, compact: boolean = false): string => {
    if (compact && Math.abs(amount) >= 1_000_000_000) {
        return `$${(amount / 1_000_000_000).toFixed(2)}B`;
    }
    if (compact && Math.abs(amount) >= 1_000_000) {
        return `$${(amount / 1_000_000).toFixed(2)}M`;
    }
    if (compact && Math.abs(amount) >= 1_000) {
        return `$${(amount / 1_000).toFixed(2)}K`;
    }

    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
};

/**
 * Format BTC amount with proper decimal places
 */
export const formatBTC = (amount: number): string => {
    if (amount === 0) return '0 BTC';

    // Show up to 8 decimal places for small amounts
    const formatted = amount.toLocaleString('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 8,
    });

    return `${formatted} BTC`;
};

/**
 * Format Satoshis (1 BTC = 100,000,000 sats)
 */
export const formatSats = (btc: number): string => {
    const sats = Math.round(btc * 100_000_000);
    return `${sats.toLocaleString()} sats`;
};

/**
 * Format percentage with + or - sign
 */
export const formatPercentage = (value: number, decimals: number = 2): string => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(decimals)}%`;
};

/**
 * Format large number with abbreviation
 */
export const formatCompactNumber = (num: number): string => {
    if (num >= 1_000_000_000_000) {
        return `${(num / 1_000_000_000_000).toFixed(2)}T`;
    }
    if (num >= 1_000_000_000) {
        return `${(num / 1_000_000_000).toFixed(2)}B`;
    }
    if (num >= 1_000_000) {
        return `${(num / 1_000_000).toFixed(2)}M`;
    }
    if (num >= 1_000) {
        return `${(num / 1_000).toFixed(2)}K`;
    }
    return num.toFixed(2);
};

/**
 * Format timestamp to relative time
 */
export const formatRelativeTime = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 7) {
        return new Date(timestamp).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    }
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
};

/**
 * Format date for display
 */
export const formatDate = (timestamp: number, format: 'short' | 'long' | 'time' = 'short'): string => {
    const date = new Date(timestamp);

    switch (format) {
        case 'long':
            return date.toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            });
        case 'time':
            return date.toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
            });
        case 'short':
        default:
            return date.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
            });
    }
};
