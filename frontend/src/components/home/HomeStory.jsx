import { useEffect, useId, useRef, useState } from 'react'
import { ArrowUpLeft, Check, Flag, Footprints } from 'lucide-react'
import studyCompanion from '../../assets/home/student.webp'
import { Link } from 'react-router-dom'
import character from '../../assets/home/art-0.webp'
import team from '../../assets/home/art-3.webp'
import student from '../../assets/home/study-illustration.svg'

export function IntroSection() {
  return <section className="home-intro" dir="rtl">
    <img src={character} alt="" loading="lazy" />
    <div><h2>مش مجرد منصة.. <span>دي بداية أُفُق جديد!</span></h2><p>إحنا هنا عشان نسهل عليك الفهم، ونخلي رحلتك الدراسية أسهل وأمتع.<br />خطوة بخطوة، لحد ما توصل لحلمك.</p><span className="home-note">من أول درس، لحد آخر نجاح.</span></div>
    <svg className="home-wave" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90C220 260 420 0 670 70S1050 280 1440 30V220H0Z" fill="#afa391"/><path d="M0 160C300 0 430 250 800 100S1180 0 1440 160V220H0Z" fill="#776b5c"/></svg>
  </section>
}
const steps = [
  { title:'اختر صفك ومادتك', heading:'بداية مناسبة لك.', text:'حدّد صفك الدراسي، واختر المادة التي تريد دراستها. ستجد المحتوى المناسب في مكان واحد، لتبدأ بخطوة واضحة.', points:['مواد مرتّبة حسب الصف الدراسي', 'اختيار المدرّس المناسب لطريقتك', 'وصول مباشر إلى الكورسات المتاحة'], action:'استكشف المواد', href:'#subjects' },
  { title:'شاهد الدرس وافهم', heading:'افهم الفكرة، ولا تكتفِ بحفظها.', text:'ابدأ الدرس في الوقت المناسب لك. ارجع إلى الشرح والأمثلة كلما احتجت، وخذ وقتك حتى تتّضح الفكرة.', points:['شرح بالفيديو يمكنك الرجوع إليه', 'دروس مرتّبة داخل كل كورس', 'ملفات ومرفقات تساعدك على المراجعة'], action:'اختر مدرّسك', href:'#choose-teachers' },
  { title:'جرّب نفسك', heading:'حوّل الفهم إلى تطبيق.', text:'بعد الشرح، حان دورك. حلّ الواجبات والاختبارات لتعرف ما أتقنته، وما تحتاج إلى مراجعته.', points:['واجبات على محتوى الدروس', 'اختبارات تقيس فهمك', 'درجات تساعدك على تحديد مستواك'], action:'ابدأ التعلّم', href:'/register' },
  { title:'تابع تقدّمك', heading:'اعرف أين وصلت.', text:'تابع الدروس التي أنهيتها ونتائجك في مكان واحد. حدّد خطوتك التالية، وراجع النقاط التي تحتاج إلى اهتمام.', points:['متابعة تقدّمك في الدروس', 'نتائج الاختبارات والواجبات', 'مساحة خاصة بكورساتك'], action:'ادخل إلى حسابك', href:'/login' },
  { title:'واصل رحلتك', heading:'كل خطوة تقرّبك من هدفك.', text:'درس بعد درس، وتدريب بعد تدريب. ابنِ عادتك في المذاكرة، وواصل رحلتك على مهل وبهدف واضح.', points:['كورساتك متاحة في حسابك', 'تعلّم في الوقت المناسب لك', 'ارجع إلى المحتوى وقت المراجعة'], action:'ابدأ رحلتك مع أُفُق', href:'/register' }
]
export function StudySteps() {
  const [activeStep, setActiveStep] = useState(0)
  const instanceId = useId()
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const [scrollEnabled, setScrollEnabled] = useState(false)
  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    const header = document.querySelector('.site-header')
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let enabled = !media.matches
    function updateStep() {
      frame = 0
      if (!enabled) return
      const top = section.getBoundingClientRect().top
      const offset = Number.parseFloat(section.style.getPropertyValue('--journey-header')) || 0
      const distance = offset - top
      const index = Math.max(0, Math.min(steps.length - 1, Math.floor((distance + 1) / stage.offsetHeight)))
      setActiveStep(index)
    }
    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(updateStep)
    }
    function measure() {
      const headerHeight = header?.getBoundingClientRect().height || 0
      section.style.setProperty('--journey-header', `${headerHeight}px`)
      scheduleUpdate()
    }
    function updatePreference() {
      enabled = !media.matches
      setScrollEnabled(enabled)
      measure()
    }
    const resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(stage)
    if (header) resizeObserver.observe(header)
    window.addEventListener('scroll', scheduleUpdate, { passive:true })
    window.addEventListener('resize', measure)
    media.addEventListener('change', updatePreference)
    updatePreference()
    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', measure)
      media.removeEventListener('change', updatePreference)
    }
  }, [])
  function chooseStep(index) {
    setActiveStep(index)
    if (!scrollEnabled || !sectionRef.current || !stageRef.current) return
    const section = sectionRef.current
    const offset = Number.parseFloat(section.style.getPropertyValue('--journey-header')) || 0
    const top = window.scrollY + section.getBoundingClientRect().top - offset
    // Native page scrolling keeps clicks, touch, keys and the scrollbar in sync.
    window.scrollTo({ top:top + (index + 0.2) * stageRef.current.offsetHeight, behavior:'instant' })
  }
  const step = steps[activeStep]
  function onStepKey(event, index) {
    let next = index
    if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') next = (index + 1) % steps.length
    else if (event.key === 'ArrowUp' || event.key === 'ArrowRight') next = (index - 1 + steps.length) % steps.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = steps.length - 1
    else return
    event.preventDefault()
    chooseStep(next)
    document.getElementById(`${instanceId}-step-${next}`)?.focus()
  }
  return <section ref={sectionRef} className={`home-steps learning-journey${scrollEnabled ? ' journey-scroll-enabled' : ''}`} dir="rtl" aria-labelledby={`${instanceId}-heading`}>
    <div ref={stageRef} className="journey-stage">
    <header className="journey-heading"><h2 id={`${instanceId}-heading`}>إزاي أُفُق بتسهّل<br />عليك المذاكرة؟</h2><p>من اختيار مادتك حتى متابعة تقدّمك.<br />خمس خطوات واضحة، وكل خطوة تبني على ما قبلها.</p></header>
    <div className="journey-layout">
      <div className="journey-tabs" role="tablist" aria-label="خطوات التعلّم" aria-orientation="vertical">
        {steps.map((item, index) => <button key={item.title} title={item.title} type="button" role="tab" id={`${instanceId}-step-${index}`} aria-selected={activeStep === index} aria-controls={`${instanceId}-panel`} tabIndex={activeStep === index ? 0 : -1} onClick={() => chooseStep(index)} onKeyDown={event => onStepKey(event,index)}>
          <span className="journey-step-number" aria-hidden="true">{index + 1}</span><span>{item.title}</span><ArrowUpLeft size={18} aria-hidden="true" />
        </button>)}
      </div>
      <div className="journey-panel" role="tabpanel" id={`${instanceId}-panel`} aria-labelledby={`${instanceId}-step-${activeStep}`} tabIndex={0}>
        <div className="journey-panel-copy" key={activeStep}>
          <h3>{step.heading}</h3><p>{step.text}</p>
          <ul>{step.points.map(point => <li key={point}><Check size={17} aria-hidden="true"/><span>{point}</span></li>)}</ul>
          {step.href.startsWith('#') ? <a className="home-button" href={step.href}>{step.action}<ArrowUpLeft size={18}/></a> : <Link className="home-button" to={step.href}>{step.action}<ArrowUpLeft size={18}/></Link>}
        </div>
        <div className="journey-art"><img src={studyCompanion} alt="رفيق التعلّم يذاكر على الكمبيوتر" loading="lazy" /></div>
      </div>
    </div>
    <div className="journey-scroll-cue" aria-hidden="true"><span>{activeStep === steps.length - 1 ? 'تابع التمرير لاستكمال رحلتك' : 'مرّر لاكتشاف الخطوة التالية'}</span><span>{activeStep + 1} / {steps.length}</span></div>
    </div>
  </section>
}
export function MotivationSection() {
  const milestones = ['درس فهمته', 'اختبار اجتزته', 'معلومة أتقنتها', 'هدف اقتربت منه']
  return <section className="home-motivation-reference motivation-section" dir="rtl" aria-labelledby="motivation-title">
    <div className="motivation-inner">
      <div className="motivation-main">
        <div className="motivation-copy"><h2 id="motivation-title">كل خطوة صغيرة<br /><span>بتفرق.</span></h2><p>تقدّمك مش في عدد الساعات، بل في كل فكرة فهمتها وتدريب تعلّمت منه. خذ رحلتك خطوة بخطوة، وابنِ على كل إنجاز.</p><a className="motivation-link" href="#featured">استكشف الكورسات<ArrowUpLeft size={20} aria-hidden="true" /></a></div>
        <ul className="motivation-milestones" aria-label="كل إنجاز يقرّبك من هدفك">{milestones.map(item => <li key={item}><Check size={22} aria-hidden="true" /><span>{item}</span></li>)}</ul>
      </div>
      <div className="motivation-footer"><p>استمر، أنت أقرب مما تتخيّل.</p><div className="motivation-path" aria-hidden="true"><Footprints className="motivation-walker" size={30}/><span /><Flag size={30}/></div></div>
    </div>
  </section>
}
export function HomeCta() {
  return <section className="home-cta home-cta-reference" dir="rtl"><article><div><h2>مذاكرتك معاك<br />في كل وقت</h2><p>دروسك وملفاتك متاحة ليك في أي وقت، وقت ما تحتاجها!</p><Link className="home-button home-button-light" to="/register">ابدأ رحلتك دلوقتي</Link></div><img src={student} alt="طالب يذاكر" loading="lazy" /></article><article><img src={team} alt="فريق أُفُق" loading="lazy" /><div><h2>عايز تكون جزء من<br />فريق أُفُق؟</h2><p>انضم الآن إلى فريق المعلمين على منصة أُفُق، وشارك خبرتك في تقديم محتوى تعليمي مميز لطلاب المرحلة الثانوية، وساهم معنا في تطوير تجربة تعليمية أفضل وأكثر تأثيرًا.</p><p className="home-team-note">ابدأ رحلتك معنا، وكن جزءًا من صناعة مستقبل أفضل للتعليم.</p><Link className="home-button home-button-light" to="/join-teachers">انضم لفريق أُفُق الآن</Link></div></article></section>
}
