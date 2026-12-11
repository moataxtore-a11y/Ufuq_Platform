import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../utils/api.js'
import { useToast } from '../../components/ui/toast.jsx'
import Button from '../../components/ui/Button.jsx'
import { BookOpen } from 'lucide-react'
import CourseCard from '../../components/courses/CourseCard.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'
import { CardGridSkeleton, Skeleton } from '../../components/ui/Skeleton.jsx'

export default function StudentCoursesPage() {
  const { notify } = useToast()
  const navigate = useNavigate()
  const { isRtl, t } = useLanguage()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        setLoading(true)
        setError('')
        const res = await api.get('/courses/mine')
        if (mounted) setCourses(Array.isArray(res.data) ? res.data : [])
      } catch (e) {
        if (mounted) setError(e?.response?.data?.message || t('studentCourses.failedToLoad'))
        notify({ title: t('studentCourses.failedToLoad'), description: e?.response?.data?.message || t('common.error'), variant: 'destructive' })
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [notify, t, reload])

  if (loading) return <div dir={isRtl ? 'rtl' : 'ltr'} className="gap-4 grid"><Skeleton className="h-7 w-40 rounded-lg" /><CardGridSkeleton count={6} /></div>

  return <div dir={isRtl ? 'rtl' : 'ltr'} className="gap-4 grid">
        <header className="student-library-heading"><div><h1>{t('studentCourses.title')}</h1><p>{t('studentCourses.subtitle')}</p></div><span>{courses.length} {isRtl ? 'كورسات في حسابك' : 'courses in your account'}</span></header>
      {error && <div className="learning-state" role="alert"><p>{error}</p><Button onClick={()=>setReload(value=>value+1)}>{isRtl ? 'حاول مجددًا' : 'Try again'}</Button></div>}
      {!error && !courses.length && <div className="learning-state"><BookOpen size={32} aria-hidden="true" /><h2>{isRtl ? 'ابدأ رحلتك مع أول كورس' : 'Start with your first course'}</h2><p>{isRtl ? 'الكورسات التي تشترك فيها ستظهر هنا، جاهزة للمذاكرة.' : 'Your enrolled courses will appear here, ready to study.'}</p><Button onClick={()=>navigate('/search')}>{isRtl ? 'استكشف الكورسات' : 'Explore courses'}</Button></div>}
      <div className="app-grid-cards">
        {courses.map((c) => (
          <div key={c._id} className="min-w-0">
            <CourseCard
              course={c}
              isRtl={isRtl}
              badge={isRtl ? 'مشترك' : 'Enrolled'}
              footerText={isRtl ? 'الكورس متاح في حسابك' : 'Available in your account'}
              ctaLabel={t('studentCourses.enterCourse')}
              onOpen={() => navigate(`/student/courses/${c._id}`)}
            />
          </div>
        ))}
      </div>
    </div>
}
