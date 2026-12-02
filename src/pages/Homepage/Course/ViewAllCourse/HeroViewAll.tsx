import React from 'react'
import { useSearchParams } from 'react-router-dom'
import PageBanner, { type BreadcrumbItem } from '../../../../components/common/PageBanner'

const HeroViewAll: React.FC = () => {
  const [searchParams] = useSearchParams()
  const categoryParam = searchParams.get('category')
  const subcategoryParam = searchParams.get('subcategory')

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'Home', to: '/' },
    categoryParam ? { label: 'Kursus', to: '/courses' } : { label: 'Kursus' },
  ]

  if (categoryParam) {
    breadcrumbs.push(
      subcategoryParam
        ? {
            label: categoryParam,
            to: `/courses?category=${encodeURIComponent(categoryParam)}`,
          }
        : { label: categoryParam },
    )
  }

  if (subcategoryParam) {
    breadcrumbs.push({ label: subcategoryParam })
  }

  return (
    <PageBanner
      breadcrumbs={breadcrumbs}
      title={subcategoryParam || categoryParam || 'Katalog Kursus'}
    />
  )
}

export default HeroViewAll
