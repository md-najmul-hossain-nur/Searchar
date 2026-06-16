export const Colors = {
  // Orange & White primary theme
  primary:      '#FF6B00',
  primaryLight: '#FF8C35',
  primaryDark:  '#CC5500',
  accent:       '#FF3D00',
  accentLight:  '#FF6E40',

  success:      '#2e7d32',
  warning:      '#F57F17',
  error:        '#C62828',
  info:         '#01579b',

  // White-based backgrounds
  background:   '#FAFAFA',
  surface:      '#FFFFFF',
  card:         '#FFFFFF',
  border:       '#F0E6DC',
  divider:      '#FFF3E8',

  text:         '#1A1A1A',
  textSecondary:'#6B6B6B',
  textDisabled: '#BDBDBD',
  textInverse:  '#FFFFFF',
  placeholder:  '#9E9E9E',

  // Role colors — distinct per role
  roles: {
    user:        '#FF6B00',   // orange
    volunteer:   '#2e7d32',   // green
    policeman:   '#1565c0',   // blue
    contributor: '#6a1b9a',   // purple
  },

  // Status colors
  status: {
    active:    '#2e7d32',
    pending:   '#F57F17',
    resolved:  '#1565c0',
    dismissed: '#757575',
    new:       '#C62828',
  },
} as const;
