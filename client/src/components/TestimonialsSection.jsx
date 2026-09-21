import { useState } from 'react';
import { MessageSquare, Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';

const TestimonialsSection = ({ testimonials = [] }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!testimonials || testimonials.length === 0) return null;

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % testimonials.length);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const current = testimonials[activeIndex];

  return (
    <section id="testimonials" className="section-padding" style={{ position: 'relative' }}>
      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <div className="section-tag">
            <MessageSquare size={14} />
            <span>Endorsements</span>
          </div>
          <h2 className="section-title">
            Adviser & Peer <span className="gradient-text">Testimonials</span>
          </h2>
          <p className="section-subtitle">
            Feedback from capstone advisers, internship supervisors, and academic project peers.
          </p>
        </div>

        {/* Carousel Container */}
        <div style={{ maxWidth: '820px', margin: '0 auto', position: 'relative' }}>
          
          <div
            className="glass-card"
            style={{
              padding: '44px 36px',
              position: 'relative',
              background: 'linear-gradient(145deg, rgba(20, 26, 42, 0.95), rgba(12, 16, 26, 0.95))',
            }}
          >
            {/* Watermark Quote Icon */}
            <Quote
              size={60}
              style={{
                position: 'absolute',
                top: '24px',
                right: '32px',
                color: 'rgba(99, 102, 241, 0.1)',
              }}
            />

            {/* Star Rating */}
            <div style={{ display: 'flex', gap: '4px', marginBottom: '24px' }}>
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={18}
                  style={{
                    color: i < (current.rating || 5) ? '#fbbf24' : '#334155',
                    fill: i < (current.rating || 5) ? '#fbbf24' : 'transparent',
                  }}
                />
              ))}
            </div>

            {/* Quote Body */}
            <p
              style={{
                fontSize: '1.15rem',
                color: '#e2e8f0',
                lineHeight: 1.8,
                fontStyle: 'italic',
                marginBottom: '32px',
                position: 'relative',
                zIndex: 2,
              }}
            >
              "{current.quote}"
            </p>

            {/* Author Footer */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <img
                  src={current.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                  alt={current.author_name}
                  style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '2px solid var(--accent-primary)',
                  }}
                />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.1rem', color: '#ffffff' }}>
                    {current.author_name}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)' }}>
                    {current.author_role} — <span style={{ color: 'var(--text-muted)' }}>{current.company_name}</span>
                  </div>
                </div>
              </div>

              {/* Carousel Controls */}
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={handlePrev}
                  className="btn btn-secondary"
                  style={{ padding: '10px', borderRadius: '50%' }}
                  title="Previous testimonial"
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={handleNext}
                  className="btn btn-secondary"
                  style={{ padding: '10px', borderRadius: '50%' }}
                  title="Next testimonial"
                  aria-label="Next testimonial"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </div>

          {/* Dots Indicator */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveIndex(idx)}
                style={{
                  width: activeIndex === idx ? '24px' : '8px',
                  height: '8px',
                  borderRadius: '4px',
                  background: activeIndex === idx ? 'var(--accent-primary)' : 'rgba(255, 255, 255, 0.15)',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                }}
                aria-label={`Go to testimonial ${idx + 1}`}
              />
            ))}
          </div>

        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
