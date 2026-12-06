import { useState, useEffect } from 'react';
import { api } from './services/api';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ProjectsSection from './components/ProjectsSection';
import SkillsSection from './components/SkillsSection';
import ExperienceSection from './components/ExperienceSection';
import CertificationsSection from './components/CertificationsSection';
import TestimonialsSection from './components/TestimonialsSection';
import BlogSection from './components/BlogSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import { Loader2, AlertCircle, RefreshCw, Terminal } from 'lucide-react';

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const [dbStatus, setDbStatus] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadInitialData = async () => {
      try {
        const response = await api.getPortfolioSummary();
        if (isMounted) {
          if (response.success && response.data) {
            setData(response.data);
            setDbStatus(true);
          } else {
            throw new Error('Invalid data structure received from API');
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error('Failed to load portfolio:', err);
          setError(
            err.message || 'Failed to connect to backend Express server. Please verify the API connection.'
          );
          setDbStatus(false);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadInitialData();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleRetry = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getPortfolioSummary();
      if (response.success && response.data) {
        setData(response.data);
        setDbStatus(true);
      } else {
        throw new Error('Invalid data structure received from API');
      }
    } catch (err) {
      setError(
        err.message || 'Failed to connect to backend Express server. Please verify the API connection.'
      );
      setDbStatus(false);
    } finally {
      setLoading(false);
    }
  };

  const handleReseedDatabase = async () => {
    setSeeding(true);
    try {
      await api.seedDatabase(true);
      const response = await api.getPortfolioSummary();
      if (response.success && response.data) {
        setData(response.data);
        setDbStatus(true);
      }
    } catch (err) {
      alert(`Seeding error: ${err.message}`);
    } finally {
      setSeeding(false);
    }
  };

  if (loading && !data) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-dark)',
          color: '#ffffff',
          gap: '20px',
        }}
      >
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 25px rgba(99, 102, 241, 0.5)',
          }}
        >
          <Terminal size={28} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
          <Loader2 size={22} className="spin-icon" />
          <span>Connecting to Node.js & Supabase PostgreSQL...</span>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Sticky Header Navbar */}
      <Navbar
        onSeed={handleReseedDatabase}
        seeding={seeding}
        dbStatus={dbStatus}
        user={data?.user}
      />

      {/* Backend Disconnection Banner */}
      {error && (
        <div
          style={{
            marginTop: '80px',
            background: 'rgba(239, 68, 68, 0.15)',
            borderBottom: '1px solid rgba(239, 68, 68, 0.3)',
            padding: '14px 24px',
            color: '#f87171',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            fontSize: '0.9rem',
          }}
        >
          <AlertCircle size={18} />
          <span>Backend Notice: {error}</span>
          <button
            onClick={handleRetry}
            className="btn btn-secondary"
            style={{ padding: '4px 12px', fontSize: '0.78rem' }}
          >
            <RefreshCw size={13} /> Retry Connection
          </button>
        </div>
      )}

      {/* Main Page Layout */}
      <main style={{ flex: 1 }}>
        <HeroSection user={data?.user} />
        <ProjectsSection projects={data?.projects || []} />
        <SkillsSection categories={data?.categories || []} skills={data?.skills || []} />
        <ExperienceSection experiences={data?.experiences || []} />
        <CertificationsSection certifications={data?.certifications || []} />
        <TestimonialsSection testimonials={data?.testimonials || []} />
        <BlogSection posts={data?.blog_posts || []} authorName={data?.user?.full_name} />
        <ContactSection user={data?.user} />
      </main>

      {/* Footer */}
      <Footer user={data?.user} dbStatus={dbStatus} />

    </div>
  );
}

export default App;
