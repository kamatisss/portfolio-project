import { useState } from 'react';
import { Briefcase, Calendar, ChevronDown, ChevronUp, ExternalLink, CheckCircle2, Zap } from 'lucide-react';

const DEFAULT_EXPERIENCES = [
  {
    experience_id: 1,
    company_name: 'BSIT Senior Capstone Project',
    company_website: 'https://github.com/kamatisss/bsit-capstone-system',
    role_title: 'BSIT Capstone Lead / Lead Full-Stack Developer',
    employment_type: 'Academic Project',
    start_date: '2025-08-01',
    end_date: null,
    is_current: true,
    responsibilities: [
      {
        responsibility_id: 101,
        headline: 'Full-Stack System Architecture & Team Leadership',
        detail_description: 'Spearheaded a team of 4 student developers to build an integrated web platform using Django REST Framework and React, designing modular backend services and interactive client views.',
        impact_metric: '100% on-time delivery & highest distinction',
        technologies_used: 'Django, React, PostgreSQL, REST APIs, Git',
        display_order: 1
      },
      {
        responsibility_id: 102,
        headline: 'Database Schema Design & Query Optimization',
        detail_description: 'Designed relational PostgreSQL schemas with normalized entities, foreign key constraints, and custom indexes to ensure sub-second analytical reporting.',
        impact_metric: '40% query performance improvement',
        technologies_used: 'PostgreSQL, SQL, Aiven Cloud DB, pgAdmin',
        display_order: 2
      },
      {
        responsibility_id: 103,
        headline: 'Real-Time Analytics & Visual Dashboards',
        detail_description: 'Built interactive analytics dashboards utilizing React and charting components, converting complex database aggregates into intuitive visual insights.',
        impact_metric: 'Instant report generation for stakeholders',
        technologies_used: 'React, Django, Python, Chart Components',
        display_order: 3
      }
    ]
  },
  {
    experience_id: 2,
    company_name: 'Tech Solutions & IT Services',
    company_website: 'https://github.com/kamatisss',
    role_title: 'IT / Web Development Intern',
    employment_type: 'Internship',
    start_date: '2025-01-15',
    end_date: '2025-05-30',
    is_current: false,
    responsibilities: [
      {
        responsibility_id: 201,
        headline: 'Frontend UI Maintenance & Responsive Bug Fixing',
        detail_description: 'Maintained and updated responsive web interfaces using React and modern CSS, diagnosing and resolving UI layout issues across desktop and mobile devices.',
        impact_metric: 'Resolved 30+ UI/UX tickets',
        technologies_used: 'React, JavaScript (ES6+), HTML5, CSS3, Vite',
        display_order: 1
      },
      {
        responsibility_id: 202,
        headline: 'SQL Query Optimization & Data Auditing',
        detail_description: 'Assisted senior engineers in reviewing database performance, identifying unindexed lookups, and writing optimized SQL queries for daily business reporting.',
        impact_metric: '25% faster report generation',
        technologies_used: 'PostgreSQL, SQL, REST APIs',
        display_order: 2
      }
    ]
  },
  {
    experience_id: 3,
    company_name: 'Academic & Freelance Computing Projects',
    company_website: 'https://github.com/kamatisss',
    role_title: 'Freelance / Academic Projects Developer',
    employment_type: 'Freelance / Academic',
    start_date: '2023-09-01',
    end_date: '2024-12-20',
    is_current: false,
    responsibilities: [
      {
        responsibility_id: 301,
        headline: 'Custom React Component Engineering',
        detail_description: 'Developed reusable, accessible React components and single-page web applications for student computing organizations and small client projects.',
        impact_metric: '5+ client apps delivered successfully',
        technologies_used: 'React, Node.js, Express, JavaScript (ES6+), CSS3',
        display_order: 1
      },
      {
        responsibility_id: 302,
        headline: 'Relational Database Schema Design',
        detail_description: 'Created normalized relational database schemas, defined entity relationships, and implemented CRUD REST APIs for university project assignments.',
        impact_metric: '100% data integrity across all schemas',
        technologies_used: 'PostgreSQL, Node.js, Express, REST APIs',
        display_order: 2
      }
    ]
  }
];

