// Bitichil Color System
// Based on dark theme with green accent palette

export const colors = {
  // Backgrounds
  background: {
    primary: '#212529',    // Main background
    secondary: '#2B3035',  // Cards, elevated surfaces
    tertiary: '#343A40',   // Input fields, modals
  },

  // Accent Scale (green/teal from color palette)
  accent: {
    1: '#1A3D30',   // Background tint
    2: '#1F493A',   // Subtle highlights
    3: '#266B4F',   // Interactive hover
    4: '#2D7D5E',   // Active states
    5: '#358E6D',   // Borders, separators
    6: '#40A17D',   // Secondary accent
    7: '#4EB38A',   // Primary accent variant
    8: '#52B788',   // Main accent color ⭐
    9: '#6BC69B',   // Solid backgrounds
    10: '#8DD4B1', // Solid alt
    11: '#AEDFCA', // Text on dark
    12: '#E5F5ED', // High contrast text
  },

  // Semantic Colors
  success: '#52B788',
  error: '#E5484D',
  warning: '#FFB224',
  info: '#3B82F6',

  // Text - Enhanced contrast
  text: {
    primary: '#F8F9FA',
    secondary: '#CED4DA',  // Brighter for better contrast
    muted: '#868E96',      // Brighter for better readability
    inverse: '#212529',
    accent: '#52B788',     // For highlighted text
  },

  // Borders
  border: {
    default: '#343A40',
    subtle: '#2B3035',
    accent: '#52B788',
  },

  // Gradients
  gradients: {
    accent: ['#266B4F', '#52B788'],
    card: ['#2B3035', '#343A40'],
    success: ['#358E6D', '#52B788'],
  },
} as const;

export type Colors = typeof colors;
