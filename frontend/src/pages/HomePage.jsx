import { useEffect, useRef } from 'react'
import SiteLayout from '../components/layout/SiteLayout.jsx'
import HeroSection from '../components/home/HeroSection.jsx'
import SubjectsSection from '../components/home/SubjectsSection.jsx'
import FeaturedTeachersCoursesSection from '../components/home/FeaturedTeachersCoursesSection.jsx'
import ChooseTeachersSection from '../components/home/ChooseTeachersSection.jsx'
import { IntroSection, StudySteps, MotivationSection, HomeCta } from '../components/home/HomeStory.jsx'
import './HomePage.css'

export default function HomePage() {
  const pageRef = useRef(null)
  useEffect(() => {
    const sections = pageRef.current?.querySelectorAll('section') || []
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('section-arrived'); observer.unobserve(entry.target) }
    }), { threshold:0.08 })
    sections.forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])
  return <SiteLayout home><div ref={pageRef} className="home-content">
    <HeroSection />
    <IntroSection />
    <StudySteps />
    <div className="home-catalog"><ChooseTeachersSection /><SubjectsSection /></div>
    <MotivationSection />
    <div className="home-courses"><FeaturedTeachersCoursesSection /></div>
    <HomeCta />
  </div></SiteLayout>
}
