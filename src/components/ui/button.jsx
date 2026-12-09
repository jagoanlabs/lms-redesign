import * as React from 'react'
import { cn } from '../../lib/utils'

const buttonVariants = {
  primary:
    'bg-[#587B18] text-white hover:bg-[#4A6A12] shadow-sm border border-transparent',
  default:
    'bg-[#587B18] text-white hover:bg-[#4A6A12] shadow-sm border border-transparent',
  lime:
    'bg-[#C9D829] text-[#1A4602] hover:bg-[#B8C720] shadow-sm border border-transparent',
  outline:
    'bg-white text-[#587B18] border-[1.5px] border-[#587B18] hover:bg-[#F0F7E0]',
  ghost:
    'bg-transparent text-[#1A1F1A] hover:bg-[#F0F7E0] hover:text-[#587B18]',
  subtle:
    'bg-[#F4F7EA] text-[#1A4602] border border-[#D6DFBD] hover:bg-[#F0F7E0]',
  secondary:
    'bg-[#F4F7EA] text-[#1A4602] border border-[#D6DFBD] hover:bg-[#F0F7E0]',
  destructive:
    'bg-red-600 text-white hover:bg-red-700 shadow-sm border border-transparent',
}

const sizeVariants = {
  sm: 'h-9 px-4 text-xs sm:text-sm',
  default: 'h-11 px-6 text-sm sm:text-[15px]',
  lg: 'h-12 px-7 text-base',
  icon: 'h-10 w-10 p-0',
}

export const Button = React.forwardRef(
  (
    {
      className,
      variant = 'primary',
      size = 'default',
      type = 'button',
      ...props
    },
    ref
  ) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold leading-none transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#C9D829] focus-visible:outline-offset-2 disabled:bg-[#9FB57C] disabled:text-white disabled:cursor-not-allowed disabled:opacity-90 cursor-pointer',
        buttonVariants[variant] || buttonVariants.primary,
        sizeVariants[size] || sizeVariants.default,
        className
      )}
      {...props}
    />
  )
)
Button.displayName = 'Button'
