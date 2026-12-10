import { Link } from 'react-router-dom'
import { ArrowUpLeft, BookOpen, PlayCircle } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import character from '../../assets/home/art-0.webp'
import { useLanguage } from '../../context/LanguageContext.jsx'

export default function HeroSection() {
  const { isRtl } = useLanguage()
  const reduced = useReducedMotion()
  return <section className="home-hero" dir={isRtl ? 'rtl' : 'ltr'}>
    <div className="home-hero-copy">
      <motion.h1 initial={false} animate={{ opacity:1 }}><span>{isRtl ? 'خطوة أوضح.' : 'A clearer path.'}</span><span>{isRtl ? 'أُفُق أبعد.' : 'A wider horizon.'}</span></motion.h1>
      <p>{isRtl ? 'منصة أُفُق للثانوية العامة. افهم بطريقتك، اتدرّب على مهلك، وقرّب من هدفك مع دروس واختبارات ومدرسين في كل خطوة.' : 'Learn your way, practise at your pace, and get closer to your goals. Lessons, assessments and teachers for every step.'}</p>
      <div className="home-hero-actions"><Link className="home-button" to="/register">{isRtl ? 'ابدأ رحلتك' : 'Get started'}<ArrowUpLeft size={19} /></Link><a className="home-text-link" href="#choose-teachers">{isRtl ? 'اختار مدرسك' : 'Find your teacher'}<ArrowUpLeft size={18} /></a></div>
      <div className="home-hero-features"><span><BookOpen size={17}/>{isRtl ? 'محتوى مرتب لصفّك' : 'Organised for your year'}</span><span><PlayCircle size={17}/>{isRtl ? 'تعلّم في وقتك' : 'Learn on your schedule'}</span></div>
    </div>
    <div className="home-hero-art"><motion.img className="home-character" src={character} alt={isRtl ? 'شخصية أُفُق التعليمية' : 'Ufuq learning companion'} fetchPriority="high" animate={reduced ? {} : {y:[0,-10,0]}} transition={{duration:6,repeat:Infinity,ease:'easeInOut'}}/><span className="home-art-caption">{isRtl ? 'من أول درس… لحد حلمك.' : 'From your first lesson to your ambition.'}</span></div>
  </section>
}
