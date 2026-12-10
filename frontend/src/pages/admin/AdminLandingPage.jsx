import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  CheckCircle, 
  LayoutDashboard, 
  Users, 
  UserRound,
  GraduationCap, 
  ClipboardList, 
  BookOpen, 
  FileText, 
  Send, 
  Award,
  UserCheck,
  Briefcase,
  ListChecks,
  ClipboardCheck,
  UserPlus
} from 'lucide-react'
import Spinner from '../../components/ui/Spinner.jsx'
import { api } from '../../utils/api.js'
import { useToast } from '../../components/ui/toast.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'
import { motion } from 'framer-motion'


function ActionCard({ title, desc, Icon, to, index, isFeatured }) {
  const { isRtl } = useLanguage()

  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={isFeatured ? 'col-span-1 md:col-span-2 lg:col-span-2' : 'col-span-1'}
    >
      <Link
        to={to}
        className={
          'workspace-action group flex items-center gap-5 bg-white dark:bg-[#35261E] hover:bg-slate-50 dark:hover:bg-[#3A2920] p-6 border border-slate-100 dark:border-white/5 hover:border-brand/35 dark:hover:border-brand/35 rounded-3xl transition-all duration-300 shadow-sm hover:shadow-md dark:shadow-none ' +
          (isRtl ? 'flex-row-reverse text-right' : 'flex-row text-left')
        }
      >
        <div className="flex justify-center items-center bg-slate-50 dark:bg-white/5 group-hover:bg-brand/10 border border-slate-100 dark:border-white/10 group-hover:border-brand/20 rounded-2xl w-16 h-16 text-slate-500 dark:text-slate-400 group-hover:text-brand dark:group-hover:text-brand transition-all duration-300 shrink-0">
          <Icon className="w-7 h-7 transition-transform duration-300 group-hover:scale-110" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-bold text-slate-800 dark:text-slate-100 group-hover:text-brand dark:group-hover:text-white text-lg sm:text-xl transition-colors">{title}</div>
          <div className="mt-1 text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{desc}</div>
        </div>
      </Link>
    </motion.div>
  )
}

