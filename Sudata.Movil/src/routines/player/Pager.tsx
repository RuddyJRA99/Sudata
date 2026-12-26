import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import { useEffect, useId, useRef, useState, type ReactNode, type UIEvent } from 'react'

export interface Page {
  /** Says what the page shows, for screen readers. */
  label: string
  /** Small icon that stands for the page among the indicators. */
  icon: ReactNode
  content: ReactNode
}

interface Props {
  pages: Page[]
  /** When it changes, the first page is shown again. */
  resetKey: unknown
}

/**
 * Pages side by side, changed by swiping as in the workouts of a watch. The indicators
 * below are icons instead of dots; with one page there are none. It is as tall as the
 * space it is given, and at least as its pages: a page that scrolls must not add height.
 */
export function Pager({ pages, resetKey }: Props) {
  const id = useId()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)
  const hasIndicators = pages.length > 1

  useEffect(() => {
    scrollerRef.current?.scrollTo({ left: 0 })
  }, [resetKey])

  function handleScroll({ currentTarget }: UIEvent<HTMLDivElement>) {
    setCurrent(Math.round(currentTarget.scrollLeft / currentTarget.clientWidth))
  }

  function show(index: number) {
    const scroller = scrollerRef.current
    scroller?.scrollTo({ left: index * scroller.clientWidth, behavior: 'smooth' })
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <Box
        ref={scrollerRef}
        onScroll={handleScroll}
        sx={{
          flex: '1 0 auto',
          display: 'flex',
          overflowX: 'auto',
          overflowY: 'hidden',
          scrollSnapType: 'x mandatory',
          overscrollBehaviorX: 'contain',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {pages.map((page, index) => (
          <Box
            key={index}
            id={`${id}-${index}`}
            role={hasIndicators ? 'tabpanel' : undefined}
            aria-label={hasIndicators ? page.label : undefined}
            // What is out of sight cannot be reached with the keyboard or a screen reader.
            inert={index !== current && hasIndicators}
            sx={{
              flex: '0 0 100%',
              minWidth: 0,
              scrollSnapAlign: 'start',
              scrollSnapStop: 'always',
            }}
          >
            {page.content}
          </Box>
        ))}
      </Box>

      {hasIndicators && (
        <Box role="tablist" sx={{ display: 'flex', justifyContent: 'center' }}>
          {pages.map((page, index) => (
            // They look like the dots of a pager, with a touch area of 44px each.
            <ButtonBase
              key={index}
              role="tab"
              aria-label={page.label}
              aria-selected={index === current}
              aria-controls={`${id}-${index}`}
              onClick={() => show(index)}
              sx={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                color: index === current ? 'text.primary' : 'text.disabled',
                '& svg': { fontSize: index === current ? 18 : 15 },
                '&.Mui-focusVisible': { bgcolor: 'action.focus' },
              }}
            >
              {page.icon}
            </ButtonBase>
          ))}
        </Box>
      )}
    </Box>
  )
}
