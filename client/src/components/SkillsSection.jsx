import { useState } from 'react';
import { Code2, Server, Database, Cloud, ShieldCheck, Search, Star, Sparkles } from 'lucide-react';

const categoryIconMap = {
  'languages-frameworks': Code2,
  'databases-cloud': Database,
  'tools-analytics': Sparkles,
  frontend: Code2,
  backend: Server,
  databases: Database,
  devops: Cloud,
  architecture: ShieldCheck,
};

const DEFAULT_CATEGORIES = [
  { category_id: 1, category_name: 'Languages & Frameworks', category_slug: 'languages-frameworks' },
  { category_id: 2, category_name: 'Databases & Cloud', category_slug: 'databases-cloud' },
  { category_id: 3, category_name: 'Tools & Analytics', category_slug: 'tools-analytics' },
];

const DEFAULT_SKILLS = [
  // Languages & Frameworks
  { skill_id: 1, category_id: 1, skill_name: 'React', proficiency_level: 88, years_experience: 2.0, is_featured: true },
  { skill_id: 2, category_id: 1, skill_name: 'Node.js', proficiency_level: 85, years_experience: 2.0, is_featured: true },
  { skill_id: 3, category_id: 1, skill_name: 'Express', proficiency_level: 85, years_experience: 2.0, is_featured: false },
  { skill_id: 4, category_id: 1, skill_name: 'Django', proficiency_level: 86, years_experience: 2.0, is_featured: true },
  { skill_id: 5, category_id: 1, skill_name: 'Python', proficiency_level: 88, years_experience: 2.5, is_featured: true },
  { skill_id: 6, category_id: 1, skill_name: 'JavaScript (ES6+)', proficiency_level: 90, years_experience: 3.0, is_featured: true },
  { skill_id: 7, category_id: 1, skill_name: 'HTML5/CSS3', proficiency_level: 92, years_experience: 3.5, is_featured: false },

  // Databases & Cloud
  { skill_id: 8, category_id: 2, skill_name: 'PostgreSQL', proficiency_level: 88, years_experience: 2.0, is_featured: true },
  { skill_id: 9, category_id: 2, skill_name: 'Aiven Cloud DB', proficiency_level: 84, years_experience: 1.5, is_featured: false },
  { skill_id: 10, category_id: 2, skill_name: 'SQL', proficiency_level: 89, years_experience: 2.5, is_featured: true },
  { skill_id: 11, category_id: 2, skill_name: 'REST APIs', proficiency_level: 90, years_experience: 2.5, is_featured: true },

  // Tools & Analytics
  { skill_id: 12, category_id: 3, skill_name: 'Git/GitHub', proficiency_level: 88, years_experience: 3.0, is_featured: true },
  { skill_id: 13, category_id: 3, skill_name: 'Vite', proficiency_level: 86, years_experience: 2.0, is_featured: false },
  { skill_id: 14, category_id: 3, skill_name: 'VS Code', proficiency_level: 92, years_experience: 3.5, is_featured: false },
  { skill_id: 15, category_id: 3, skill_name: 'Data Analysis & Visualization', proficiency_level: 85, years_experience: 2.0, is_featured: true },
];

const SkillsSection = ({ categories = [], skills = [] }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const displayCategories = categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES;
  const displaySkills = skills && skills.length > 0 ? skills : DEFAULT_SKILLS;

  const filteredSkills = displaySkills.filter((skill) => {
    const matchesCategory =
      selectedCategory === 'all' ||
      displayCategories.find((c) => c.category_id === skill.category_id)?.category_slug === selectedCategory;
    const matchesSearch = skill.skill_name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="skills" className="section-padding" style={{ position: 'relative' }}>
      <div className="container">
        {/* Header */}
        <div className="section-header">
          <div className="section-tag">
            <Sparkles size={14} />
            <span>Interactive Skills Dashboard</span>
          </div>
          <h2 className="section-title">
            Technical Expertise & <span className="gradient-text">Proficiency</span>
          </h2>
          <p className="section-subtitle">
            Categorized technical stack with verified proficiency levels across full-stack web development and data analytics.
          </p>
        </div>

        {/* Filters Bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            marginBottom: '40px',
          }}
        >
          {/* Category Tabs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <button
              onClick={() => setSelectedCategory('all')}
              className={`btn ${selectedCategory === 'all' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '8px 18px', fontSize: '0.85rem' }}
            >
              All Skills ({displaySkills.length})
            </button>
            {displayCategories.map((cat) => {
              const IconComp = categoryIconMap[cat.category_slug] || Code2;
              const isSelected = selectedCategory === cat.category_slug;
              return (
                <button
                  key={cat.category_id}
                  onClick={() => setSelectedCategory(cat.category_slug)}
                  className={`btn ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '8px 18px', fontSize: '0.85rem', gap: '8px' }}
                >
                  <IconComp size={15} />
                  <span>{cat.category_name}</span>
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div style={{ position: 'relative', width: '260px' }}>
            <Search
              size={16}
              style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
            />
            <input
              type="text"
              placeholder="Search skill (e.g. Django, React)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px 10px 40px',
                background: 'var(--bg-input)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-full)',
                color: '#ffffff',
                fontSize: '0.88rem',
                outline: 'none',
              }}
            />
          </div>
        </div>

        {/* Skills Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          {filteredSkills.map((skill) => {
            const cat = displayCategories.find((c) => c.category_id === skill.category_id);
            const IconComp = categoryIconMap[cat?.category_slug] || Code2;

            return (
              <div
                key={skill.skill_id}
                className="glass-card"
                style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '12px',
                        background: 'rgba(99, 102, 241, 0.1)',
                        border: '1px solid rgba(99, 102, 241, 0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      <IconComp size={20} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#ffffff' }}>
                        {skill.skill_name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {cat?.category_name || 'Technology'}
                      </div>
                    </div>
                  </div>

                  {skill.is_featured && (
                    <span className="badge badge-primary" title="Core Primary Skill">
                      <Star size={12} style={{ fill: '#a5b4fc' }} />
                      <span>Featured</span>
                    </span>
                  )}
                </div>

                {/* Progress Bar & Exp */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Proficiency</span>
                    <span style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>{skill.proficiency_level}%</span>
                  </div>

                  {/* Progress Meter Bar */}
                  <div
                    style={{
                      height: '8px',
                      width: '100%',
                      background: 'rgba(255, 255, 255, 0.06)',
                      borderRadius: '4px',
                      overflow: 'hidden',
                      position: 'relative',
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: `${skill.proficiency_level}%`,
                        background: 'linear-gradient(90deg, #6366f1, #06b6d4)',
                        borderRadius: '4px',
                        transition: 'width 1s cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <span>Experience:</span>
                  <span style={{ color: '#ffffff', fontWeight: 600 }}>{skill.years_experience} Yrs</span>
                </div>
              </div>
            );
          })}
        </div>

        {filteredSkills.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            No skills matched your search filter "{searchQuery}".
          </div>
        )}
      </div>
    </section>
  );
};

export default SkillsSection;
