import React from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

export interface BreadcrumbItem {
  label: string
  to?: string
}

interface PageBannerProps {
  breadcrumbs?: BreadcrumbItem[]
  eyebrow?: string
  title: string
  subtitle?: string
  children?: React.ReactNode
}

/**
 * Full-bleed olive-green (#587B18) page banner flush with the global Navbar.
 */
const PageBanner: React.FC<PageBannerProps> = ({
  breadcrumbs,
  eyebrow,
  title,
  subtitle,
  children,
}) => {
  return (
    <section className="w-full bg-[#587B18] text-white">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-14">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-white/75 mb-4"
          >
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1
              return (
                <React.Fragment key={`${crumb.label}-${index}`}>
                  {index > 0 && (
                    <ChevronRight className="w-3.5 h-3.5 text-white/60 shrink-0" />
                  )}
                  {crumb.to && !isLast ? (
                    <Link to={crumb.to} className="hover:text-white transition-colors">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className={isLast ? 'text-white font-medium' : ''}>
                      {crumb.label}
                    </span>
                  )}
                </React.Fragment>
              )
            })}
          </nav>
        )}

        {eyebrow && (
          <div className="mb-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-[#1A4602]/60 text-[#C9D829] border border-white/15">
              {eyebrow}
            </span>
          </div>
        )}

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
          {title}
        </h1>

        {subtitle && (
          <p className="text-white/85 text-sm sm:text-base lg:text-lg font-medium mt-2">
            {subtitle}
          </p>
        )}

        {children}
      </div>
    </section>
  )
}

export default PageBanner
