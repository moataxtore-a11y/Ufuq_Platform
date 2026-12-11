import { useEffect, useMemo, useState } from 'react'
import { api } from '../../utils/api.js'
import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import Spinner from '../../components/ui/Spinner.jsx'
import Textarea from '../../components/ui/Textarea.jsx'
import { ImagePlus, Check, Upload } from 'lucide-react'
import { Skeleton } from '../../components/ui/Skeleton.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { useToast } from '../../components/ui/toast.jsx'
import { useNavigate } from 'react-router-dom'
import { uploadFile } from '../../utils/upload.js'
import CourseCard from '../../components/courses/CourseCard.jsx'
import Select from '../../components/ui/Select.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'

export default function TeacherCoursesPage() {
  const { notify } = useToast()
  const navigate = useNavigate()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)

  const { isRtl, t } = useLanguage()

  async function load() {
    try {
      setLoading(true)
      const res = await api.get('/courses/mine')
      setCourses(res.data)
    } catch (e) {
      notify({ title: t('coursesManage.failedToLoadCourses'), description: e?.response?.data?.message || t('coursesManage.error'), variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="gap-4 grid">
      <div className={
        'flex items-start justify-between gap-3 ' + (isRtl ? 'flex-row-reverse text-right' : 'flex-row text-left')
      }
      >
        <Button type="button" onClick={() => setOpen(true)}>
          {t('coursesManage.createCourse')}
        </Button>
        <div className="min-w-0">
          <div className="font-semibold text-slate-900 dark:text-white text-lg tracking-tight">{t('coursesManage.title')}</div>
          <div className="text-slate-700 dark:text-slate-200 text-sm">{t('coursesManage.subtitle')}</div>
        </div>
      </div>

      {loading ? (
        <div className="app-grid-cards">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white dark:bg-[#30221B] border border-slate-200/80 dark:border-white/10 rounded-3xl p-5 space-y-4 transition-colors">
              <Skeleton className="h-36 w-full rounded-2xl" />
              <Skeleton className="h-5 w-3/4 rounded-lg" />
              <Skeleton className="h-4 w-1/2 rounded-md" />
              <div className="flex items-center justify-between pt-2">
                <Skeleton className="w-20 h-4 rounded-md" />
                <Skeleton className="w-24 h-9 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="gap-6 grid">
          <div className="app-grid-cards">
            {courses.map((c) => (
              <div key={c._id} className="min-w-0">
                <CourseCard
                  course={c}
                  isRtl={isRtl}
                  badge={isRtl ? 'كورس' : 'Course'}
                  ctaLabel={isRtl ? 'الدخول للكورس' : t('coursesManage.openCourse')}
                  footerText={isRtl ? 'إدارة محتوى الكورس' : t('coursesManage.openWorkspace')}
                  onOpen={() => navigate(`/teacher/courses/${c._id}`)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <CreateCourseModal
        open={open}
        onOpenChange={setOpen}
        onCreated={() => {
          setOpen(false)
          load()
        }}
      />
    </div>
  )
}

function CreateCourseModal({ open, onOpenChange, onCreated }) {
  const { notify } = useToast()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [pinned, setPinned] = useState(false)
  const [price, setPrice] = useState('')
  const [isPaid, setIsPaid] = useState(false)
  const [discountPercent, setDiscountPercent] = useState('')
  const [section, setSection] = useState('')
  const [gradeYear, setGradeYear] = useState('')
  const [courseType, setCourseType] = useState('monthly')
  const [thumbnailFile, setThumbnailFile] = useState(null)
  const [thumbnailName, setThumbnailName] = useState('')
  const [thumbnailPreview, setThumbnailPreview] = useState('')
  const [loading, setLoading] = useState(false)

  const { isRtl, t } = useLanguage()

  const sectionOptions = [
    { value: '', label: isRtl ? 'كل الشعب' : 'All sections' },
    { value: 'science', label: isRtl ? 'علمي علوم' : 'Science (Biology)' },
    { value: 'math', label: isRtl ? 'علمي رياضة' : 'Science (Math)' },
    { value: 'literature', label: isRtl ? 'أدبي' : 'Literature' }
  ]

  const gradeYearOptions = [
    { value: '', label: isRtl ? 'كل السنوات' : 'All years' },
    { value: '1_secondary', label: isRtl ? 'الصف الأول الثانوي' : '1st Secondary' },
    { value: '2_secondary', label: isRtl ? 'الصف الثاني الثانوي' : '2nd Secondary' },
    { value: '3_secondary', label: isRtl ? 'الصف الثالث الثانوي' : '3rd Secondary' }
  ]

  useEffect(() => {
    if (open) {
      setThumbnailFile(null)
      setThumbnailName('')
      setPinned(false)
      setPrice('')
      setIsPaid(false)
      setDiscountPercent('')
      setSection('')
      setGradeYear('')
      setCourseType('monthly')
    }
  }, [open])

  useEffect(() => {
    if (!thumbnailFile) { setThumbnailPreview(''); return }
    const url = URL.createObjectURL(thumbnailFile)
    setThumbnailPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [thumbnailFile])

  const priceNumber = useMemo(() => {
    if (!isPaid) return 0
    const p = price === '' ? NaN : Number(price)
    return Number.isFinite(p) && p >= 0 ? p : NaN
  }, [isPaid, price])

  const discountNumber = useMemo(() => {
    if (!isPaid) return 0
    if (discountPercent === '' || discountPercent === null || discountPercent === undefined) return 0
    const d = Number(discountPercent)
    return Number.isFinite(d) ? d : NaN
  }, [isPaid, discountPercent])

  const discountedPrice = useMemo(() => {
    if (!isPaid) return 0
    if (!Number.isFinite(priceNumber)) return NaN
    if (!Number.isFinite(discountNumber)) return NaN
    const d = Math.min(100, Math.max(0, discountNumber))
    const out = priceNumber * (1 - d / 100)
    return Math.round(out * 100) / 100
  }, [isPaid, priceNumber, discountNumber])

  async function submit(e) {
    e.preventDefault()
    try {
      setLoading(true)

      const p = isPaid ? (price === '' ? NaN : Number(price)) : 0
      if (!Number.isFinite(p) || p < 0) {
        notify({ title: t('coursesManage.createFailed'), description: t('coursesManage.priceMustBeNonNegative'), variant: 'destructive' })
        setLoading(false)
        return
      }

      const dRaw = isPaid ? (discountPercent === '' ? 0 : Number(discountPercent)) : 0
      if (!Number.isFinite(dRaw) || dRaw < 0 || dRaw > 100) {
        notify({ title: t('coursesManage.createFailed'), description: isRtl ? 'نسبة الخصم لازم تكون بين 0 و 100' : 'Discount percent must be between 0 and 100', variant: 'destructive' })
        setLoading(false)
        return
      }
      const d = p <= 0 ? 0 : dRaw

      let thumbnailUrl = ''
      if (thumbnailFile) {
        const up = await uploadFile(thumbnailFile, '/uploads', { maxSide: 1920 })
        thumbnailUrl = up.url
      }

      await api.post('/courses', { title: title.trim(), description: description.trim(), thumbnailUrl, price: p, discountPercent: d, section, gradeYear, courseType, pinned })

      notify({ title: t('coursesManage.courseCreated') })
      setTitle('')
      setDescription('')
      onCreated()
    } catch (e2) {
      notify({ title: t('coursesManage.createFailed'), description: e2?.response?.data?.message || t('coursesManage.error'), variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const words = (ar, en) => isRtl ? ar : en

  function choices(name, value, onChange, options) {
    return <div className="course-create-choices">
      {options.map(option => <label key={String(option.value)} className="course-create-choice">
        <input type="radio" name={name} value={String(option.value)} checked={value === option.value} onChange={() => onChange(option.value)} />
        <span><strong>{option.label}</strong>{option.description && <small>{option.description}</small>}</span>
        <Check size={17} aria-hidden="true" />
      </label>)}
    </div>
  }

  return (
    <Modal open={open} onOpenChange={value => { if (!loading) onOpenChange(value) }} title={t('coursesManage.createCourse')}
      dir={isRtl ? 'rtl' : 'ltr'} size="lg" contentClassName="course-create-modal" bodyClassName="course-create-body"
      description={words('أضف تفاصيل الكورس، وحدد الطلاب المستهدفين والسعر.', 'Add course details, audience and pricing.')}>
      <form onSubmit={submit} className="course-create-form" aria-busy={loading}>
        <fieldset disabled={loading} className="course-create-scroll">
          <p className="course-create-intro">{words('جهّز كورسك القادم. ابدأ بالتفاصيل، ثم حدّد طريقة الاشتراك.', 'Prepare your next course. Start with the details, then choose access and pricing.')}</p>
          <section className="course-create-section" aria-labelledby="course-details-heading">
            <h3 id="course-details-heading">{words('تفاصيل الكورس', 'Course details')}</h3>
            <Input label={t('coursesManage.formTitle')} value={title} onChange={e => setTitle(e.target.value)} required
              placeholder={words('مثال: اللغة العربية — الشهر الأول', 'e.g. Arabic — first month')} />
            <Textarea label={t('coursesManage.formDescription')} value={description} onChange={e => setDescription(e.target.value)} rows={3}
              placeholder={words('ماذا سيتعلّم الطالب في هذا الكورس؟', 'What will students learn in this course?')} />
            <div className="course-create-upload">
              <div className="course-create-image">{thumbnailPreview ? <img src={thumbnailPreview} alt={words('معاينة غلاف الكورس', 'Course cover preview')} /> : <ImagePlus size={26} aria-hidden="true" />}</div>
              <div className="course-create-upload-info">
                <label className="form-label" htmlFor="teacher-course-thumb">{t('coursesManage.thumbnail')}</label>
                <p title={thumbnailName}>{thumbnailName || words('أضف صورة تعبّر عن محتوى كورسك.', 'Add an image that represents your course.')}</p>
                <label className="course-create-file-button"><Upload size={15} aria-hidden="true" />{words('اختيار صورة', 'Choose image')}
                  <input id="teacher-course-thumb" type="file" accept="image/*" onChange={e => {
                    const file = e.target.files?.[0]
                    if (file && !file.type.startsWith('image/')) {
                      notify({ title: words('اختر ملف صورة صالحًا', 'Choose a valid image file'), variant: 'destructive' })
                      e.target.value = ''; return
                    }
                    if (file) { setThumbnailFile(file); setThumbnailName(file.name) }
                    e.target.value = ''
                  }} />
                </label>
                {thumbnailFile && <button className="course-create-remove" type="button" onClick={() => { setThumbnailFile(null); setThumbnailName('') }}>{words('إزالة الصورة', 'Remove image')}</button>}
              </div>
            </div>
          </section>
          <section className="course-create-section" aria-labelledby="course-audience-heading">
            <h3 id="course-audience-heading">{words('الطلاب والاشتراك', 'Audience and subscription')}</h3>
            <div className="course-create-grid">
              <Select label={words('السنة الدراسية', 'Grade year')} value={gradeYear} onChange={e => setGradeYear(e.target.value)} options={gradeYearOptions} />
              <Select label={words('الشعبة', 'Section')} value={section} onChange={e => setSection(e.target.value)} options={sectionOptions} />
            </div>
            <fieldset className="course-create-group"><legend>{words('نظام الكورس', 'Course format')}</legend>
              {choices('course-format', courseType, setCourseType, [
                {value: 'monthly', label: words('اشتراك شهري', 'Monthly subscription'), description: words('محتوى المدرّس خلال الشهر', 'Teacher content for the month')},
                {value: 'individual', label: words('كورس منفرد', 'Individual course'), description: words('اشتراك في هذا الكورس فقط', 'Access to this course only')}
              ])}
            </fieldset>
          </section>
          <section className="course-create-section" aria-labelledby="course-pricing-heading">
            <h3 id="course-pricing-heading">{words('السعر والظهور', 'Pricing and visibility')}</h3>
            <fieldset className="course-create-group"><legend>{words('إتاحة الكورس', 'Course access')}</legend>
              {choices('course-access', isPaid, setIsPaid, [
                {value: false, label: t('coursesManage.free'), description: words('بدون رسوم اشتراك', 'No subscription fee')},
                {value: true, label: t('coursesManage.paid'), description: words('حدّد سعر الاشتراك', 'Set a subscription price')}
              ])}
            </fieldset>
            {isPaid && <div className="course-create-pricing">
              <div className="course-create-grid">
                <Input label={t('coursesManage.price')} type="number" min="0" step="0.01" inputMode="decimal" required value={price} onChange={e => setPrice(e.target.value)} placeholder="0.00" />
                <Input label={words('نسبة الخصم (%)', 'Discount (%)')} type="number" min="0" max="100" step="0.01" inputMode="decimal" value={discountPercent} onChange={e => setDiscountPercent(e.target.value)} placeholder="0" />
              </div>
              {Number.isFinite(discountedPrice) && <p className="course-create-total"><span>{words('السعر بعد الخصم', 'Price after discount')}</span><strong>{discountedPrice.toFixed(2)}</strong></p>}
            </div>}
            <label className="course-create-pin"><span><strong>{words('تثبيت الكورس', 'Pin course')}</strong><small>{words('يظهر في مقدمة قائمة كورساتك.', 'Show at the top of your course list.')}</small></span>
              <input type="checkbox" checked={pinned} onChange={e => setPinned(e.target.checked)} />
            </label>
          </section>
        </fieldset>
        <footer className="course-create-footer">
          <Button type="submit" disabled={loading || !title.trim()}>
            {loading ? <><Spinner className="w-4 h-4" />{t('coursesManage.creating')}</> : t('coursesManage.createCourse')}
          </Button>
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={loading}>{t('coursesManage.cancel')}</Button>
        </footer>
      </form>
    </Modal>
  )
}
