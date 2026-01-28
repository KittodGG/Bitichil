// Theme Context
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { theme, Theme } from '../theme';

type Currency = 'IDR' | 'USD';

interface ThemeContextType {
    theme: Theme;
    currency: Currency;
    setCurrency: (currency: Currency) => void;
    toggleCurrency: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [currency, setCurrency] = useState<Currency>('IDR');

    const toggleCurrency = () => {
        setCurrency((prev) => (prev === 'IDR' ? 'USD' : 'IDR'));
    };

    return (
        <ThemeContext.Provider
            value={{
                theme,
                currency,
                setCurrency,
                toggleCurrency,
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
};

export const useThemeContext = (): ThemeContextType => {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useThemeContext must be used within a ThemeProvider');
    }
    return context;
};

export default ThemeContext;
