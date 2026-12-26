/** A phone lying down: the ring goes on one side and everything else on the other. */
export const LANDSCAPE = '@media (orientation: landscape) and (max-height: 599.95px)'

/** Side of the ring lying down: what the height allows, leaving room for the indicators. */
export const LANDSCAPE_RING_SIZE = 'min(42vw, calc(100dvh - 48px - var(--pager-bar, 0px)))'

/** Fills the screen, away from the notch and the system bars. */
export const SCREEN = {
  height: '100dvh',
  overflowY: 'auto',
  pt: 'calc(env(safe-area-inset-top) + 16px)',
  pb: 'calc(env(safe-area-inset-bottom) + 16px)',
  pl: 'calc(env(safe-area-inset-left) + 16px)',
  pr: 'calc(env(safe-area-inset-right) + 16px)',
  overflowWrap: 'anywhere',
  userSelect: 'none',
} as const
