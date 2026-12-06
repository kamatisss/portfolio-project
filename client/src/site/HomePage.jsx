import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { useContent, useSectionOn } from './ContentContext';
import { usePageMeta } from '../lib/usePageMeta';
import Hero, { HeroSkeleton } from './sections/Hero';
import Projects from './sections/Projects';
import Skills from './sections/Skills';
import Experience from './sections/Experience';
import Certifications from './sections/Certifications';
import Testimonial from './sections/Testimonial';
import Articles from './sections/Articles';
import Contact from './sections/Contact';

export default function HomePage() {
  const { status, data } = useContent();
  const on = useSectionOn();
  const { hash } = useLocation();
  const profile = data?.profile;

  usePageMeta({
    title: profile?.seo_title || (profile ? `${profile.full_name}, ${profile.headline}` : undefined),
    description: profile?.seo_description || profile?.value_statement,
  });

  // Jump to /#section once content has rendered (also when arriving from another page).
  useEffect(() => {
    if (status !== 'ready' || !hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [status, hash]);

  if (status === 'loading') return <HeroSkeleton />;
  if (!profile) {
    return (
      <section className="section wrap">
        <h1 className="section-title">This portfolio is being set up.</h1>
      </section>
    );
  }

  const projects = data.projects || [];
  const featured = projects.find((p) => p.is_featured) || projects[0];

  return (
    <>
      <Hero profile={profile} featured={on('projects') ? featured : null} />
      {on('projects') && <Projects projects={projects} />}
      {on('experience') && <Experience experiences={data.experiences || []} />}
      {on('skills') && <Skills categories={data.skillCategories || []} projects={projects} />}
      {on('certifications') && <Certifications certifications={data.certifications || []} />}
      {on('testimonials') && <Testimonial testimonials={data.testimonials || []} />}
      {on('articles') && <Articles articles={data.articles || []} />}
      {on('contact') && <Contact profile={profile} />}
    </>
  );
}
