import { useLanguage } from '../../context/LanguageContext.jsx'

export default function RouteLoading() {
  const { isRtl } = useLanguage()
  return <main className="route-loading" dir={isRtl ? 'rtl' : 'ltr'} aria-busy="true">
    <p role="status">{isRtl ? 'جارٍ تجهيز الصفحة…' : 'Loading your page…'}</p>
    <div aria-hidden="true" className="route-loading-lines"><span /><span /><span /></div>
  </main>
}
