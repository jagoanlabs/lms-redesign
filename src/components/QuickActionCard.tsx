import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

interface QuickActionCardProps {
  title: string
  description: string
  icon?: React.ComponentType<{ className?: string }>
  actionText: string
  actionLink: string
  type?: 'warning' | 'info' | 'success'
}

const STYLES = {
  warning: {
    container: 'border-amber-200 bg-amber-50/70',
    iconBg: 'bg-amber-100 text-amber-700',
    title: 'text-amber-950',
    desc: 'text-amber-800',
    btn: 'bg-amber-600 hover:bg-amber-700 text-white',
  },
  info: {
    container: 'border-[#DDEADD] bg-[#F0F7E0]/70',
    iconBg: 'bg-white border border-[#DDEADD] text-[#587B18]',
    title: 'text-[#1A4602]',
    desc: 'text-[#4A5A4A]',
    btn: 'bg-[#587B18] hover:bg-[#1A4602] text-white',
  },
  success: {
    container: 'border-[#DDEADD] bg-[#F7FAF7]',
    iconBg: 'bg-[#F0F7E0] text-[#587B18]',
    title: 'text-[#1A4602]',
    desc: 'text-[#4A5A4A]',
    btn: 'bg-[#587B18] hover:bg-[#1A4602] text-white',
  },
}

const QuickActionCard: React.FC<QuickActionCardProps> = ({
  title,
  description,
  icon: Icon,
  actionText,
  actionLink,
  type = 'info',
}) => {
  const s = STYLES[type] || STYLES.info

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${s.container}`}
    >
      <div className="flex items-start gap-3">
        {Icon && (
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${s.iconBg}`}
          >
            <Icon className="w-4 h-4" />
          </div>
        )}
        <div>
          <h3 className={`text-sm font-semibold ${s.title}`}>{title}</h3>
          <p className={`text-xs mt-0.5 leading-relaxed ${s.desc}`}>{description}</p>
        </div>
      </div>

      <Link
        to={actionLink}
        className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors shrink-0 ${s.btn}`}
      >
        <span>{actionText}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  )
}

export default QuickActionCard
