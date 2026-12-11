import { ArrowUpLeft, ArrowUpRight, Calendar, Clock, Pin, RefreshCw } from 'lucide-react'
import Button from '../ui/Button.jsx'

export default function CourseCard({ course, isRtl, badge, ctaLabel, onOpen, footerText, meta, onSubscribe, hideSubscribe }) {
  function formatDate(value) {
    if (!value) return '—'
    const ts = new Date(value)
    if (Number.isNaN(ts.getTime())) return '—'
    try {
      return ts.toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    } catch {
      return ts.toDateString()
    }
  }

  function resolveCourseDate(kind) {
    if (!course) return null
    if (kind === 'updated') {
      return (
        course?.updatedAt ||
        course?.updated_at ||
        course?.updated ||
        course?.modifiedAt ||
        course?.modified_at ||
        null
      )
    }
    return (
      course?.createdAt ||
      course?.created_at ||
      course?.created ||
      course?.createdOn ||
      course?.created_on ||
      null
    )
  }

  function getCourseHours() {
    const raw =
      typeof course?.totalHours === 'number' ? course.totalHours :
        typeof course?.hours === 'number' ? course.hours :
          typeof course?.durationHours === 'number' ? course.durationHours :
            typeof course?.duration === 'number' ? course.duration :
              null

    if (raw === null) return null
    const n = Number(raw)
    if (!Number.isFinite(n) || n <= 0) return null
    return n
  }

  function getPriceMeta() {
    if (Boolean(course?.isFree)) return { kind: 'free' }

    const raw = typeof meta === 'number' ? meta : course?.price
    if (raw === undefined || raw === null) return null

    if (typeof raw === 'number') {
      const p = Number(raw)
      if (!Number.isFinite(p) || p <= 0) return { kind: 'free' }
      return { kind: 'paid', amount: p }
    }

    const s = String(raw).trim()
    if (!s) return null
    const lower = s.toLowerCase()
    if (lower === 'free' || s === 'مجاني') return { kind: 'free' }

    const match = s.match(/(\d+(?:\.\d+)?)/)
    if (match) {
      const p = Number(match[1])
      if (Number.isFinite(p) && p > 0) return { kind: 'paid', amount: p }
    }

    return null
  }

  const priceMeta = getPriceMeta()

  const courseHours = getCourseHours()

  const discountPercent = typeof course?.discountPercent === 'number' ? course.discountPercent : Number(course?.discountPercent || 0)
  const hasDiscount = priceMeta?.kind === 'paid' && Number.isFinite(discountPercent) && discountPercent > 0
  const discountedAmount = hasDiscount ? Math.round((priceMeta.amount * (1 - Math.min(100, Math.max(0, discountPercent)) / 100)) * 100) / 100 : null
  const isPinned = Boolean(course?.pinnedAt || course?.isPinned || course?.pinned)

  const showBadge = Boolean(badge) && !['كورس', 'Course'].includes(String(badge).trim())

  const DirectionArrow = isRtl ? ArrowUpLeft : ArrowUpRight

  return (
    <article dir={isRtl ? 'rtl' : 'ltr'} className="ui-course-card course-card-refined" onClick={onOpen}>
      {course?.thumbnailUrl && <div className="course-card-cover">
        <img src={course.thumbnailUrl} alt={course?.title || 'Course'} loading="lazy" />
      </div>}
      <div className="course-card-content">
        {(isPinned || showBadge) && <div className="course-card-badges">
          {isPinned && <span><Pin size={13} aria-hidden="true" />{isRtl ? 'كورس مثبت' : 'Pinned course'}</span>}
          {showBadge && <span>{badge}</span>}
        </div>}
        <h3 className="course-card-title">{course?.title || (isRtl ? 'بدون عنوان' : 'Untitled')}</h3>
        <p className="course-card-description">{course?.description || (isRtl ? 'لا يوجد وصف' : 'No description')}</p>
        <div className="course-card-actions">
          {priceMeta?.kind === 'paid' && typeof onSubscribe === 'function' && !hideSubscribe && <Button
            className="course-card-subscribe" onClick={e => { e.stopPropagation(); onSubscribe?.() }}>
            {isRtl ? 'اشترك الآن!' : 'Subscribe now!'}
          </Button>}
          <Button variant="outline" className="course-card-open" onClick={e => { e.stopPropagation(); onOpen?.() }}>
            <span>{ctaLabel || (isRtl ? 'الدخول للكورس' : 'Enter course')}</span><DirectionArrow size={17} aria-hidden="true" />
          </Button>
        </div>
      </div>
      {footerText && <p className="course-card-note">{footerText}</p>}
      <div className="course-card-summary">
        <div className="course-card-price">
          {priceMeta?.kind === 'free' ? <strong className="course-card-free">{isRtl ? 'كورس مجاني!' : 'Free Course'}</strong>
            : priceMeta?.kind === 'paid' ? <>
              {hasDiscount && discountedAmount !== null && <div className="course-card-offer">
                <span>{isRtl ? 'خصم' : 'Discount'} {Math.round(discountPercent)}%</span>
                <span>{isRtl ? 'عرض محدود الوقت' : 'Limited time offer'}</span>
              </div>}
              <div className="course-card-amount"><strong>{(hasDiscount ? discountedAmount : priceMeta.amount).toFixed(2)}</strong><span>{isRtl ? 'جنيهًا' : 'EGP'}</span>
                {hasDiscount && <del>{priceMeta.amount.toFixed(2)} {isRtl ? 'جنيهًا' : 'EGP'}</del>}
              </div>
            </> : <span>—</span>}
        </div>
        <dl className="course-card-dates">
          <div><dt><Calendar size={15} aria-hidden="true" /><span>{isRtl ? 'تاريخ الإنشاء' : 'Created'}</span></dt><dd>{formatDate(resolveCourseDate('created'))}</dd></div>
          <div><dt><RefreshCw size={15} aria-hidden="true" /><span>{isRtl ? 'آخر تحديث' : 'Updated'}</span></dt><dd>{formatDate(resolveCourseDate('updated'))}</dd></div>
          {courseHours !== null && <div><dt><Clock size={15} aria-hidden="true" /><span>{isRtl ? 'مدة الكورس' : 'Duration'}</span></dt><dd>{courseHours} {isRtl ? 'ساعة' : 'hours'}</dd></div>}
        </dl>
      </div>
    </article>
  )
}
