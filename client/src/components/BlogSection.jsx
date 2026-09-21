import { useState } from 'react';
import { BookOpen, Clock, Calendar, ArrowRight, X } from 'lucide-react';

const BlogSection = ({ posts = [], authorName = 'Harry Golde Amante' }) => {
  const [activeArticle, setActiveArticle] = useState(null);

  return (
    <section id="blog" className="section-padding" style={{ position: 'relative' }}>
      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <div className="section-tag">
            <BookOpen size={14} />
            <span>Technical Insights</span>
          </div>
          <h2 className="section-title">
            Articles & <span className="gradient-text">Project Learnings</span>
          </h2>
          <p className="section-subtitle">
            Technical write-ups, capstone project reflections, and guides on Django, React, and SQL data analytics.
          </p>
        </div>

        {/* Articles Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '28px' }}>
          {posts.map((post) => (
            <div
              key={post.post_id}
              className="glass-card"
              style={{
                padding: '28px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
              onClick={() => setActiveArticle(post)}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={13} /> {post.published_at ? new Date(post.published_at).toLocaleDateString() : 'Recent'}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={13} /> {post.read_time_minutes || 4} min read
                  </span>
                </div>

                <h3 style={{ fontSize: '1.2rem', color: '#ffffff', marginBottom: '14px', lineHeight: 1.4 }}>
                  {post.title}
                </h3>

                <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '24px' }}>
                  {post.content ? post.content.substring(0, 140) + '...' : ''}
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  Read Article <ArrowRight size={14} />
                </span>
                <span className="badge badge-primary">Web & Data</span>
              </div>
            </div>
          ))}
        </div>

        {/* Article Reader Modal */}
        {activeArticle && (
          <div className="modal-overlay" onClick={() => setActiveArticle(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '850px' }}>
              
              {/* Header */}
              <div
                style={{
                  padding: '24px 32px',
                  borderBottom: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: '#131828',
                }}
              >
                <div>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    <span>By {authorName}</span>
                    <span>• {activeArticle.read_time_minutes} min read</span>
                  </div>
                  <h3 style={{ fontSize: '1.35rem', color: '#ffffff' }}>{activeArticle.title}</h3>
                </div>

                <button
                  onClick={() => setActiveArticle(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    padding: '6px',
                  }}
                  aria-label="Close article modal"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Body Content */}
              <div style={{ padding: '36px', lineHeight: 1.8, color: '#e2e8f0', fontSize: '1.02rem', whiteSpace: 'pre-line' }}>
                {activeArticle.content}
              </div>

            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default BlogSection;
