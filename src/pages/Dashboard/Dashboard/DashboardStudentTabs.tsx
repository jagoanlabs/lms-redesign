import React, { useMemo, useState } from 'react'
import { BookOpen, Clock, FileText, Layers, Search } from 'lucide-react'
import { Badge } from '../../../components/ui/badge'
import { Input } from '../../../components/ui/input'

export interface CourseProgressItem {
  id?: string | number
  course_title?: string
  progress?: number
  time_spent?: string | number
}

export interface ChapterProgressItem {
  id?: string | number
  chapter_title?: string
  course_title?: string
  progress?: number
  time_spent?: string | number
}

export interface SubChapterProgressItem {
  id?: string | number
  sub_chapter_title?: string
  chapter_title?: string
  is_completed?: boolean
  progress?: number
  time_spent?: string | number
}

interface DashboardStudentTabsProps {
  courseProgress?: CourseProgressItem[]
  chapterProgress?: ChapterProgressItem[]
  subChapterProgress?: SubChapterProgressItem[]
}

type TabKey = 'kursus' | 'chapter' | 'subchapter'

const formatTimeSpent = (timeData?: string | number): string => {
  if (!timeData) return '0m'

  if (typeof timeData === 'string' && timeData.includes(':')) {
    const [h = 0, m = 0, s = 0] = timeData.split(':').map((n) => parseInt(n, 10) || 0)
    if (h > 0) return m > 0 ? `${h}j ${m}m` : `${h}j`
    if (m > 0) return s > 0 ? `${m}m ${s}d` : `${m}m`
    return `${s}d`
  }

  if (typeof timeData === 'number') {
    const h = Math.floor(timeData / 3600)
    const m = Math.floor((timeData % 3600) / 60)
    const s = timeData % 60
    if (h > 0) return m > 0 ? `${h}j ${m}m` : `${h}j`
    if (m > 0) return s > 0 ? `${m}m ${s}d` : `${m}m`
    return `${s}d`
  }

  return '0m'
}

const ProgressBarCell: React.FC<{ value?: number }> = ({ value = 0 }) => {
  const pct = Math.min(100, Math.max(0, Math.round(Number(value) || 0)))
  return (
    <div className="flex items-center gap-2.5 min-w-[130px]">
      <div className="flex-1 h-2 rounded-full bg-[#F7FAF7] border border-[#DDEADD] overflow-hidden">
        <div
          className="h-full rounded-full bg-[#587B18] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs font-semibold text-[#1A4602] w-9 text-right">{pct}%</span>
    </div>
  )
}

const DashboardStudentTabs: React.FC<DashboardStudentTabsProps> = ({
  courseProgress = [],
  chapterProgress = [],
  subChapterProgress = [],
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>('kursus')
  const [query, setQuery] = useState('')

  const tabs: { key: TabKey; label: string; count: number; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'kursus', label: 'Kursus Saya', count: courseProgress.length, icon: BookOpen },
    { key: 'chapter', label: 'Progress Chapter', count: chapterProgress.length, icon: Layers },
    { key: 'subchapter', label: 'Sub Chapter', count: subChapterProgress.length, icon: FileText },
  ]

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (activeTab === 'kursus') {
      return courseProgress
        .filter((item) => !q || (item.course_title || '').toLowerCase().includes(q))
        .map((item, idx) => ({
          id: item.id ?? idx,
          title: item.course_title || 'Kursus Tanpa Judul',
          subtitle: undefined as string | undefined,
          progress: item.progress ?? 0,
          timeSpent: item.time_spent,
        }))
    }
    if (activeTab === 'chapter') {
      return chapterProgress
        .filter(
          (item) =>
            !q ||
            (item.chapter_title || '').toLowerCase().includes(q) ||
            (item.course_title || '').toLowerCase().includes(q),
        )
        .map((item, idx) => ({
          id: item.id ?? idx,
          title: item.chapter_title || 'Chapter',
          subtitle: item.course_title,
          progress: item.progress ?? 0,
          timeSpent: item.time_spent,
        }))
    }
    return subChapterProgress
      .filter(
        (item) =>
          !q ||
          (item.sub_chapter_title || '').toLowerCase().includes(q) ||
          (item.chapter_title || '').toLowerCase().includes(q),
      )
      .map((item, idx) => ({
        id: item.id ?? idx,
        title: item.sub_chapter_title || 'Sub Chapter',
        subtitle: item.chapter_title,
        progress: item.is_completed ? 100 : (item.progress ?? 0),
        timeSpent: item.time_spent,
      }))
  }, [activeTab, query, courseProgress, chapterProgress, subChapterProgress])

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setActiveTab(tab.key)
                  setQuery('')
                }}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F0F7E0] text-[#1A4602]'
                    : 'text-[#4A5A4A] hover:bg-[#F7FAF7] hover:text-[#1A1F1A]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#587B18]' : ''}`} />
                <span>{tab.label}</span>
                <Badge variant={active ? 'eyebrow' : 'chip'} className="px-1.5 py-0 text-[10px]">
                  {tab.count}
                </Badge>
              </button>
            )
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#4A5A4A] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul..."
            className="pl-9 h-9 text-xs border-[#DDEADD] focus-visible:ring-[#587B18]"
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] py-12 text-center">
          <BookOpen className="w-8 h-8 text-[#587B18]/60 mx-auto mb-2" />
          <p className="text-sm font-medium text-[#1A1F1A]">Belum ada data</p>
          <p className="text-xs text-[#4A5A4A] mt-1">
            {query ? 'Tidak ditemukan hasil yang cocok dengan pencarian Anda.' : 'Progress belajar Anda akan muncul di sini.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#DDEADD] bg-white">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7FAF7] border-b border-[#DDEADD] text-[11px] font-semibold uppercase tracking-wider text-[#4A5A4A]">
                <th className="py-3 px-4 w-12">No</th>
                <th className="py-3 px-4 min-w-[220px]">Judul</th>
                <th className="py-3 px-4 w-48">Progress</th>
                <th className="py-3 px-4 w-36 text-right">Waktu Belajar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDEADD] text-sm">
              {rows.map((row, idx) => (
                <tr key={`${activeTab}-${row.id}-${idx}`} className="hover:bg-[#F7FAF7]/70 transition-colors">
                  <td className="py-3.5 px-4 text-[#4A5A4A]">{idx + 1}</td>
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-[#1A1F1A]">{row.title}</p>
                    {row.subtitle && (
                      <p className="text-xs text-[#4A5A4A] mt-0.5">{row.subtitle}</p>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <ProgressBarCell value={row.progress} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F7EA] border border-[#D6DFBD] px-2.5 py-0.5 text-xs font-medium text-[#1A4602]">
                      <Clock className="w-3 h-3 text-[#587B18]" />
                      {formatTimeSpent(row.timeSpent)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default DashboardStudentTabs
