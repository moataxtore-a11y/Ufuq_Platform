import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../utils/api.js'
import { useLanguage } from '../../context/LanguageContext.jsx'
import { Skeleton } from '../ui/Skeleton.jsx'
import labelSvg from '../../cvg/LABLE.svg'

export default function SubjectsSection() {
  const { isRtl, t } = useLanguage()
  const navigate = useNavigate()

  const [reloadKey, setReloadKey] = useState(0)
  const [state, setState] = useState({ status: 'loading', byYear: {}, error: '' })
  const [expandedYears, setExpandedYears] = useState({})

  const years = useMemo(() => {
    return [
      { key: '1_secondary', label: t('landing.gradeYears.1_secondary') },
      { key: '2_secondary', label: t('landing.gradeYears.2_secondary') },
      { key: '3_secondary', label: t('landing.gradeYears.3_secondary') }
    ]
  }, [t])

  useEffect(() => {
    let alive = true

    async function load() {
      if (!alive) return
      setState({ status: 'loading', byYear: {}, error: '' })
      try {
        const byYearEntries = await Promise.all(
          years.map(async(y) => {
            const params = { gradeYear: y.key }
            const res = await api.get('/subjects', { params })
            const items = Array.isArray(res.data) ? res.data : []
            return [y.key, items]
          })
        )

        const byYear = Object.fromEntries(byYearEntries)
        if (alive) setState({ status: 'success', byYear, error: '' })
      } catch (e) {
        const msg = e?.response?.data?.message || e?.message || t('landing.subjects.failedToLoad')
        if (alive) setState({ status: 'error', byYear: {}, error: msg })
      }
    }

    load()
    return () => {
      alive = false
    }
  }, [isRtl, years, reloadKey])

  function toggleExpand(yearKey) {
    setExpandedYears((prev) => ({ ...prev, [yearKey]: !prev?.[yearKey] }))
  }

  return (
    <section id="subjects" className="mt-8 scroll-mt-[68px] sm:scroll-mt-[72px] md:scroll-mt-[76px]" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="relative px-3 sm:px-5 lg:px-6 py-10">
        <div className="text-center">
          <h2 className="home-reference-heading">المواد المتاحة على أُفُق</h2>

          <div className="flex justify-center mt-3">
            <svg width="520" height="28" viewBox="0 0 520 28" className="max-w-full" aria-hidden="true">
              <path d="M20 20 C 160 0, 360 0, 500 20" stroke="#3A2920" strokeWidth="3" fill="none" strokeLinecap="round" />
            </svg>
          </div>

          <div className="flex justify-center mt-6">
            <div />
          </div>
        </div>

        <div className="z-0 relative mt-8">
          {state.status === 'loading' ? (
            <div className="home-subjects-grid">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white dark:bg-[#30221B] border border-slate-200/80 dark:border-white/10 rounded-3xl p-6 space-y-5 transition-colors">
                  <div className="flex justify-center">
                    <Skeleton className="w-40 h-10 rounded-xl" />
                  </div>
                  <div className="space-y-3">
                    <Skeleton className="h-6 w-3/4 mx-auto rounded-lg" />
                    <Skeleton className="h-6 w-2/3 mx-auto rounded-lg" />
                    <Skeleton className="h-6 w-1/2 mx-auto rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {state.status === 'error' ? (
            <div className="bg-white/75 dark:bg-[#30221B] p-5 border border-black/5 dark:border-white/10 rounded-3xl text-slate-700 dark:text-slate-200 text-sm">
              <span>{isRtl ? 'تعذر تحميل المحتوى. تأكد من الاتصال وحاول مرة أخرى.' : 'Could not load content. Please try again.'}</span><button type="button" className="ui-retry" onClick={() => setReloadKey(key => key + 1)}>{isRtl ? 'إعادة المحاولة' : 'Try again'}</button>
            </div>
          ) : null}

          {state.status === 'success' && Object.values(state.byYear || {}).every((arr) => !Array.isArray(arr) || arr.length === 0) ? (
            <div className="bg-white/75 dark:bg-[#30221B] p-5 border border-black/5 dark:border-white/10 rounded-3xl text-slate-700 dark:text-slate-200 text-sm">
              {t('landing.subjects.emptyAll')}
            </div>
          ) : null}

          {state.status === 'success' ? (
            <div className="home-subjects-grid">
              {years.map((y) => {
                const items = Array.isArray(state.byYear?.[y.key]) ? state.byYear[y.key] : []
                const expanded = Boolean(expandedYears?.[y.key])
                const visible = expanded ? items : items.slice(0, 5)

                return (
                  <div key={y.key} className="home-subject-year">
                    <div className="flex justify-center">
                      <div className="home-subject-year-title">
                        <img
                          src={labelSvg}
                          alt=""
                          aria-hidden="true"
                          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                        />
                        <span className="relative">{y.label}</span>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-[#30221B] shadow-[0_10px_26px_rgba(15,23,42,0.06)] hover:shadow-[0_14px_34px_rgba(15,23,42,0.08)] border border-black/5 dark:border-white/10 rounded-3xl overflow-hidden transition-all">
                      <div className="p-6">
                        {visible.length === 0 ? (
                          <div className="text-slate-600 dark:text-slate-300 text-sm">
                            {t('landing.subjects.empty')}
                          </div>
                        ) : (
                          <div className="gap-3 grid">
                            {visible.map((s) => (
                              <button
                                key={`${y.key}-${s?.subject}`}
                                type="button"
                                onClick={() => {
                                  const subj = s?.subject || ''
                                  if (!subj) return
                                  const qs = new URLSearchParams()
                                  qs.set('gradeYear', y.key)
                                  const q = qs.toString()
                                  navigate(`/subjects/${encodeURIComponent(subj)}?${q}`)
                                }}
                                className={
                                  'home-subject-button w-full font-semibold text-lg sm:text-xl text-center ' +
                                  'text-slate-800 dark:text-slate-100 hover:text-brand ' +
                                  'transition-colors ' +
                                  (isRtl ? 'text-center' : 'text-center')
                                }
                              >
                                <div>{s?.subject || ''}</div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {items.length > 5 ? (
                        <div className="px-6 pb-6">
                          <button
                            type="button"
                            onClick={() => toggleExpand(y.key)}
                            className="bg-brand hover:bg-brand-600 active:bg-brand-700 px-5 py-2 rounded-xl font-semibold text-white text-sm transition"
                          >
                            {expanded ? t('landing.subjects.showLess') : t('landing.subjects.showMore')}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
