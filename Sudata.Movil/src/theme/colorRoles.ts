import {
  argbFromHex,
  Hct,
  hexFromArgb,
  MaterialDynamicColors,
  SchemeTonalSpot,
} from '@material/material-color-utilities'

/** Brand color from which Material 3 derives every other color. */
const SEED_COLOR = '#0f4c81'

const ROLES = [
  'primary',
  'onPrimary',
  'primaryContainer',
  'onPrimaryContainer',
  'secondary',
  'onSecondary',
  'secondaryContainer',
  'onSecondaryContainer',
  'error',
  'onError',
  'errorContainer',
  'onErrorContainer',
  'surface',
  'surfaceContainerLow',
  'surfaceContainer',
  'surfaceContainerHigh',
  'surfaceContainerHighest',
  'onSurface',
  'onSurfaceVariant',
  'outline',
  'outlineVariant',
  'inverseSurface',
  'inverseOnSurface',
] as const

/** Material 3 color roles: https://m3.material.io/styles/color/roles */
export type ColorRoles = Record<(typeof ROLES)[number], string>

export function createColorRoles(isDark: boolean): ColorRoles {
  const scheme = new SchemeTonalSpot(Hct.fromInt(argbFromHex(SEED_COLOR)), isDark, 0)
  return Object.fromEntries(
    ROLES.map((role) => [role, hexFromArgb(MaterialDynamicColors[role].getArgb(scheme))]),
  ) as ColorRoles
}
