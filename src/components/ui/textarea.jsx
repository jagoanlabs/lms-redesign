import * as React from 'react'
import { cn } from '../../lib/utils'

export const Textarea = React.forwardRef(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'flex min-h-[110px] w-full rounded-xl border border-[#DDEADD] bg-white px-4 py-3 text-sm sm:text-base text-[#1A1F1A] placeholder:text-[#4A5A4A]/65 transition-colors focus:outline-none focus:border-[#587B18] focus:ring-2 focus:ring-[#C9D829]/50 disabled:cursor-not-allowed disabled:opacity-50',
      className
    )}
    {...props}
  />
))
Textarea.displayName = 'Textarea'
