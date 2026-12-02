export interface Mentor {
  id?: number | string
  name?: string
  email?: string
  mail?: string
  contact_email?: string
  job_role?: string
  bio?: string
  profile?: string
  linkedin?: string
  instagram?: string
  youtube?: string
  total_enrollments?: number
  total_reviews?: number
  total_courses?: number
  skill?: string | string[]
  courses?: Course[]
  user?: {
    id?: number | string
    name?: string
    email?: string
  }
}

export interface SubChapter {
  id?: number | string
  title?: string
  name?: string
  duration?: string | number
  is_preview?: boolean | number | string
  preview?: boolean | number | string
  type?: string
}

export interface Chapter {
  id?: number | string
  title?: string
  name?: string
  sub_chapters?: SubChapter[]
  lessons?: SubChapter[]
}

export interface Review {
  id?: number | string
  rating?: number
  comment?: string
  review?: string
  user?: {
    id?: number | string
    name?: string
    profile?: string
    avatar?: string
  }
  user_name?: string
  created_at?: string
  likes?: number
  dislikes?: number
  liked_by_user?: boolean
  disliked_by_user?: boolean
}

export interface CourseCategory {
  id?: number | string
  name?: string
  slug?: string
  sub_categories?: CourseCategory[]
  subcategories?: CourseCategory[]
}

export interface Course {
  id: number | string
  title?: string
  subtitle?: string
  short_description?: string
  tagline?: string
  description?: string
  thumbnail?: string
  image?: string
  image_url?: string
  cover?: string
  banner?: string
  price?: number | string
  original_price?: number | string
  base_price?: number | string
  discount?: number | string
  discount_price?: number | string
  is_free?: boolean | number
  rating?: number | string
  average_rating?: number | string
  total_reviews?: number
  reviews?: Review[]
  total_enrollments?: number
  students_count?: number
  lessons_count?: number
  chapters?: Chapter[]
  sections?: Chapter[]
  category?: string | CourseCategory
  category_name?: string
  sub_category?: string | CourseCategory
  author?: string
  mentor?: Mentor
  mentor_id?: number | string
  created_by?: number | string | string
  user_id?: number | string
  language?: string
  updated_at?: string
  created_at?: string
  badge?: string
  label?: string
  requirements?: string | string[]
  what_you_will_learn?: string | string[]
  learning_objectives?: string | string[]
  topics?: string[]
  tags?: string[]
}

export interface CartItem {
  id: number | string
  course_id?: number | string
  title?: string
  thumbnail?: string
  mentor?: string
  author?: string
  price?: number | string
  badge?: string
  rating?: number
  total_enrollments?: number
}
