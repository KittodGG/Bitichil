// App Constants

export const APP_NAME = 'Bitichil';
export const APP_VERSION = '1.0.0';

// API Configuration
export const INDODAX_BASE_URL = 'https://indodax.com/api';
export const PRICE_REFRESH_INTERVAL = 2000; // 2 seconds for realtime
export const CHART_REFRESH_INTERVAL = 300000; // 5 minutes

// Chart Timeframes
export const TIMEFRAMES = [
    { label: '1D', days: 1 },
    { label: '1W', days: 7 },
    { label: '1M', days: 30 },
    { label: '3M', days: 90 },
    { label: '1Y', days: 365 },
    { label: 'ALL', days: 'max' as const },
] as const;

// Currency Options
export const CURRENCIES = {
    IDR: { symbol: 'Rp', name: 'Indonesian Rupiah', code: 'IDR' },
    USD: { symbol: '$', name: 'US Dollar', code: 'USD' },
} as const;

// Bitcoin Constants
export const SATOSHI_PER_BTC = 100_000_000;
export const BTC_SYMBOL = '₿';

// Navigation Routes
export const ROUTES = {
    // Auth Stack
    LOGIN: 'Login',
    REGISTER: 'Register',
    FORGOT_PASSWORD: 'ForgotPassword',

    // Main Tab Navigator
    DASHBOARD: 'Dashboard',
    PORTFOLIO: 'Portfolio',
    TRANSACTIONS: 'Transactions',
    SETTINGS: 'Settings',

    // Other Screens
    ADD_TRANSACTION: 'AddTransaction',
    TRANSACTION_DETAIL: 'TransactionDetail',
    PRICE_ALERTS: 'PriceAlerts',
} as const;

// Animation Configurations
export const ANIMATION_CONFIG = {
    duration: 300,
    spring: {
        damping: 15,
        stiffness: 150,
        mass: 1,
    },
    timing: {
        duration: 300,
        easing: 'ease-out' as const,
    },
} as const;

// Haptic Feedback Types
export const HAPTIC_TYPES = {
    LIGHT: 'light',
    MEDIUM: 'medium',
    HEAVY: 'heavy',
    SUCCESS: 'success',
    WARNING: 'warning',
    ERROR: 'error',
} as const;

// Transaction Types
export const TRANSACTION_TYPES = {
    BUY: 'buy',
    SELL: 'sell',
} as const;

// Default values
export const DEFAULTS = {
    CURRENCY: 'IDR' as const,
    TIMEFRAME: 30,
    THEME: 'dark' as const,
};
