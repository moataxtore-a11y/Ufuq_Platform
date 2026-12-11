import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../../utils/api.js'
import { useToast } from '../../components/ui/toast.jsx'
import Spinner from '../../components/ui/Spinner.jsx'
import Button from '../../components/ui/Button.jsx'
import CoursePageHeader from '../../components/courses/CoursePageHeader.jsx'
import InlineMediaViewer from '../../components/preview/InlineMediaViewer.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { BookOpen, Check, ChevronDown, FileText, Image as ImageIcon, Inbox, LockKeyhole, Play, ClipboardCheck, ArrowRight, ArrowLeft } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext.jsx'

function isHttpUrl(u) {
  if (!u) return false
  try {
    const url = new URL(String(u))
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function LessonAttachmentsList({ isRtl, lesson, openSigned, openMedia, assessment, onOpenAssessment, disabled = false }) {
  const words = (ar, en) => isRtl ? ar : en
  const sections = (Array.isArray(lesson?.contentSections) ? lesson.contentSections : []).filter(section => section?.enabled !== false)
  const videos = sections.flatMap(section => section.videos || [])
  const pdfs = sections.flatMap(section => section.pdfs || [])
  const images = sections.flatMap(section => section.images || [])
  if (!Array.isArray(lesson?.contentSections) || !lesson.contentSections.length) {
    if (lesson?.videoUrl) videos.push({ url: lesson.videoUrl })
    if (lesson?.pdfUrl) pdfs.push({ url: lesson.pdfUrl })
    for (const url of lesson?.imageUrls || []) images.push({ url })
  }
  const items = [
    ...videos.map((item, index) => ({ ...item, key: `video-${index}`, Icon: Play, fallback: words('فيديو المحاضرة', 'Lecture video'), kind: words('فيديو', 'Video'), label: words('مشاهدة الفيديو', 'Watch video'), available: Boolean(item.url), open: () => openMedia?.({kind:'video',url:item.url,title:item.name || words('فيديو المحاضرة', 'Lecture video')}) })),
    ...pdfs.map((item, index) => ({ ...item, key: `pdf-${index}`, Icon: FileText, fallback: words('ملف المحاضرة', 'Lecture file'), kind: 'PDF', label: words('فتح الملف', 'Open file'), available: isHttpUrl(item.url), open: () => openSigned?.(item.url, item.name || 'PDF') })),
    ...images.map((item, index) => ({ ...item, key: `image-${index}`, Icon: ImageIcon, fallback: words('صورة توضيحية', 'Lecture image'), kind: words('صورة', 'Image'), label: words('عرض الصورة', 'View image'), available: isHttpUrl(item.url), open: () => openMedia?.({kind:'image',url:item.url,title:item.name || words('صورة', 'Image')}) }))
  ]
  if (assessment?._id) items.push({ key:'assessment', Icon:ClipboardCheck, name:assessment.title, fallback:words('اختبار المحاضرة', 'Lesson assessment'), kind:assessment.type === 'homework' ? words('واجب', 'Homework') : words('اختبار', 'Quiz'), label:assessment.type === 'homework' ? words('فتح الواجب', 'Open homework') : words('ابدأ الاختبار', 'Start quiz'), available:true, open:()=>onOpenAssessment?.(assessment) })
  return <div className="learning-attachments">
    {items.map(({key,Icon,name,description,fallback,kind,label,available,open}) => <div key={key} className="learning-attachment">
      <Icon size={20} aria-hidden="true" />
      <div className="learning-attachment-info"><strong>{name || fallback}</strong><small>{kind}</small>
        {description && <details><summary>{words('عرض الوصف', 'Show description')}</summary><p>{description}</p></details>}
      </div>
      <Button type="button" variant="outline" disabled={disabled || !available} onClick={open}>{disabled ? words('مقفول', 'Locked') : label}</Button>
    </div>)}
    {!items.length && <p className="learning-empty-inline"><Inbox size={18} aria-hidden="true" />{words('سيتم إضافة محتوى هذه المحاضرة قريبًا.', 'Content will be added to this lecture soon.')}</p>}
  </div>
}

export default function StudentCourseDetailPage() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const { notify } = useToast()
  const { auth } = useAuth()

  const { isRtl } = useLanguage()
  const words = (ar, en) => isRtl ? ar : en

  const [course, setCourse] = useState(null)
  const [units, setUnits] = useState([])
  const [lessonsByUnitId, setLessonsByUnitId] = useState({})
  const [activeLessonId, setActiveLessonId] = useState('')
  const [expandedUnitIds, setExpandedUnitIds] = useState(() => new Set())
  const [expandedLessonIds, setExpandedLessonIds] = useState(() => new Set())

  const attachmentsUnit = useMemo(() => {
    return (Array.isArray(units) ? units : []).find((u) => {
      const t = String(u?.title || '').trim()
      return t === 'جزء المرفقات' || t === 'Attachments' || t === 'المرفقات' || t === 'مرفقات'
    })
  }, [units])

  const visibleUnits = useMemo(() => {
    return (Array.isArray(units) ? units : []).filter((u) => {
      const t = String(u?.title || '').trim()
      return !(t === 'جزء المرفقات' || t === 'Attachments' || t === 'المرفقات' || t === 'مرفقات')
    })
  }, [units])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [unitStatus, setUnitStatus] = useState({})
  const [lockedCourseInfo, setLockedCourseInfo] = useState(null)
  const [courseAssessments, setCourseAssessments] = useState([])

  const [selectedMedia, setSelectedMedia] = useState(null)

  const [autoEnrolling, setAutoEnrolling] = useState(false)
  const [autoEnrolled, setAutoEnrolled] = useState(false)

  const isCourseFree = useMemo(() => {
    return Boolean(course?.isFree) || Number(course?.price || 0) <= 0
  }, [course])

  async function ensureFreeCourseAddedToMine() {
    if (!auth?.token) return
    if (auth?.role === 'admin') return // Admins can see everything
    if (auth?.role !== 'student') return
    if (!courseId) return
    if (!isCourseFree) return
    if (autoEnrolled || autoEnrolling) return
    try {
      setAutoEnrolling(true)
      await api.post(`/courses/${courseId}/self-enroll`)
      setAutoEnrolled(true)
    } catch {
      // ignore
    } finally {
      setAutoEnrolling(false)
    }
  }

  async function openSigned(fileUrl, title) {
    const u = String(fileUrl || '')
    if (!u) return
    try {
      await ensureFreeCourseAddedToMine()
      const res = await api.get('/uploads/signed', { params: { url: u, courseId } })
      const signedUrl = res?.data?.url
      if (!signedUrl) throw new Error('No signed url returned')
      setSelectedMedia({ kind: 'pdf', url: signedUrl, title: title || 'PDF' })
    } catch (e) {
      notify({ title: words('تعذّر فتح الملف', 'Could not open file'), description: e?.response?.data?.message || e?.message || 'Error', variant: 'destructive' })
    }
  }

  function openMedia({ kind, url, title }) {
    const u = String(url || '')
    if (!u) return
    ensureFreeCourseAddedToMine().catch(() => { })
    setSelectedMedia({ kind: String(kind || ''), url: u, title: title || '' })
  }

  async function refresh() {
    try {
      setLoading(true)
      setLoadError('')
      setCourse(null)
      setLockedCourseInfo(null)
      setUnits([])
      setLessonsByUnitId({})
      setUnitStatus({})
      setSelectedMedia(null)
      setExpandedUnitIds(new Set())
      setExpandedLessonIds(new Set())
      setActiveLessonId('')
      setAutoEnrolled(false)
      const [courseRes, unitsRes] = await Promise.all([
        api.get(`/courses/${courseId}`),
        api.get(`/courses/${courseId}/units`),
        api.get(`/courses/${courseId}/stats`).then((r) => {
          setStats(r.data)
          return r
        }).catch(() => {
          setStats(null)
          return null
        })
      ])
      setCourse(courseRes.data)
      setUnits(unitsRes.data)
      setLockedCourseInfo(null)

      try {
        const aRes = await api.get(`/assessments/course/${courseId}`)
        setCourseAssessments(Array.isArray(aRes.data) ? aRes.data : [])
      } catch {
        setCourseAssessments([])
      }
    } catch (e) {
      const msg = e?.response?.data?.message || words('تعذّر تحميل الكورس.', 'Could not load course.')
      setLoadError(msg)
      if (String(msg).toLowerCase().includes('locked') || String(msg).toLowerCase().includes('forbidden')) {
        if (auth?.role === 'admin') {
          // Admin shouldn't be locked out, but if they are, they should still see full content
          setLockedCourseInfo(null)
        }
        try {
          const out = await api.get(`/courses/${courseId}/outline`)
          const outlineCourse = out?.data || null
          setLockedCourseInfo(outlineCourse)

          const outlineIsFree = Boolean(outlineCourse?.isFree) || Number(outlineCourse?.price || 0) <= 0
          if (outlineIsFree) {
            setLockedCourseInfo(null)
            const [courseRes2, unitsRes2] = await Promise.all([
              api.get(`/courses/${courseId}`),
              api.get(`/courses/${courseId}/units`)
            ])
            setCourse(courseRes2.data)
            setUnits(unitsRes2.data)
          }
        } catch {
          setLockedCourseInfo(null)
        }
      } else {
        setLockedCourseInfo(null)
      }
      notify({ title: 'Failed to load course', description: msg, variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  async function loadLessons(unitId) {
    if (!unitId) return []
    setUnitStatus(current => ({...current,[unitId]:'loading'}))
    try {
      const res = await api.get(`/courses/units/${unitId}/lessons`)
      const list = Array.isArray(res.data) ? res.data : []
      setLessonsByUnitId(current => ({...current,[String(unitId)]:list}))
      setUnitStatus(current => ({...current,[unitId]:'success'}))
      return list
    } catch (e) {
      setUnitStatus(current => ({...current,[unitId]:'error'}))
      notify({title:words('تعذّر تحميل المحاضرات', 'Could not load lectures'),description:e?.response?.data?.message || words('حاول مرة أخرى.', 'Please try again.'),variant:'destructive'})
      return []
    }
  }

  function toggleUnitExpanded(unitId) {
    const id = String(unitId || '')
    if (!id) return
    setExpandedUnitIds((cur) => {
      const next = new Set(cur)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleLessonExpanded(lessonId) {
    const id = String(lessonId || '')
    if (!id) return
    setExpandedLessonIds((cur) => {
      const next = new Set(cur)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function ensureUnitLessonsLoaded(unitId) {
    const id = String(unitId || '')
    if (!id) return
    if (Object.prototype.hasOwnProperty.call(lessonsByUnitId || {}, id) || unitStatus[id] === 'loading') return
    loadLessons(id).catch(() => { })
  }

  function openIfUnlockedOrLocked(lesson, fn) {
    return (e) => {
      if (e && typeof e.stopPropagation === 'function') e.stopPropagation()
      if (lesson?.locked) {
        notify({ title: words('المحاضرة مقفولة', 'Lecture locked'), description: words('أكمل الاختبار لفتح المحاضرات التالية.', 'Complete the assessment to unlock the next lectures.'), variant: 'destructive' })
        return
      }
      fn(e)
    }
  }

  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId])

  useEffect(() => {
    try {
      if (Array.isArray(units) && units.length === 1) {
        const t = String(units?.[0]?.title || '').trim()
        if (t === 'جزء المرفقات' || t === 'Attachments') {
          ensureUnitLessonsLoaded(units?.[0]?._id)
        }
      }
    } catch {
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [units])

  const locked = Boolean(lockedCourseInfo && !lockedCourseInfo.isFree && Number(lockedCourseInfo.price) > 0)
  const data = course || lockedCourseInfo

  async function startLearning() {
    const first = visibleUnits[0] || attachmentsUnit
    if (!first) return
    const id = String(first._id)
    setExpandedUnitIds(current => new Set([...current,id]))
    const lessons = lessonsByUnitId[id] || await loadLessons(id)
    const lesson = lessons.find(item => !item.locked)
    if (lesson) {
      setActiveLessonId(lesson._id)
      setExpandedLessonIds(current => new Set([...current,String(lesson._id)]))
    }
    requestAnimationFrame(() => document.getElementById('learning-curriculum')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',block:'start'}))
  }

  function openAssessment(id) {
    if (!id) return
    ensureFreeCourseAddedToMine().finally(() => navigate(`/student/assessments/${id}/attempt`))
  }

  function renderLesson(lesson) {
    const id = String(lesson._id || lesson.id)
    const isLocked = Boolean(lesson.locked)
    const isExam = lesson.kind === 'exam'
    const isExpanded = expandedLessonIds.has(id)
    const linkedAssessment = lesson.assessmentId ? courseAssessments.find(item => String(item._id) === String(lesson.assessmentId)) || {_id:lesson.assessmentId,title:words('اختبار المحاضرة', 'Lesson assessment'),type:'quiz'} : null
    const Icon = isLocked ? LockKeyhole : isExam ? ClipboardCheck : Play
    const assessmentTarget = isLocked ? lesson.lockedByAssessmentId : isExam ? lesson.assessmentId : null
    return <article key={id} className={'learning-lesson' + (activeLessonId === id ? ' is-active' : '') + (isLocked ? ' is-locked' : '')}>
      <div className="learning-lesson-heading">
        <button type="button" className="learning-lesson-trigger" disabled={isLocked} aria-expanded={!isExam ? isExpanded : undefined} onClick={() => {
          setActiveLessonId(id)
          if (isExam) { openAssessment(lesson.assessmentId); return }
          toggleLessonExpanded(id)
        }}>
          <Icon size={19} aria-hidden="true" /><span><strong>{lesson.title || words('محاضرة', 'Lecture')}</strong><small>{isLocked ? words('أكمل الاختبار السابق لفتح هذه المحاضرة', 'Complete the previous assessment to unlock this lecture') : isExam ? words('اختبار', 'Assessment') : words('المحاضرة والمرفقات', 'Lecture and attachments')}</small></span>
          {!isExam && <ChevronDown size={17} aria-hidden="true" />}
        </button>
        {assessmentTarget && <Button type="button" variant="outline" onClick={()=>openAssessment(assessmentTarget)}>{words('ابدأ الاختبار', 'Start assessment')}</Button>}
      </div>
      {isExpanded && !isExam && !isLocked && <LessonAttachmentsList isRtl={isRtl} lesson={lesson}
        openSigned={(url,title)=>openIfUnlockedOrLocked(lesson,()=>{setActiveLessonId(id);openSigned(url,title)})()}
        openMedia={media=>openIfUnlockedOrLocked(lesson,()=>{setActiveLessonId(id);openMedia(media)})()}
        assessment={linkedAssessment} onOpenAssessment={assessment=>openAssessment(assessment._id)} />}
    </article>
  }

  function renderUnit(unit) {
    const id = String(unit._id)
    const open = expandedUnitIds.has(id)
    const lessons = lessonsByUnitId[id] || []
    return <section key={id} className="learning-unit">
      <button type="button" className="learning-unit-trigger" aria-expanded={open} onClick={()=>{toggleUnitExpanded(id);ensureUnitLessonsLoaded(id)}}>
        <BookOpen size={21} aria-hidden="true" /><span><strong>{unit.title}</strong>{unit.description && <small>{unit.description}</small>}</span>
        {unitStatus[id] === 'success' && <small>{lessons.length} {words('محاضرات', 'lectures')}</small>}<ChevronDown size={18} aria-hidden="true" />
      </button>
      {open && <div className="learning-unit-content">
        {unitStatus[id] === 'loading' ? <p className="learning-empty-inline" role="status"><Spinner />{words('جارٍ تحميل المحاضرات…', 'Loading lectures…')}</p>
          : unitStatus[id] === 'error' ? <div className="learning-empty-inline"><span>{words('تعذّر تحميل المحاضرات.', 'Could not load lectures.')}</span><Button variant="outline" onClick={()=>loadLessons(id)}>{words('حاول مجددًا', 'Try again')}</Button></div>
          : lessons.length ? lessons.map(renderLesson) : <p className="learning-empty-inline"><Inbox size={19} aria-hidden="true" />{words('سيتم إضافة محاضرات لهذه الوحدة قريبًا.', 'Lectures will be added to this unit soon.')}</p>}
      </div>}
    </section>
  }

  if (loading) {
    return (
      <div role="status" className="learning-empty-inline">
        <Spinner />{words('جارٍ تحميل الكورس…', 'Loading course…')}
      </div>
    )
  }

  if (!data) return <div className="learning-state" role="alert"><Inbox size={30} /><h1>{words('تعذّر فتح الكورس', 'Could not open course')}</h1><p>{loadError}</p><Button onClick={refresh}>{words('حاول مجددًا', 'Try again')}</Button></div>

  const BackArrow = isRtl ? ArrowRight : ArrowLeft
  return <div className="learning-workspace" dir={isRtl ? 'rtl' : 'ltr'}>
    <nav className="learning-breadcrumb" aria-label={words('التنقل', 'Navigation')}><Button variant="ghost" onClick={()=>navigate('/student/courses')}><BackArrow size={16} />{words('كورساتي', 'My courses')}</Button><span>{data.title}</span></nav>
    {locked ? <CoursePageHeader dir={isRtl ? 'rtl' : 'ltr'} title={data.title} description={data.description} thumbnailUrl={data.thumbnailUrl} price={data.price} discountPercent={data.discountPercent} status="locked"
      primaryAction={{label:words('شراء الكورس', 'Buy course'),onClick:()=>navigate(`/student/checkout/${courseId}`)}} secondaryAction={{label:words('معاينة الكورس', 'Preview course'),onClick:()=>navigate(`/courses/${courseId}/preview`)}} />
      : !selectedMedia?.url && <header className="learning-course-header">
        <div className="learning-course-overview">
          <p className="learning-access"><Check size={16} aria-hidden="true" />{isCourseFree ? words('الكورس متاح لك مجانًا', 'This course is free to access') : words('أنت مشترك في هذا الكورس', 'You are enrolled in this course')}</p>
          <h1>{data.title || words('الكورس', 'Course')}</h1>
          {data.teacher?.name && <p className="learning-teacher">{words('مع المدرّس', 'With')} <strong>{data.teacher.name}</strong></p>}
          {data.description && <p className="learning-course-description">{data.description}</p>}
          <div className="learning-course-bottom"><dl><div><dd>{units.length}</dd><dt>{words('وحدات', 'Units')}</dt></div>
            {Number.isFinite(stats?.lessonsCount) && <div><dd>{stats.lessonsCount}</dd><dt>{words('محاضرات', 'Lectures')}</dt></div>}
            {Number.isFinite(stats?.videoLessonsCount) && <div><dd>{stats.videoLessonsCount}</dd><dt>{words('محاضرات فيديو', 'Video lectures')}</dt></div>}
          </dl><Button disabled={!units.length || Object.values(unitStatus).includes('loading')} onClick={startLearning}><Play size={17} aria-hidden="true" />{words('ابدأ التعلّم', 'Start learning')}</Button></div>
          <details className="learning-course-info"><summary>{words('تفاصيل الكورس', 'Course details')}</summary>
            <p>{words('السعر', 'Price')}: {Number(data.price || 0).toFixed(2)} {words('جنيهًا', 'EGP')}{Number(data.discountPercent) > 0 && <span> · {words('خصم', 'Discount')} {data.discountPercent}% · {words('بعد الخصم', 'After discount')}: {(Number(data.price || 0) * (1 - Math.min(100, Math.max(0, Number(data.discountPercent))) / 100)).toFixed(2)} {words('جنيهًا', 'EGP')}</span>}</p>
            {data.createdAt && <p>{words('تاريخ الإنشاء', 'Created')}: {new Date(data.createdAt).toLocaleDateString(isRtl ? 'ar-EG' : 'en-US')}</p>}
            {data.updatedAt && <p>{words('آخر تحديث', 'Updated')}: {new Date(data.updatedAt).toLocaleDateString(isRtl ? 'ar-EG' : 'en-US')}</p>}
          </details>
        </div>
        {data.thumbnailUrl && <img className="learning-course-cover" src={data.thumbnailUrl} alt={data.title || ''} />}
      </header>}
    {selectedMedia?.url && <section className="learning-media"><InlineMediaViewer media={selectedMedia} isRtl={isRtl} courseId={courseId} lessonId={activeLessonId} onClose={()=>setSelectedMedia(null)} /></section>}
    <section id="learning-curriculum" className="learning-curriculum" aria-labelledby="learning-content-title">
      <div className="learning-section-heading"><div><h2 id="learning-content-title">{words('المحاضرات والمرفقات', 'Lectures and resources')}</h2><p>{locked ? words('اشترك في الكورس لفتح المحاضرات والمرفقات.', 'Enroll to unlock the lectures and resources.') : words('كل ما تحتاجه للمذاكرة، مرتّب حسب وحدات الكورس.', 'Your learning materials, organized by course unit.')}</p></div><BookOpen size={24} aria-hidden="true" /></div>
      {locked ? <div className="learning-unit-list">{(data.units || []).length ? data.units.map(unit=><details key={unit.id || unit._id} className="learning-locked-unit"><summary>{unit.title}<LockKeyhole size={16} aria-hidden="true" /></summary>{(unit.lessons || []).map(lesson=><div key={lesson.id || lesson._id} className="learning-locked-row"><span>{lesson.title}</span><span>{words('بعد الاشتراك', 'After enrollment')}</span></div>)}</details>) : <p className="learning-empty-inline">{words('سيتم إضافة محتوى الكورس قريبًا.', 'Course content will be added soon.')}</p>}</div>
        : units.length ? <div className="learning-unit-list">{visibleUnits.map(renderUnit)}{attachmentsUnit && renderUnit(attachmentsUnit)}</div>
        : <div className="learning-state"><Inbox size={30} aria-hidden="true" /><h3>{words('محتوى جديد في الطريق', 'New content is on the way')}</h3><p>{words('ستظهر المحاضرات والمرفقات هنا فور إضافتها.', 'Lectures and resources will appear here when added.')}</p></div>}
    </section>
  </div>
}
