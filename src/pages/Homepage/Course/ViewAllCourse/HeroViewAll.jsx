import React from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

const HeroViewAll = () => {
  const [searchParams] = useSearchParams()
  const categoryParam = searchParams.get('category')
  const subcategoryParam = searchParams.get('subcategory')

  return (
    <section className="w-full bg-[#587B18] text-white">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-14 min-h-[200px] sm:min-h-[220px] flex flex-col justify-center">
        {/* Breadcrumb (design.md §6.3) */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-white/75 mb-3"
        >
          <Link to="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-white/60 shrink-0" />
          {categoryParam ? (
            <Link
              to="/courses"
              className="hover:text-white transition-colors"
            >
              Kursus
            </Link>
          ) : (
            <span className="font-semibold text-white">Kursus</span>
          )}
          {categoryParam && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-white/60 shrink-0" />
              {subcategoryParam ? (
                <Link
                  to={`/courses?category=${encodeURIComponent(categoryParam)}`}
                  className="hover:text-white transition-colors"
                >
                  {categoryParam}
                </Link>
              ) : (
                <span className="font-semibold text-white">
                  {categoryParam}
                </span>
              )}
            </>
          )}
          {subcategoryParam && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-white/60 shrink-0" />
              <span className="font-semibold text-white">
                {subcategoryParam}
              </span>
            </>
          )}
        </nav>

        <h1 className="text-3xl sm:text-4xl lg:text-[52px] font-bold text-white leading-[1.1] tracking-[-0.02em]">
          {subcategoryParam || categoryParam || 'Katalog Kursus'}
        </h1>
      </div>
    </section>
  )
}

export default HeroViewAll