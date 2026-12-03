import React, { useCallback, useEffect, useState } from 'react'
import { Check, Plus, Save, Trash2 } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'
import PlanCourseLayout from '../../../components/PlanCourseLayout'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Input } from '../../../components/ui/input'
import {
  getCourseRequirements,
  updateCourseRequirements,
} from '../../../utils/api/courses/IntendedLearners'

interface CourseRef {
  id: string | number
  title?: string
}

const getStoredCourse = (stateCourse?: CourseRef): CourseRef | null => {
  if (stateCourse?.id) return stateCourse
  const saved = localStorage.getItem('lastCourse')
  if (!saved) return null
  try {
    return JSON.parse(saved)
  } catch {
    return null
  }
}

const IntendedLearners: React.FC = () => {
  const location = useLocation()
  const course = getStoredCourse((location.state as { course?: CourseRef } | null)?.course)

  const getInitialData = () => {
    if (!course?.id) return null
    try {
      const dbSaved = localStorage.getItem(`intendedLearners_${course.id}_saved_to_db`)
      if (dbSaved) return JSON.parse(dbSaved).data
      const draft = localStorage.getItem(`intendedLearnersForm_${course.id}`)
      if (draft) return JSON.parse(draft)
    } catch {
      // ignore
    }
    return null
  }

  const initial = getInitialData()
  const [objectives, setObjectives] = useState<string[]>(initial?.objectives || [''])
  const [requirements, setRequirements] = useState<string[]>(initial?.requirements || [''])
  const [loading, setLoading] = useState(false)
  const [isAutoSaving, setIsAutoSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchRequirements = useCallback(async () => {
    if (!course?.id) return
    try {
      setLoading(true)
      setError(null)
      const data = await getCourseRequirements(course.id)
      setObjectives(data.course_objectives?.length ? data.course_objectives : [''])
      setRequirements(data.requirements?.length ? data.requirements : [''])
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data')
    } finally {
      setLoading(false)
    }
  }, [course?.id])

  useEffect(() => {
    fetchRequirements()
  }, [fetchRequirements])

  useEffect(() => {
    if (!course?.id) return
    localStorage.setItem(
      `intendedLearnersForm_${course.id}`,
      JSON.stringify({ objectives, requirements }),
    )
    window.dispatchEvent(
      new CustomEvent('intendedLearnersDataSaved', {
        detail: { courseId: course.id, timestamp: Date.now() },
      }),
    )
  }, [objectives, requirements, course?.id])

  useEffect(() => {
    if (!course?.id || (objectives.length === 0 && requirements.length === 0)) return
    const timer = setTimeout(async () => {
      try {
        setIsAutoSaving(true)
        await updateCourseRequirements(course.id, requirements, objectives)
        localStorage.setItem(
          `intendedLearners_${course.id}_saved_to_db`,
          JSON.stringify({ timestamp: Date.now(), data: { objectives, requirements } }),
        )
      } catch {
        // silent auto-save failure
      } finally {
        setIsAutoSaving(false)
      }
    }, 2000)

    return () => clearTimeout(timer)
  }, [objectives, requirements, course?.id])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!course?.id) {
      toast.error('Kursus tidak ditemukan. Silakan pilih kursus terlebih dahulu.')
      return
    }
    try {
      setLoading(true)
      setError(null)
      await updateCourseRequirements(course.id, requirements, objectives)
      localStorage.setItem(
        `intendedLearners_${course.id}_saved_to_db`,
        JSON.stringify({ timestamp: Date.now(), data: { objectives, requirements } }),
      )
      toast.success('Target peserta & prasyarat tersimpan!')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan data'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const updateList = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    idx: number,
    value: string,
  ) => {
    setter((prev) => prev.map((item, i) => (i === idx ? value : item)))
  }

  const removeFromList = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    idx: number,
  ) => {
    setter((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev))
  }

  return (
    <PlanCourseLayout title="Intended Learners">
      <form onSubmit={handleSave} className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
              Intended Learners
            </h2>
            <p className="text-sm text-[#4A5A4A] mt-1">
              Jelaskan tujuan pembelajaran dan prasyarat yang perlu diketahui calon peserta.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {isAutoSaving && (
              <span className="text-xs text-[#587B18] font-medium inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                Menyimpan otomatis...
              </span>
            )}
            <Button type="submit" size="sm" disabled={loading} className="gap-1.5">
              <Save className="w-4 h-4" />
              <span>{loading ? 'Menyimpan...' : 'Simpan'}</span>
            </Button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
          <CardHeader className="border-b border-[#DDEADD] pb-4">
            <CardTitle className="text-base text-[#1A1F1A]">
              Apa yang akan dipelajari peserta?
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5 space-y-3">
            {objectives.map((obj, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <Input
                  type="text"
                  value={obj}
                  onChange={(e) => updateList(setObjectives, idx, e.target.value)}
                  placeholder="Contoh: Memahami dasar sensor IoT untuk irigasi presisi"
                  className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
                {objectives.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeFromList(setObjectives, idx)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setObjectives((p) => [...p, ''])}
              className="gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Tujuan</span>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
          <CardHeader className="border-b border-[#DDEADD] pb-4">
            <CardTitle className="text-base text-[#1A1F1A]">
              Prasyarat atau kebutuhan peserta
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5 space-y-3">
            {requirements.map((req, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <Input
                  type="text"
                  value={req}
                  onChange={(e) => updateList(setRequirements, idx, e.target.value)}
                  placeholder="Contoh: Tidak diperlukan pengalaman pemrograman sebelumnya"
                  className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
                {requirements.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeFromList(setRequirements, idx)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRequirements((p) => [...p, ''])}
              className="gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Prasyarat</span>
            </Button>
          </CardContent>
        </Card>
      </form>
    </PlanCourseLayout>
  )
}

export default IntendedLearners
