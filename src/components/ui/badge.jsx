import * as React from 'react'
import { cn } from '../../lib/utils'

const badgeVariants = {
  chip: 'bg-[#F4F7EA] text-[#1A4602] border border-[#D6DFBD]',
  eyebrow: 'bg-transparent text-[#587B18] border-transparent px-0 tracking-[0.1em] uppercase',
  lime: 'bg-[#C9D829] text-[#1A4602] border border-transparent',
  primary: 'bg-[#587B18] text-white border border-transparent',
  success: 'bg-[#F0F7E0] text-[#1A4602] border border-[#DDEADD]',
  warning: 'bg-amber-50 text-amber-800 border border-amber-200',
  destructive: 'bg-red-50 text-red-700 border border-red-200',
  neutral: 'bg-[#F7FAF7] text-[#4A5A4A] border border-[#DDEADD]',
  outline: 'bg-white text-[#1A1F1A] border border-[#DDEADD]',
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
