import * as React from 'react'
import { cn } from '../../lib/utils'

const badgeVariants = {
  chip: 'bg-[#F4F7EA] text-[#1A4602] border border-[#D6DFBD]',
  eyebrow: 'bg-transparent text-[#587B18] border-transparent px-0 tracking-[0.1em] uppercase',
  lime: 'bg-[#C9D829] text-[#1A4602] border border-transparent',
  primary: 'bg-[#587B18] text-white border border-transparent',
}

export const Badge = React.forwardRef(
  ({ className, variant = 'chip', ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-[0.08em] uppercase',
        badgeVariants[variant] || badgeVariants.chip,
        className
      )}
      {...props}
    />
  )
)
Badge.displayName = 'Badge'
