// Bitichil Theme - Main Export

export { colors } from './colors';
export { typography } from './typography';
export { spacing, radius, shadows } from './spacing';

// Re-export types
export type { Colors } from './colors';
export type { Typography } from './typography';
export type { Spacing, Radius, Shadows } from './spacing';

// Theme object for context
import { colors } from './colors';
import { typography } from './typography';
import { spacing, radius, shadows } from './spacing';

export const theme = {
    colors,
    typography,
    spacing,
    radius,
    shadows,
} as const;

export type Theme = typeof theme;
