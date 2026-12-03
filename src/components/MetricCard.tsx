import React from 'react'
import { ArrowUpRight, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'

interface MetricCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: LucideIcon
  variant?: 'hero' | 'default'
  to?: string
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'default',
  to,
}) => {
  const isHero = variant === 'hero'

  const content = (
    <div
      className={`relative overflow-hidden rounded-2xl p-5 h-full transition-all duration-200 ${
        to ? 'hover:-translate-y-0.5 hover:shadow-md cursor-pointer' : ''
      } ${
        isHero
          ? 'bg-gradient-to-br from-[#1A4602] via-[#2D591C] to-[#587B18] text-white shadow-md'
          : 'border border-[#DDEADD] bg-white text-[#1A1F1A] shadow-xs hover:border-[#587B18]/50'
      }`}
    >
      {isHero && (
        <>
          <div className="pointer-events-none absolute -right-6 -top-6 w-28 h-28 rounded-full bg-white/10 blur-xl" />
          <div className="pointer-events-none absolute -bottom-8 right-8 w-24 h-24 rounded-full bg-[#C9D829]/15 blur-2xl" />
        </>
      )}

      <div className="relative z-10 flex flex-col justify-between h-full space-y-3">
        <div className="flex items-center justify-between">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              isHero
                ? 'bg-white/15 text-[#C9D829]'
                : 'bg-[#F0F7E0] border border-[#DDEADD] text-[#587B18]'
            }`}
          >
            <Icon className="w-4 h-4" />
          </div>
          {to && (
            <ArrowUpRight
              className={`w-4 h-4 ${
                isHero ? 'text-white/75' : 'text-[#4A5A4A]'
              }`}
            />
          )}
        </div>

        <div className="space-y-1">
          <div
            className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
              isHero ? 'text-white' : 'text-[#1A1F1A]'
            }`}
          >
            {value}
          </div>
          <div
            className={`text-xs font-semibold ${
              isHero ? 'text-[#F0F7E0]' : 'text-[#1A1F1A]'
            }`}
          >
            {title}
          </div>
          {subtitle && (
            <div
              className={`text-[11px] ${
                isHero ? 'text-white/75' : 'text-[#4A5A4A]'
              }`}
            >
              {subtitle}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return to ? (
    <Link to={to} className="block h-full">
      {content}
    </Link>
  ) : (
    content
  )
}

export default MetricCard
