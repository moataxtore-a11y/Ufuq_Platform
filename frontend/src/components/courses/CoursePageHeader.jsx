import { BookOpen, Calendar, Check, LockKeyhole, RefreshCw, ShoppingBag } from 'lucide-react'
import Button from '../ui/Button.jsx'

export default function CoursePageHeader({ dir = 'rtl', title, description, thumbnailUrl, teacherName, price, isFree, discountPercent = 0, status, createdAt, updatedAt, primaryAction, secondaryAction, actionHint, stats }) {
  const isRtl = dir === 'rtl'
  const paid = !isFree && Number(price || 0) > 0
  const discount = Math.min(100, Math.max(0, Number(discountPercent) || 0))
  const hasDiscount = paid && discount > 0
  const amount = Math.round(Number(price || 0) * (1 - discount / 100) * 100) / 100
  const words = (ar, en) => isRtl ? ar : en
  function formatDay(value) {
    const date = value ? new Date(value) : null
    return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''
  }
  const created = formatDay(createdAt)
  const updated = formatDay(updatedAt)
  const StatusIcon = status === 'locked' ? LockKeyhole : Check

  return <section dir={dir} className="course-page-header" aria-labelledby="course-page-title">
    <div className="course-page-details">
      <h1 id="course-page-title">{title || words('الكورس', 'Course')}</h1>
      {teacherName && <p className="course-page-teacher">{words('مع المدرّس', 'With')} <strong>{teacherName}</strong></p>}
      {description && <p className="course-page-description">{description}</p>}
      {stats && <dl className="course-page-stats">
        <div><dd>{stats.unitsCount}</dd><dt>{words('وحدات', 'Units')}</dt></div>
        <div><dd>{stats.lessonsCount}</dd><dt>{words('محاضرات', 'Lectures')}</dt></div>
        <div><dd>{stats.videoLessonsCount}</dd><dt>{words('محاضرات فيديو', 'Video lectures')}</dt></div>
      </dl>}
      {(created || updated) && <div className="course-page-dates">
        {created && <span><Calendar size={15} aria-hidden="true" />{words('تاريخ الإنشاء:', 'Created:')} {created}</span>}
        {updated && <span><RefreshCw size={15} aria-hidden="true" />{words('آخر تحديث:', 'Updated:')} {updated}</span>}
      </div>}
    </div>
    <aside className="course-page-purchase" aria-label={words('السعر والاشتراك', 'Pricing and access')}>
      <div className="course-page-cover">{thumbnailUrl ? <img src={thumbnailUrl} alt={title || words('غلاف الكورس', 'Course cover')} /> : <div className="course-page-no-cover"><BookOpen size={40} strokeWidth={1.3} aria-hidden="true" /><span>{words('تعلّم مع أُفُق', 'Learn with Ufuq')}</span></div>}</div>
      <div className="course-page-purchase-body">
        {status && <p className="course-page-access"><StatusIcon size={15} aria-hidden="true" />{status === 'locked' ? words('المحتوى متاح بعد الاشتراك', 'Content unlocks after enrollment') : status === 'free' ? words('الكورس متاح مجانًا', 'This course is free') : words('الكورس متاح لك', 'You have access to this course')}</p>}
        {hasDiscount && <p className="course-page-discount"><strong>{words('خصم', 'Save')} {Math.round(discount)}%</strong><span>{words('عرض محدود الوقت', 'Limited time offer')}</span></p>}
        <div className="course-page-price">{paid ? <><strong>{amount.toFixed(2)}</strong><span>{words('جنيهًا', 'EGP')}</span>{hasDiscount && <del>{Number(price).toFixed(2)} {words('جنيهًا', 'EGP')}</del>}</> : <strong>{words('كورس مجاني!', 'Free course!')}</strong>}</div>
        {primaryAction && <Button className="course-page-primary" onClick={primaryAction.onClick} disabled={primaryAction.disabled}>{status === 'locked' ? <ShoppingBag size={18} aria-hidden="true" /> : <BookOpen size={18} aria-hidden="true" />}{primaryAction.label}</Button>}
        {actionHint && <p className="course-page-action-hint">{actionHint}</p>}
        {secondaryAction && <Button variant="ghost" className="course-page-secondary" onClick={secondaryAction.onClick} disabled={secondaryAction.disabled}>{secondaryAction.label}</Button>}
      </div>
    </aside>
  </section>
}
