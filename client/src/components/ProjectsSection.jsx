import { useState } from 'react';
import { Layers, ExternalLink, Code2, Clock, Calendar, X, Copy, Check, Eye } from 'lucide-react';
import { GithubIcon } from './Icons';

const DEFAULT_PROJECTS = [
  {
    project_id: 1,
    title: 'Capstone Web Application',
    slug: 'capstone-web-application',
    summary: 'Full-stack academic capstone web application built with Django, PostgreSQL, and React for operational management and data analytics.',
    full_description: 'Engineered as the culminating 4th-year BSIT capstone project. Features a secure Django REST Framework backend handling business logic and authentication, paired with a dynamic React frontend for visualizing key metrics. Implemented a normalized PostgreSQL database hosted on cloud infrastructure with optimized SQL queries, providing sub-second analytical reporting and exportable data summaries.',
    featured_image_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
    is_featured: true,
    details: {
      live_demo_url: 'https://capstone-preview.example.com',
      repository_url: 'https://github.com/kamatisss/bsit-capstone-system',
      architecture_diagram_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1000&q=80',
      client_name: 'BSIT Capstone Defense Committee',
      completion_date: '2025-12-15',
      total_hours_spent: 180,
      status: 'Completed'
    },
    skills: [
      {
        project_skill_id: 1,
        skill_name: 'Django',
        usage_role: 'Backend REST API',
        code_snippet: `from rest_framework import viewsets, permissions
from rest_framework.response import Response
from .models import CapstoneRecord
from .serializers import CapstoneSerializer

class CapstoneViewSet(viewsets.ModelViewSet):
    queryset = CapstoneRecord.objects.all().order_by('-created_at')
    serializer_class = CapstoneSerializer
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        records = self.get_queryset()
        serializer = self.get_serializer(records, many=True)
        return Response({'status': 'success', 'data': serializer.data})`
      },
      {
        project_skill_id: 2,
        skill_name: 'React',
        usage_role: 'Interactive Analytics UI',
        code_snippet: `import React, { useState, useEffect } from 'react';
import axios from 'axios';

export const AnalyticsDashboard = () => {
  const [metrics, setMetrics] = useState([]);

  useEffect(() => {
    axios.get('/api/analytics/summary/')
      .then(res => setMetrics(res.data.data))
      .catch(err => console.error('Error fetching analytics:', err));
  }, []);

  return (
    <div className="analytics-grid">
      {metrics.map(m => (
        <div key={m.id} className="metric-card">{m.label}: {m.value}</div>
      ))}
    </div>
  );
};`
      },
      {
        project_skill_id: 3,
        skill_name: 'PostgreSQL',
        usage_role: 'Relational Database',
        code_snippet: `CREATE TABLE capstone_records (
    record_id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    metric_value NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX idx_capstone_cat ON capstone_records(category);`
      }
    ]
  },
  {
    project_id: 2,
    title: 'Full-Stack Online Portfolio',
    slug: 'full-stack-online-portfolio',
    summary: 'Developer portfolio powered by a Node.js/Express REST API, React + Vite frontend, and Aiven Cloud PostgreSQL database.',
    full_description: 'Built to demonstrate full-stack mastery across modern web technologies. Features a 12-table relational database on Aiven Cloud PostgreSQL, RESTful CRUD endpoints in Express, interactive skill filters, contact form persistence with IP auditing, and a responsive component architecture with Vite and React.',
    featured_image_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
    is_featured: true,
    details: {
      live_demo_url: '#',
      repository_url: 'https://github.com/kamatisss/portfolio-project',
      architecture_diagram_url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1000&q=80',
      client_name: 'Personal / Academic Portfolio',
      completion_date: '2026-02-20',
      total_hours_spent: 95,
      status: 'Completed'
    },
    skills: [
      {
        project_skill_id: 4,
        skill_name: 'Node.js',
        usage_role: 'REST API & Express',
        code_snippet: `const express = require('express');
const { query } = require('./db');
const router = express.Router();

router.get('/portfolio/summary', async (req, res) => {
  try {
    const user = await query('SELECT * FROM users LIMIT 1');
    const projects = await query('SELECT * FROM projects ORDER BY is_featured DESC');
    res.json({ success: true, data: { user: user.rows[0], projects: projects.rows } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});`
      },
      {
        project_skill_id: 5,
        skill_name: 'React',
        usage_role: 'Component Architecture',
        code_snippet: `import React, { useState, useEffect } from 'react';
import { api } from './services/api';

function PortfolioApp() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.getPortfolioSummary()
      .then(res => setData(res.data))
      .catch(err => console.error('Failed to load portfolio:', err));
  }, []);

  return <MainLayout data={data} />;
}`
      },
      {
        project_skill_id: 6,
        skill_name: 'PostgreSQL',
        usage_role: 'Aiven Cloud Relational DB',
        code_snippet: `const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.PGHOST,
  port: parseInt(process.env.PGPORT, 10),
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
  ssl: { rejectUnauthorized: false },
});`
      }
    ]
  },
  {
    project_id: 3,
    title: 'Data Analytics Dashboard / SQL Analysis Project',
    slug: 'data-analytics-dashboard-sql-project',
    summary: 'Platform for querying datasets, calculating statistical aggregations with SQL, and visualizing metrics with Python/Django & React.',
    full_description: 'Engineered an analytical reporting dashboard that aggregates and interprets structured datasets using Python and PostgreSQL. Features custom SQL analytical queries (GROUP BY, window functions, and multi-table joins), automated statistical summarization via Python, and interactive chart components built in React for visual trend breakdown and metric exports.',
    featured_image_url: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80',
    is_featured: true,
    details: {
      live_demo_url: 'https://data-analytics-preview.example.com',
      repository_url: 'https://github.com/kamatisss/sql-data-analytics-dashboard',
      architecture_diagram_url: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=1000&q=80',
      client_name: 'Data Analytics Academic Project',
      completion_date: '2025-10-30',
      total_hours_spent: 110,
      status: 'Completed'
    },
    skills: [
      {
        project_skill_id: 7,
        skill_name: 'Python',
        usage_role: 'Data Aggregation & Stats',
        code_snippet: `import pandas as pd
import psycopg2

def analyze_dataset_trends(connection):
    query = """
        SELECT DATE_TRUNC('month', created_at) AS month, 
               COUNT(*) AS total_transactions, 
               AVG(metric_value) AS avg_value
        FROM capstone_records
        GROUP BY 1 ORDER BY 1 ASC;
    """
    df = pd.read_sql(query, connection)
    return df.describe().to_dict()`
      },
      {
        project_skill_id: 8,
        skill_name: 'SQL',
        usage_role: 'Complex Aggregations & Joins',
        code_snippet: `SELECT 
    c.category_name,
    COUNT(p.project_id) AS total_projects,
    ROUND(AVG(s.proficiency_level), 1) AS avg_proficiency
FROM categories c
LEFT JOIN skills s ON c.category_id = s.category_id
GROUP BY c.category_name
ORDER BY avg_proficiency DESC;`
      },
      {
        project_skill_id: 9,
        skill_name: 'React',
        usage_role: 'Visual Chart Components',
        code_snippet: `import React from 'react';

export const ProgressBar = ({ label, percentage }) => (
  <div className="metric-row">
    <span>{label}</span>
    <div className="bar-track">
      <div className="bar-fill" style={{ width: \`\${percentage}%\` }} />
    </div>
  </div>
);`
      }
    ]
  }
];

