// Typography
export const typography = {
  fontFamily: {
    primary: "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    mono: "'IBM Plex Mono', monospace",
  },
  fontSize: {
    xs: '12px',
    sm: '14px',
    base: '16px',
    lg: '18px',
    xl: '20px',
    '2xl': '24px',
    '3xl': '30px',
    '4xl': '36px',
  },
  fontWeight: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

// Colors
export const colors = {
  // Brand colors
  primary: {
    main: '#E23151',
    hover: '#F04161',
    active: '#D12141',
    light: '#FFE6E9',
    dark: '#B81F3A',
  },
  
  // Neutral colors
  neutral: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#E5E5E5',
    300: '#D4D4D4',
    400: '#A3A3A3',
    500: '#737373',
    600: '#525252',
    700: '#404040',
    800: '#262626',
    900: '#171717',
  },
  
  // Semantic colors
  semantic: {
    success: {
      main: '#36B37E',
      light: '#D9F0E7',
      dark: '#007A46',
    },
    warning: {
      main: '#FFAB00',
      light: '#FFF0C9',
      dark: '#956400',
    },
    error: {
      main: '#FF5630',
      light: '#FFE6DF',
      dark: '#C82F0C',
    },
    info: {
      main: '#0065FF',
      light: '#E6F0FF',
      dark: '#0047B3',
    },
  },
  
  // Status colors
  status: {
    completed: {
      primary: '#0065FF',
      background: '#E6F0FF',
      text: '#0061F4',
    },
    'on-track': {
      primary: '#36B37E',
      background: '#D9F0E7',
      text: '#007A46',
    },
    'at-risk': {
      primary: '#FFAB00',
      background: '#FFF0C9',
      text: '#956400',
    },
    delayed: {
      primary: '#FF5630',
      background: '#FFE6DF',
      text: '#C82F0C',
    },
    na: {
      primary: '#878787',
      background: '#E4E4E4',
      text: '#5E5E5E',
    },
  },
  
  // Surface colors
  surface: {
    background: '#FFFFFF',
    paper: '#FFFFFF',
    border: '#E5E5E5',
    divider: '#E5E5E5',
  },
  
  // Text colors
  text: {
    primary: '#333333',
    secondary: '#666666',
    disabled: '#999999',
    inverse: '#FFFFFF',
  },
};

// Spacing
export const spacing = {
  none: '0',
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  '2xl': '48px',
  '3xl': '64px',
  '4xl': '96px',
  // Additional spacing for table
  table: {
    cellPadding: '24px',
    rowGap: '8px',
    headerPadding: '16px 24px',
  }
};

// Border Radius
export const borderRadius = {
  none: '0',
  sm: '4px',
  md: '8px',
  lg: '16px',
  xl: '24px',
  round: '50%',
  full: '9999px',
};

// Shadows
export const shadows = {
  none: 'none',
  sm: '0 2px 8px rgba(0, 0, 0, 0.15)',
  md: '0 4px 16px rgba(0, 0, 0, 0.15)',
  lg: '0 8px 24px rgba(0, 0, 0, 0.15)',
  xl: '0 12px 32px rgba(0, 0, 0, 0.15)',
  // Additional shadow for hover states
  hover: '0 2px 8px rgba(0, 0, 0, 0.08)',
};

// Z-index
export const zIndex = {
  base: 0,
  dropdown: 1000,
  sticky: 1100,
  fixed: 1200,
  modal: 1300,
  popover: 1400,
  tooltip: 1500,
};

// Transitions
export const transitions = {
  duration: {
    fastest: '100ms',
    fast: '200ms',
    normal: '300ms',
    slow: '400ms',
    slowest: '500ms',
  },
  timing: {
    ease: 'cubic-bezier(0.4, 0, 0.2, 1)',
    linear: 'linear',
    in: 'cubic-bezier(0.4, 0, 1, 1)',
    out: 'cubic-bezier(0, 0, 0.2, 1)',
    inOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
};

// Breakpoints
export const breakpoints = {
  xs: '0px',
  sm: '600px',
  md: '960px',
  lg: '1280px',
  xl: '1920px',
};

// CSS Variables
export const cssVariables = {
  // Typography
  '--font-family-primary': typography.fontFamily.primary,
  '--font-family-mono': typography.fontFamily.mono,
  
  // Colors
  '--color-primary': colors.primary.main,
  '--color-primary-hover': colors.primary.hover,
  '--color-primary-active': colors.primary.active,
  
  // Status colors
  '--status-completed-background': colors.status.completed.background,
  '--status-completed-text': colors.status.completed.text,
  '--status-on-track-background': colors.status['on-track'].background,
  '--status-on-track-text': colors.status['on-track'].text,
  '--status-at-risk-background': colors.status['at-risk'].background,
  '--status-at-risk-text': colors.status['at-risk'].text,
  '--status-delayed-background': colors.status.delayed.background,
  '--status-delayed-text': colors.status.delayed.text,
  '--status-na-background': colors.status.na.background,
  '--status-na-text': colors.status.na.text,
  
  // Surface colors
  '--surface-background': colors.surface.background,
  '--surface-paper': colors.surface.paper,
  '--surface-border': colors.surface.border,
  '--surface-divider': colors.surface.divider,
  
  // Text colors
  '--text-primary': colors.text.primary,
  '--text-secondary': colors.text.secondary,
  '--text-disabled': colors.text.disabled,
  '--text-inverse': colors.text.inverse,
  
  // Table specific variables
  '--table-cell-padding': spacing.table.cellPadding,
  '--table-row-gap': spacing.table.rowGap,
  '--table-header-padding': spacing.table.headerPadding,
  '--table-hover-shadow': shadows.hover,
  
  // Stage circle specific
  '--stage-circle-size': '40px',
  '--stage-circle-icon-size': '20px',
};

// Component-specific tokens
export const components = {
  button: {
    height: {
      sm: '32px',
      md: '40px',
      lg: '48px',
    },
    padding: {
      sm: `${spacing.xs} ${spacing.md}`,
      md: `${spacing.sm} ${spacing.lg}`,
      lg: `${spacing.md} ${spacing.xl}`,
    },
    fontSize: {
      sm: typography.fontSize.sm,
      md: typography.fontSize.base,
      lg: typography.fontSize.lg,
    },
  },
  input: {
    height: {
      sm: '32px',
      md: '40px',
      lg: '48px',
    },
    padding: {
      sm: `${spacing.xs} ${spacing.sm}`,
      md: `${spacing.sm} ${spacing.md}`,
      lg: `${spacing.md} ${spacing.lg}`,
    },
  },
  table: {
    headerHeight: '48px',
    rowHeight: '56px',
    cellPadding: spacing.md,
  },
};

// Date display format: d mmm yyyy (e.g. 15 Dec 2025)
export const DATE_DISPLAY_FORMAT = 'D MMM YYYY';

// Shared button styles
export const primaryButtonStyle = {
  borderRadius: 4,
  fontSize: 14,
  color: '#fff',
  fontWeight: 500,
}

export const secondaryButtonStyle = {
  height: 32,
  fontSize: 14,
  fontWeight: 500,
  padding: '4px 16px',
  borderRadius: 6,
  border: '1px solid #d9d9d9',
  background: '#fff',
  color: '#222',
}

// Create a named theme object
const theme = {
  typography,
  colors,
  spacing,
  borderRadius,
  shadows,
  zIndex,
  transitions,
  breakpoints,
  cssVariables,
  components,
};

// Export the theme object
export default theme; 