const ExperienceSection = ({ experiences = [] }) => {
  const displayExperiences = experiences && experiences.length > 0 ? experiences : DEFAULT_EXPERIENCES;
  const [expandedId, setExpandedId] = useState(displayExperiences[0]?.experience_id || null);

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <section id="experience" className="section-padding" style={{ position: 'relative' }}>
      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <div className="section-tag">
            <Briefcase size={14} />
            <span>Career Milestones</span>
          </div>
          <h2 className="section-title">
            Work Experience & <span className="gradient-text">Leadership</span>
          </h2>
          <p className="section-subtitle">
            Chronological overview of academic leadership, web development internship, and hands-on project milestones.
          </p>
        </div>

        {/* Timeline List */}
        <div style={{ maxWidth: '860px', margin: '0 auto', position: 'relative' }}>
          
          {/* Vertical Timeline Line */}
          <div
            style={{
              position: 'absolute',
              left: '24px',
              top: '20px',
              bottom: '20px',
              width: '2px',
              background: 'linear-gradient(to bottom, #6366f1, #06b6d4, rgba(255, 255, 255, 0.05))',
              display: 'none',
              '@media (minWidth: 640px)': { display: 'block' },
            }}
          />

          {displayExperiences.map((exp) => {
            const isExpanded = expandedId === exp.experience_id;
            const responsibilities = exp.responsibilities || [];

            return (
              <div
                key={exp.experience_id}
                style={{
                  position: 'relative',
                  paddingLeft: '0',
                  marginBottom: '28px',
                }}
              >
                {/* Timeline Dot */}
                <div
                  style={{
                    position: 'absolute',
                    left: '16px',
                    top: '24px',
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    background: exp.is_current ? 'var(--accent-primary)' : '#1e293b',
                    border: `3px solid ${exp.is_current ? '#06b6d4' : '#475569'}`,
                    zIndex: 2,
                    boxShadow: exp.is_current ? '0 0 12px rgba(6, 182, 212, 0.6)' : 'none',
                    display: 'none',
                    '@media (minWidth: 640px)': { display: 'block' },
                  }}
                />

                <div
                  className="glass-card"
                  style={{
                    padding: '28px',
                    marginLeft: '0',
                    transition: 'all 0.3s ease',
                  }}
                >
                  {/* Header Row */}
                  <div
                    onClick={() => toggleExpand(exp.experience_id)}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      cursor: 'pointer',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: '1.25rem', color: '#ffffff' }}>{exp.role_title}</h3>
                        {exp.is_current ? (
                          <span className="badge badge-emerald">
                            Current Role
                          </span>
                        ) : (
                          <span className="badge">
                            {exp.employment_type || 'Milestone'}
                          </span>
                        )}
                      </div>

                      <div style={{ fontSize: '0.95rem', color: 'var(--accent-cyan)', fontWeight: 600, marginTop: '4px' }}>
                        {exp.company_name}
                        {exp.company_website && (
                          <a
                            href={exp.company_website}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: 'inherit', marginLeft: '6px', opacity: 0.7 }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ExternalLink size={13} />
                          </a>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={14} />
                        <span>
                          {exp.start_date} — {exp.is_current ? 'Present' : exp.end_date}
                        </span>
                      </div>

                      <button
                        style={{
                          background: 'rgba(255, 255, 255, 0.05)',
                          border: 'none',
                          color: '#ffffff',
                          padding: '6px',
                          borderRadius: '50%',
                          cursor: 'pointer',
                        }}
                        aria-label={isExpanded ? 'Collapse details' : 'Expand details'}
                      >
                        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </button>
                    </div>
                  </div>

                  {/* Responsibilities Details (Collapsible) */}
                  {isExpanded && (
                    <div
                      style={{
                        marginTop: '24px',
                        paddingTop: '20px',
                        borderTop: '1px solid var(--border-subtle)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '20px',
                      }}
                    >
                      {responsibilities.map((resp) => (
                        <div key={resp.responsibility_id} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                          <div style={{ color: 'var(--accent-primary)', marginTop: '3px' }}>
                            <CheckCircle2 size={18} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.98rem', color: '#ffffff', marginBottom: '4px' }}>
                              {resp.headline}
                            </div>
                            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '8px' }}>
                              {resp.detail_description}
                            </p>

                            {/* Impact Metric & Tech Tags */}
                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
                              {resp.impact_metric && (
                                <span className="badge badge-primary" style={{ gap: '6px' }}>
                                  <Zap size={12} style={{ color: '#fbbf24' }} />
                                  <span>{resp.impact_metric}</span>
                                </span>
                              )}

                              {resp.technologies_used && (
                                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                  Tech: {resp.technologies_used}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}

                      {responsibilities.length === 0 && (
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                          Standard project development duties and full-stack software implementation.
                        </div>
                      )}
                    </div>
                  )}

                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ExperienceSection;