const ProjectsSection = ({ projects = [] }) => {
  const [filter, setFilter] = useState('all');
  const [activeModalProject, setActiveModalProject] = useState(null);
  const [activeSnippetIdx, setActiveSnippetIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const displayProjects = projects && projects.length > 0 ? projects : DEFAULT_PROJECTS;

  const displayedProjects = filter === 'featured'
    ? displayProjects.filter((p) => p.is_featured)
    : displayProjects;

  const handleCopySnippet = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="projects" className="section-padding" style={{ position: 'relative' }}>
      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <div className="section-tag">
            <Layers size={14} />
            <span>Academic & Full-Stack Projects</span>
          </div>
          <h2 className="section-title">
            Featured <span className="gradient-text">Web & Analytics Projects</span>
          </h2>
          <p className="section-subtitle">
            Hands-on web applications, capstone projects, and data dashboards built with Django, React, Node.js, and PostgreSQL.
          </p>
        </div>

        {/* Filter Toggle */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '44px' }}>
          <button
            onClick={() => setFilter('all')}
            className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '8px 20px', fontSize: '0.88rem' }}
          >
            All Projects ({displayProjects.length})
          </button>
          <button
            onClick={() => setFilter('featured')}
            className={`btn ${filter === 'featured' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '8px 20px', fontSize: '0.88rem' }}
          >
            Featured Only ({displayProjects.filter((p) => p.is_featured).length})
          </button>
        </div>

        {/* Projects Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '28px' }}>
          {displayedProjects.map((project) => {
            const details = project.details || {};
            const skills = project.skills || [];

            return (
              <div
                key={project.project_id}
                className="glass-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                  cursor: 'pointer',
                }}
                onClick={() => {
                  setActiveModalProject(project);
                  setActiveSnippetIdx(0);
                }}
              >
                {/* Image Cover */}
                <div style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
                  <img
                    src={project.featured_image_url}
                    alt={project.title}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transition: 'transform 0.4s ease',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(to top, #121621 0%, transparent 80%)',
                    }}
                  />
                  {project.is_featured && (
                    <span
                      className="badge badge-primary"
                      style={{ position: 'absolute', top: '16px', right: '16px', backdropFilter: 'blur(8px)' }}
                    >
                      Featured
                    </span>
                  )}
                </div>

                {/* Card Body */}
                <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '10px', color: '#ffffff' }}>
                      {project.title}
                    </h3>
                    <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginBottom: '20px', lineHeight: 1.6 }}>
                      {project.summary}
                    </p>
                  </div>

                  {/* Skills Badges */}
                  <div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '20px' }}>
                      {skills.slice(0, 4).map((sk) => (
                        <span key={sk.project_skill_id || sk.skill_name} className="badge">
                          {sk.skill_name || 'Tech'}
                        </span>
                      ))}
                      {skills.length > 4 && (
                        <span className="badge">+{skills.length - 4} more</span>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
                      <span style={{ fontSize: '0.82rem', color: 'var(--accent-cyan)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Eye size={14} /> View Details & Code
                      </span>

                      <div style={{ display: 'flex', gap: '10px' }} onClick={(e) => e.stopPropagation()}>
                        {details.repository_url && (
                          <a
                            href={details.repository_url}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: 'var(--text-secondary)', transition: 'color 0.2s' }}
                            title="Repository"
                          >
                            <GithubIcon size={18} />
                          </a>
                        )}
                        {details.live_demo_url && (
                          <a
                            href={details.live_demo_url}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: 'var(--text-secondary)', transition: 'color 0.2s' }}
                            title="Live Demo"
                          >
                            <ExternalLink size={18} />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Detailed Modal Drawer */}
        {activeModalProject && (
          <div className="modal-overlay" onClick={() => setActiveModalProject(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              
              {/* Modal Header */}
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
                  <h3 style={{ fontSize: '1.4rem', color: '#ffffff' }}>{activeModalProject.title}</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Context: {activeModalProject.details?.client_name || 'Academic Project'} | Status: {activeModalProject.details?.status || 'Completed'}
                  </div>
                </div>

                <button
                  onClick={() => setActiveModalProject(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    padding: '6px',
                    borderRadius: '50%',
                  }}
                  aria-label="Close modal"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Modal Body */}
              <div style={{ padding: '32px' }}>
                
                {/* Links & Details Bar */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    padding: '16px 20px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    marginBottom: '24px',
                  }}
                >
                  <div style={{ display: 'flex', gap: '24px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {activeModalProject.details?.completion_date && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={15} /> Completed: {activeModalProject.details.completion_date}
                      </span>
                    )}
                    {activeModalProject.details?.total_hours_spent && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Clock size={15} /> Hours Invested: {activeModalProject.details.total_hours_spent} hrs
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    {activeModalProject.details?.repository_url && (
                      <a
                        href={activeModalProject.details.repository_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-secondary"
                        style={{ padding: '8px 16px', fontSize: '0.82rem' }}
                      >
                        <GithubIcon size={15} /> Code Repo
                      </a>
                    )}
                    {activeModalProject.details?.live_demo_url && (
                      <a
                        href={activeModalProject.details.live_demo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-primary"
                        style={{ padding: '8px 16px', fontSize: '0.82rem' }}
                      >
                        <ExternalLink size={15} /> Live Preview
                      </a>
                    )}
                  </div>
                </div>

                {/* Description */}
                <h4 style={{ fontSize: '1.1rem', marginBottom: '10px', color: '#a5b4fc' }}>Overview & Technical Details</h4>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '28px' }}>
                  {activeModalProject.full_description || activeModalProject.summary}
                </p>

                {/* Architecture Diagram */}
                {activeModalProject.details?.architecture_diagram_url && (
                  <div style={{ marginBottom: '32px' }}>
                    <h4 style={{ fontSize: '1.1rem', marginBottom: '12px', color: '#a5b4fc' }}>Project Architecture / Preview</h4>
                    <div
                      style={{
                        borderRadius: 'var(--radius-md)',
                        overflow: 'hidden',
                        border: '1px solid var(--border-subtle)',
                        maxHeight: '320px',
                      }}
                    >
                      <img
                        src={activeModalProject.details.architecture_diagram_url}
                        alt="Project Diagram"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  </div>
                )}

                {/* Code Snippets Section */}
                {activeModalProject.skills && activeModalProject.skills.length > 0 && (
                  <div>
                    <h4 style={{ fontSize: '1.1rem', marginBottom: '12px', color: '#a5b4fc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Code2 size={18} /> Implementation Snippets
                    </h4>

                    {/* Snippet Tabs */}
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', overflowX: 'auto', paddingBottom: '4px' }}>
                      {activeModalProject.skills.map((sk, idx) => (
                        <button
                          key={sk.project_skill_id || idx}
                          onClick={() => setActiveSnippetIdx(idx)}
                          style={{
                            background: activeSnippetIdx === idx ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                            border: `1px solid ${activeSnippetIdx === idx ? '#6366f1' : 'var(--border-subtle)'}`,
                            color: activeSnippetIdx === idx ? '#ffffff' : 'var(--text-secondary)',
                            padding: '6px 14px',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {sk.skill_name || 'Snippet'} ({sk.usage_role || 'Component'})
                        </button>
                      ))}
                    </div>

                    {/* Active Snippet Code Block */}
                    {activeModalProject.skills[activeSnippetIdx]?.code_snippet && (
                      <div
                        style={{
                          background: '#090d16',
                          borderRadius: '12px',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '10px 16px',
                            background: 'rgba(255, 255, 255, 0.03)',
                            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                          }}
                        >
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                            Role: {activeModalProject.skills[activeSnippetIdx].usage_role}
                          </span>
                          <button
                            onClick={() => handleCopySnippet(activeModalProject.skills[activeSnippetIdx].code_snippet)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: copied ? '#34d399' : 'var(--text-secondary)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              fontSize: '0.8rem',
                            }}
                          >
                            {copied ? <Check size={14} /> : <Copy size={14} />}
                            <span>{copied ? 'Copied!' : 'Copy Code'}</span>
                          </button>
                        </div>

                        <pre
                          style={{
                            padding: '18px',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.84rem',
                            lineHeight: 1.7,
                            color: '#e2e8f0',
                            overflowX: 'auto',
                            margin: 0,
                          }}
                        >
                          {activeModalProject.skills[activeSnippetIdx].code_snippet}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProjectsSection;
