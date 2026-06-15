export const Colors = {
  primary:      '#1a237e',
  primaryLight: '#3949ab',
  primaryDark:  '#0d1542',
  accent:       '#ff6f00',
  accentLight:  '#ffa726',
  success:      '#2e7d32',
  warning:      '#f57f17',
  error:        '#c62828',
  info:         '#01579b',

  background:   '#f5f5f5',
  surface:      '#ffffff',
  card:         '#ffffff',
  border:       '#e0e0e0',
  divider:      '#eeeeee',

  text:         '#212121',
  textSecondary:'#757575',
  textDisabled: '#bdbdbd',
  textInverse:  '#ffffff',
  placeholder:  '#9e9e9e',

  // Dark mode
  dark: {
    background:   '#121212',
    surface:      '#1e1e1e',
    card:         '#2a2a2a',
    border:       '#333333',
    text:         '#ffffff',
    textSecondary:'#aaaaaa',
  },

  // Role badge colors
  roles: {
    user:        '#1565c0',
    volunteer:   '#2e7d32',
    policeman:   '#1a237e',
    contributor: '#6a1b9a',
  },

  // Status colors
  status: {
    active:    '#2e7d32',
    pending:   '#f57f17',
    resolved:  '#1565c0',
    dismissed: '#757575',
    new:       '#c62828',
  },
} as const;