export default function AdminLandingPage() {
  const { isRtl, t } = useLanguage()
  const { notify } = useToast()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const roleCounts = useMemo(() => {
    const byRole = Array.isArray(data?.usersByRole) ? data.usersByRole : []
    const map = {}
    for (const r of byRole) {
      const key = String(r?.role || '').toLowerCase()
      if (!key) continue
      map[key] = Number(r?.count) || 0
    }
    return {
      teacher: map.teacher || 0,
      team: map.team || 0,
      student: map.student || 0
    }
  }, [data?.usersByRole])

  useEffect(() => {
    let alive = true

    async function load() {
      try {
        setLoading(true)
        const res = await api.get('/admin/stats')
        if (alive) setData(res.data)
      } catch (e) {
        notify({ title: t('adminOverviewPage.failedToLoad'), description: e?.response?.data?.message || t('common.error'), variant: 'destructive' })
      } finally {
        if (alive) setLoading(false)
      }
    }

    load()
    return () => {
      alive = false
    }
  }, [notify, t])

  return (
    <div className="workspace-home">
      <header className="workspace-page-heading">
        <h1>{isRtl ? 'إدارة المنصة' : 'Platform overview'}</h1>
        <p>{isRtl ? 'تابع نشاط المنصة، وأدر المحتوى والحسابات وطلبات الانضمام.' : 'Manage learning content, accounts, and applications.'}</p>
      </header>

      {loading ? (
        <div className="flex justify-center items-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4">
            <Spinner className="w-12 h-12 text-brand" />
            <span className="font-bold text-slate-400 animate-pulse">{t('adminOverviewPage.loading')}</span>
          </div>
        </div>
      ) : data ? (
        <div className="gap-6 grid mb-12">
          {/* Main Stats Grid */}
          <div className="gap-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4">
            <Stat title={isRtl ? 'المستخدمين' : 'Users'} value={data.users} icon={Users} delay={0} isRtl={isRtl} color="blue" />
            <Stat title={isRtl ? 'الكورسات' : 'Courses'} value={data.courses} icon={BookOpen} delay={0.1} isRtl={isRtl} color="purple" />
            <Stat title={isRtl ? 'الواجبات' : 'Assignments'} value={data.assignments} icon={FileText} delay={0.2} isRtl={isRtl} color="amber" />
            <Stat title={isRtl ? 'التسليمات' : 'Submissions'} value={data.submissions} icon={Send} delay={0.3} isRtl={isRtl} color="indigo" />
            <Stat title={isRtl ? 'الدرجات' : 'Grades'} value={data.grades} icon={Award} delay={0.4} isRtl={isRtl} color="emerald" />
            <Stat title={isRtl ? 'الاشتراكات' : 'Enrollments'} value={data.enrollments} icon={UserPlus} delay={0.5} isRtl={isRtl} color="teal" />
            <Stat title={isRtl ? 'الاختبارات' : 'Assessments'} value={data.assessments} icon={ListChecks} delay={0.6} isRtl={isRtl} color="sky" />
            <Stat title={isRtl ? 'محاولات الاختبار' : 'Attempts'} value={data.assessmentAttempts} icon={ClipboardCheck} delay={0.7} isRtl={isRtl} color="violet" />
          </div>

          {/* Sub Stats Grid */}
          <div className="gap-4 grid md:grid-cols-3">
            <Stat title={isRtl ? 'مدرس' : 'Teacher'} value={roleCounts.teacher} icon={GraduationCap} delay={0.8} isRtl={isRtl} size="large" color="teal" />
            <Stat title={isRtl ? 'تيم' : 'Team'} value={roleCounts.team} icon={UserCheck} delay={0.9} isRtl={isRtl} size="large" color="sky" />
            <Stat title={isRtl ? 'طالب' : 'Student'} value={roleCounts.student} icon={UserRound} delay={1.0} isRtl={isRtl} size="large" color="violet" />
          </div>
        </div>
      ) : null}

      <div className="gap-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 mt-8">
        <ActionCard
          index={0}
          title={isRtl ? 'نظرة عامة' : 'Overview'}
          desc={isRtl ? 'إحصائيات سريعة عن المنصة.' : 'Quick stats snapshot for the platform.'}
          Icon={LayoutDashboard}
          to="/admin/overview"
          isFeatured={true}
        />
        <ActionCard
          index={1}
          title={isRtl ? 'المستخدمين' : 'Users'}
          desc={isRtl ? 'إنشاء وتعديل وحذف المستخدمين.' : 'Create, edit, and manage users.'}
          Icon={Users}
          to="/admin/users"
          isFeatured={false}
        />
        <ActionCard
          index={2}
          title={isRtl ? 'الموافقات' : 'Approvals'}
          desc={isRtl ? 'مراجعة الطلبات والموافقات.' : 'Review and manage approvals.'}
          Icon={CheckCircle}
          to="/admin/approvals"
          isFeatured={false}
        />
        <ActionCard
          index={3}
          title={isRtl ? 'طلبات التقديم' : 'Applications'}
          desc={isRtl ? 'طلبات الانضمام لفريق العمل.' : 'Join our team applications.'}
          Icon={Briefcase}
          to="/admin/applications"
          isFeatured={false}
        />
        <ActionCard
          index={4}
          title={isRtl ? 'الملف الشخصي' : 'Profile'}
          desc={isRtl ? 'تعديل بيانات الحساب والأمان.' : 'Update account and security settings.'}
          Icon={UserRound}
          to="/admin/profile"
          isFeatured={false}
        />
      </div>
    </div>
  )
}

function Stat({ title, value }) {
  return <div className="workspace-stat">
    <span>{title}</span>
    <strong>{Number.isFinite(Number(value)) ? Number(value).toLocaleString('en-US') : '—'}</strong>
  </div>
}
