import SketchFrame from './SketchFrame'
import { CHALK, CLUB_RED_FILL } from './chalkPalette'

const VARIANTS = {
  chalk: undefined,
  red: { stroke: CHALK, fill: CLUB_RED_FILL, fillStyle: 'solid' },
}

/** Hand-drawn button. variant: 'chalk' (outline) | 'red' (filled). size: 'md' | 'sm'. */
export default function SketchButton({ variant = 'chalk', size = 'md', className = '', children, ...rest }) {
  const classes = ['j-btn', size === 'sm' && 'j-btn--sm', variant === 'red' && 'j-btn--red', className]
    .filter(Boolean)
    .join(' ')
  return (
    <SketchFrame as="button" type="button" className={classes} options={VARIANTS[variant]} {...rest}>
      {children}
    </SketchFrame>
  )
}
