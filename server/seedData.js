const { pool } = require('./db');

async function seedDatabase(force = false) {
  const client = await pool.connect();
  try {
    // Check if users exist
    const userCheck = await client.query('SELECT COUNT(*) FROM users');
    if (parseInt(userCheck.rows[0].count, 10) > 0 && !force) {
      console.log('Database already contains data. Skipping initial seeding.');
      return false;
    }

    if (force) {
      console.log('Force parameter set. Truncating existing table data...');
      await client.query(`
        TRUNCATE users, categories, skills, projects, project_details, 
                 project_skills, experiences, experience_responsibilities, 
                 certifications, testimonials, blog_posts, contact_messages 
        RESTART IDENTITY CASCADE
      `);
    }

    await client.query('BEGIN');

    // 1. Insert User: Harry Golde Amante (4th-year BSIT student)
    const userRes = await client.query(`
      INSERT INTO users (full_name, professional_title, bio, email, phone_number, github_profile, linkedin_profile)
      VALUES (
        'Harry Golde Amante',
        'Junior Full-Stack Web Dev & Data Analyst',
        '4th-year BSIT student specializing in web development and data analytics. Hands-on experience building full-stack apps with Django, React, Node.js, and PostgreSQL.',
        'harryamante5@gmail.com',
        '+63 912 345 6789',
        'https://github.com/kamatisss',
        'https://linkedin.com/in/harryamante'
      )
      RETURNING user_id
    `);
    const userId = userRes.rows[0].user_id;

    // 2. Insert Categories: Languages & Frameworks, Databases & Cloud, Tools & Analytics
    const catQueries = [
      {
        name: 'Languages & Frameworks',
        slug: 'languages-frameworks',
        desc: 'Core programming languages and full-stack web frameworks used for building scalable applications.',
        icon: 'Code2',
        order: 1
      },
      {
        name: 'Databases & Cloud',
        slug: 'databases-cloud',
        desc: 'Relational database design, cloud-hosted PostgreSQL instances, SQL querying, and REST APIs.',
        icon: 'Database',
        order: 2
      },
      {
        name: 'Tools & Analytics',
        slug: 'tools-analytics',
        desc: 'Developer workflow tooling, version control systems, modern build tools, and exploratory data analytics.',
        icon: 'Sparkles',
        order: 3
      }
    ];

    const categoryIds = {};
    for (const cat of catQueries) {
      const res = await client.query(`
        INSERT INTO categories (category_name, category_slug, description, icon_class, display_order, is_active)
        VALUES ($1, $2, $3, $4, $5, true)
        RETURNING category_id, category_slug
      `, [cat.name, cat.slug, cat.desc, cat.icon, cat.order]);
      categoryIds[cat.slug] = res.rows[0].category_id;
    }

    // 3. Insert Skills (Realistic 4th-year BSIT student levels: 1.5 - 3.5 yrs)
    const skillsData = [
      // Languages & Frameworks
      { cat: 'languages-frameworks', name: 'React', level: 88, exp: 2.0, featured: true },
      { cat: 'languages-frameworks', name: 'Node.js', level: 85, exp: 2.0, featured: true },
      { cat: 'languages-frameworks', name: 'Express', level: 85, exp: 2.0, featured: false },
      { cat: 'languages-frameworks', name: 'Django', level: 86, exp: 2.0, featured: true },
      { cat: 'languages-frameworks', name: 'Python', level: 88, exp: 2.5, featured: true },
      { cat: 'languages-frameworks', name: 'JavaScript (ES6+)', level: 90, exp: 3.0, featured: true },
      { cat: 'languages-frameworks', name: 'HTML5/CSS3', level: 92, exp: 3.5, featured: false },

      // Databases & Cloud
      { cat: 'databases-cloud', name: 'PostgreSQL', level: 88, exp: 2.0, featured: true },
      { cat: 'databases-cloud', name: 'Aiven Cloud DB', level: 84, exp: 1.5, featured: false },
      { cat: 'databases-cloud', name: 'SQL', level: 89, exp: 2.5, featured: true },
      { cat: 'databases-cloud', name: 'REST APIs', level: 90, exp: 2.5, featured: true },

      // Tools & Analytics
      { cat: 'tools-analytics', name: 'Git/GitHub', level: 88, exp: 3.0, featured: true },
      { cat: 'tools-analytics', name: 'Vite', level: 86, exp: 2.0, featured: false },
      { cat: 'tools-analytics', name: 'VS Code', level: 92, exp: 3.5, featured: false },
      { cat: 'tools-analytics', name: 'Data Analysis & Visualization', level: 85, exp: 2.0, featured: true }
    ];

    const skillIdsMap = {};
    for (const s of skillsData) {
      const catId = categoryIds[s.cat];
      const res = await client.query(`
        INSERT INTO skills (category_id, skill_name, proficiency_level, years_experience, is_featured)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING skill_id, skill_name
      `, [catId, s.name, s.level, s.exp, s.featured]);
      skillIdsMap[s.name] = res.rows[0].skill_id;
    }

    // 4. Insert Projects (Student-to-Junior milestones)
    const projectsData = [
      {
        title: 'Capstone Web Application',
        slug: 'capstone-web-application',
        summary: 'Full-stack academic capstone web application built with Django, PostgreSQL, and React for operational management and data analytics.',
        description: 'Engineered as the culminating 4th-year BSIT capstone project. Features a secure Django REST Framework backend handling business logic and authentication, paired with a dynamic React frontend for visualizing key metrics. Implemented a normalized PostgreSQL database hosted on cloud infrastructure with optimized SQL queries, providing sub-second analytical reporting and exportable data summaries.',
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
        featured: true,
        details: {
          demo: 'https://capstone-preview.example.com',
          repo: 'https://github.com/kamatisss/bsit-capstone-system',
          diagram: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1000&q=80',
          client: 'BSIT Capstone Defense Committee',
          completion: '2025-12-15',
          hours: 180,
          status: 'Completed'
        },
        skills: [
          {
            skillName: 'Django',
            role: 'Backend REST API',
            primary: true,
            snippet: `from rest_framework import viewsets, permissions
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
            skillName: 'React',
            role: 'Interactive Analytics UI',
            primary: false,
            snippet: `import React, { useState, useEffect } from 'react';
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
            skillName: 'PostgreSQL',
            role: 'Relational Database & Models',
            primary: false,
            snippet: `CREATE TABLE capstone_records (
    record_id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    metric_value NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX idx_capstone_cat ON capstone_records(category);`
          },
          {
            skillName: 'Python',
            role: 'Core Backend Logic',
            primary: false,
            snippet: `def calculate_completion_rate(tasks_queryset):
    total = tasks_queryset.count()
    if total == 0:
        return 0.0
    completed = tasks_queryset.filter(status='COMPLETED').count()
    return round((completed / total) * 100, 2)`
          }
        ]
      },
      {
        title: 'Full-Stack Online Portfolio',
        slug: 'full-stack-online-portfolio',
        summary: 'Developer portfolio powered by a Node.js/Express REST API, React + Vite frontend, and Aiven Cloud PostgreSQL database.',
        description: 'Built to demonstrate full-stack mastery across modern web technologies. Features a 12-table relational database on Aiven Cloud PostgreSQL, RESTful CRUD endpoints in Express, interactive skill filters, contact form persistence with IP auditing, and a responsive component architecture with Vite and React.',
        image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
        featured: true,
        details: {
          demo: process.env.CLIENT_URL || '#',
          repo: 'https://github.com/kamatisss/portfolio-project',
          diagram: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1000&q=80',
          client: 'Personal / Academic Portfolio',
          completion: '2026-02-20',
          hours: 95,
          status: 'Completed'
        },
        skills: [
          {
            skillName: 'Node.js',
            role: 'REST API & Express Runtimes',
            primary: true,
            snippet: `const express = require('express');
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
            skillName: 'React',
            role: 'Component Architecture & State',
            primary: false,
            snippet: `import React, { useState, useEffect } from 'react';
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
            skillName: 'PostgreSQL',
            role: 'Aiven Cloud Relational DB',
            primary: false,
            snippet: `const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.PGHOST,
  port: parseInt(process.env.PGPORT, 10),
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
  ssl: { rejectUnauthorized: false },
});`
          },
          {
            skillName: 'Vite',
            role: 'Build Tooling & Fast Refresh',
            primary: false,
            snippet: `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, open: true }
});`
          }
        ]
      },
      {
        title: 'Data Analytics Dashboard / SQL Analysis Project',
        slug: 'data-analytics-dashboard-sql-project',
        summary: 'Platform for querying datasets, calculating statistical aggregations with SQL, and visualizing metrics with Python/Django & React.',
        description: 'Engineered an analytical reporting dashboard that aggregates and interprets structured datasets using Python and PostgreSQL. Features custom SQL analytical queries (GROUP BY, window functions, and multi-table joins), automated statistical summarization via Python, and interactive chart components built in React for visual trend breakdown and metric exports.',
        image: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80',
        featured: true,
        details: {
          demo: 'https://data-analytics-preview.example.com',
          repo: 'https://github.com/kamatisss/sql-data-analytics-dashboard',
          diagram: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=1000&q=80',
          client: 'Data Analytics Coursework',
          completion: '2025-10-30',
          hours: 110,
          status: 'Completed'
        },
        skills: [
          {
            skillName: 'Python',
            role: 'Data Analysis & Aggregation',
            primary: true,
            snippet: `import pandas as pd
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
            skillName: 'SQL',
            role: 'Complex Aggregation & Joins',
            primary: false,
            snippet: `SELECT 
    c.category_name,
    COUNT(p.project_id) AS total_projects,
    ROUND(AVG(s.proficiency_level), 1) AS avg_proficiency
FROM categories c
LEFT JOIN skills s ON c.category_id = s.category_id
GROUP BY c.category_name
ORDER BY avg_proficiency DESC;`
          },
          {
            skillName: 'PostgreSQL',
            role: 'Data Store & Indexing',
            primary: false,
            snippet: `SELECT s.skill_name, c.category_name, s.proficiency_level 
FROM skills s
JOIN categories c ON s.category_id = c.category_id
WHERE s.is_featured = true
ORDER BY s.proficiency_level DESC;`
          },
          {
            skillName: 'React',
            role: 'Data Visualization & Charts',
            primary: false,
            snippet: `import React from 'react';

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

    for (const p of projectsData) {
      const pRes = await client.query(`
        INSERT INTO projects (user_id, title, slug, summary, full_description, featured_image_url, is_featured)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING project_id
      `, [userId, p.title, p.slug, p.summary, p.description, p.image, p.featured]);
      const projectId = pRes.rows[0].project_id;

      // Insert project details
      if (p.details) {
        await client.query(`
          INSERT INTO project_details (project_id, live_demo_url, repository_url, architecture_diagram_url, client_name, completion_date, total_hours_spent, status)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        `, [
          projectId,
          p.details.demo,
          p.details.repo,
          p.details.diagram,
          p.details.client,
          p.details.completion,
          p.details.hours,
          p.details.status
        ]);
      }

      // Insert project skills
      let priority = 1;
      for (const ps of p.skills) {
        const skillId = skillIdsMap[ps.skillName] || null;
        await client.query(`
          INSERT INTO project_skills (project_id, skill_id, usage_role, primary_language, code_snippet, display_priority)
          VALUES ($1, $2, $3, $4, $5, $6)
        `, [projectId, skillId, ps.role, ps.primary, ps.snippet, priority++]);
      }
    }

    // 5. Insert Experiences & Responsibilities (Realistic Student / Junior Milestones)
    const experiencesData = [
      {
        company: 'BSIT Senior Capstone Project',
        website: 'https://github.com/kamatisss/bsit-capstone-system',
        role: 'BSIT Capstone Lead / Lead Full-Stack Developer',
        type: 'Academic Project',
        start: '2025-08-01',
        end: null,
        isCurrent: true,
        responsibilities: [
          {
            headline: 'Full-Stack System Architecture & Team Leadership',
            detail: 'Spearheaded a team of 4 student developers to build an integrated web platform using Django REST Framework and React, designing modular backend services and interactive client views.',
            impact: 'Achieved 100% on-time milestone delivery and passed defense review with high honors.',
            tech: 'Django, React, PostgreSQL, REST APIs, Git',
            order: 1
          },
          {
            headline: 'Database Schema Design & Query Optimization',
            detail: 'Designed relational PostgreSQL schemas with normalized entities, foreign key constraints, and custom indexes to ensure sub-second analytical reporting.',
            impact: 'Optimized multi-table query performance and eliminated redundant data.',
            tech: 'PostgreSQL, SQL, Aiven Cloud DB, pgAdmin',
            order: 2
          },
          {
            headline: 'Real-Time Analytics & Visual Dashboards',
            detail: 'Built interactive analytics dashboards utilizing React and charting components, converting complex database aggregates into intuitive visual insights.',
            impact: 'Allowed instructors and stakeholders to generate visual metric reports in seconds.',
            tech: 'React, Django, Python, Chart Components',
            order: 3
          }
        ]
      },
      {
        company: 'Tech Solutions & IT Services',
        website: 'https://github.com/kamatisss',
        role: 'IT / Web Development Intern',
        type: 'Internship',
        start: '2025-01-15',
        end: '2025-05-30',
        isCurrent: false,
        responsibilities: [
          {
            headline: 'Frontend UI Maintenance & Responsive Bug Fixing',
            detail: 'Maintained and updated responsive web interfaces using React and modern CSS, diagnosing and resolving UI layout issues across desktop and mobile devices.',
            impact: 'Resolved 30+ UI/UX issue tickets and improved mobile viewport responsiveness.',
            tech: 'React, JavaScript (ES6+), HTML5, CSS3, Vite',
            order: 1
          },
          {
            headline: 'SQL Query Optimization & Data Auditing',
            detail: 'Assisted senior engineers in reviewing database performance, identifying unindexed lookups, and writing optimized SQL queries for daily business reporting.',
            impact: 'Streamlined recurring database report generation by 25%.',
            tech: 'PostgreSQL, SQL, REST APIs',
            order: 2
          }
        ]
      },
      {
        company: 'Academic & Freelance Computing Projects',
        website: 'https://github.com/kamatisss',
        role: 'Freelance / Academic Projects Developer',
        type: 'Freelance / Academic',
        start: '2023-09-01',
        end: '2024-12-20',
        isCurrent: false,
        responsibilities: [
          {
            headline: 'Custom React Component Engineering',
            detail: 'Developed reusable, accessible React components and single-page web applications for student computing organizations and small client projects.',
            impact: 'Delivered 5+ web applications with high client satisfaction and academic marks.',
            tech: 'React, Node.js, Express, JavaScript (ES6+), CSS3',
            order: 1
          },
          {
            headline: 'Relational Database Schema Design',
            detail: 'Created normalized relational database schemas, defined entity relationships, and implemented CRUD REST APIs for university project assignments.',
            impact: 'Ensured seamless integration between front-end interfaces and backend databases.',
            tech: 'PostgreSQL, Node.js, Express, REST APIs',
            order: 2
          }
        ]
      }
    ];

    for (const exp of experiencesData) {
      const eRes = await client.query(`
        INSERT INTO experiences (company_name, company_website, role_title, employment_type, start_date, end_date, is_current)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING experience_id
      `, [exp.company, exp.website, exp.role, exp.type, exp.start, exp.end, exp.isCurrent]);
      const expId = eRes.rows[0].experience_id;

      for (const r of exp.responsibilities) {
        await client.query(`
          INSERT INTO experience_responsibilities (experience_id, headline, detail_description, impact_metric, technologies_used, display_order)
          VALUES ($1, $2, $3, $4, $5, $6)
        `, [expId, r.headline, r.detail, r.impact, r.tech, r.order]);
      }
    }

    // 6. Insert Certifications (Realistic Student / Junior credentials)
    const certsData = [
      {
        title: 'Meta Front-End Developer Specialization',
        org: 'Meta / Coursera',
        credId: 'META-FED-2025-01',
        url: 'https://coursera.org/verify/meta-fed',
        issue: '2025-06-15',
        exp: null,
        noExp: true
      },
      {
        title: 'Python for Everybody Specialization',
        org: 'University of Michigan / Coursera',
        credId: 'PY-UMICH-84920',
        url: 'https://coursera.org',
        issue: '2024-11-20',
        exp: null,
        noExp: true
      },
      {
        title: 'Relational Database & SQL Certificate',
        org: 'freeCodeCamp / Academic Program',
        credId: 'FCC-PG-77319',
        url: 'https://freecodecamp.org',
        issue: '2025-03-10',
        exp: null,
        noExp: true
      },
      {
        title: 'Google Data Analytics Certificate',
        org: 'Google / Coursera',
        credId: 'GOOG-DATA-99201',
        url: 'https://coursera.org',
        issue: '2025-09-01',
        exp: null,
        noExp: true
      }
    ];

    for (const c of certsData) {
      await client.query(`
        INSERT INTO certifications (title, issuing_organization, credential_id, credential_url, issue_date, expiration_date, does_not_expire)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [c.title, c.org, c.credId, c.url, c.issue, c.exp, c.noExp]);
    }

    // 7. Insert Testimonials (Advisers, Supervisors, and Peers)
    const testimonialsData = [
      {
        name: 'Prof. Jonathan Reyes',
        role: 'Capstone Project Adviser',
        company: 'College of Information Technology',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
        quote: 'Harry demonstrated exceptional initiative and technical discipline as Capstone Team Lead. His full-stack implementation using Django and PostgreSQL was thoroughly documented and robustly designed.',
        rating: 5,
        published: true
      },
      {
        name: 'Danielle Santos',
        role: 'Senior Web Developer',
        company: 'Tech Solutions & IT Services',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
        quote: 'During his internship, Harry adapted quickly to our React codebase and produced clean, maintainable frontend components. He asks thoughtful questions and grasps relational database design with ease.',
        rating: 5,
        published: true
      },
      {
        name: 'Mark Villanueva',
        role: 'BSIT Capstone Co-Developer',
        company: 'Senior Project Team',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        quote: 'Collaborating with Harry was a fantastic experience. His ability to connect React frontend interfaces to Django and Express REST APIs made our system reliable, intuitive, and fast.',
        rating: 5,
        published: true
      }
    ];

    for (const t of testimonialsData) {
      await client.query(`
        INSERT INTO testimonials (author_name, author_role, company_name, avatar_url, quote, rating, is_published)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [t.name, t.role, t.company, t.avatar, t.quote, t.rating, t.published]);
    }

    // 8. Insert Blog Posts (Student & Junior Insights)
    const blogData = [
      {
        title: 'Building a Full-Stack Capstone with Django, React & PostgreSQL: Lessons Learned',
        slug: 'building-fullstack-capstone-django-react-postgresql',
        content: `Building a capstone web application as a 4th-year BSIT student taught our team vital lessons in system architecture, database modeling, and real-time data flow.

### Why Django & React?
Django REST Framework provides a rock-solid, secure foundation with built-in ORM capabilities, while React offers a modern, interactive component ecosystem. Separating our frontend and backend allowed us to iterate quickly without tight coupling.

### Key Database Takeaways
1. **Model Normalization**: Ensure foreign key constraints and indexes are planned before writing code.
2. **PostgreSQL Performance**: Leverage SQL views and targeted indexes for heavy analytical queries.
3. **API Contract**: Standardize JSON response shapes so your React state remains predictable and bug-free.

This hands-on journey solidified our understanding of enterprise web engineering fundamentals!`,
        readTime: 5,
        published: true,
        publishedAt: '2026-01-15 10:00:00'
      },
      {
        title: 'Optimizing SQL Queries for Data Analytics Dashboards',
        slug: 'optimizing-sql-queries-data-analytics-dashboards',
        content: `When building interactive data dashboards, slow database queries directly degrade the user experience. Here is how we optimized PostgreSQL queries for sub-second analytical reporting.

### Practical Tips:
- **Avoid SELECT ***: Retrieve only the columns required by your chart components.
- **Index Foreign Keys**: Frequently filtered and joined columns require B-tree indexes.
- **Aggregate on the Server**: Calculate counts, averages, and group-bys directly in PostgreSQL rather than transferring large raw datasets to the client.

Writing thoughtful SQL queries cut our dashboard load times by more than half!`,
        readTime: 4,
        published: true,
        publishedAt: '2025-11-28 14:00:00'
      },
      {
        title: 'From BSIT Student to Junior Full-Stack Developer: My Modern Web Dev Journey',
        slug: 'bsit-student-to-junior-full-stack-developer-journey',
        content: `Transitioning from classroom programming theory to building production-ready web applications is an exciting challenge.

Through hands-on projects with Node.js, Express, React + Vite, and PostgreSQL on Aiven Cloud, I have gained real-world appreciation for clean code, Git workflows, and data-driven problem solving. Ready to bring this enthusiasm and work ethic to a forward-thinking engineering team!`,
        readTime: 4,
        published: true,
        publishedAt: '2025-09-10 08:30:00'
      }
    ];

    for (const b of blogData) {
      await client.query(`
        INSERT INTO blog_posts (user_id, title, slug, content, read_time_minutes, is_published, published_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [userId, b.title, b.slug, b.content, b.readTime, b.published, b.publishedAt]);
    }

    // 9. Insert Initial Contact Message
    await client.query(`
      INSERT INTO contact_messages (sender_name, sender_email, subject, message_body, ip_address, is_read)
      VALUES (
        'Engr. Roberto Cruz',
        'roberto.cruz@techrecruitment.example.com',
        'Inquiry: Junior Full-Stack Developer Role',
        'Hi Harry, I reviewed your portfolio and capstone project using Django, React, and PostgreSQL. We are looking for an enthusiastic Junior Web Developer & Data Analyst to join our team. Let us connect!',
        '127.0.0.1',
        false
      )
    `);

    await client.query('COMMIT');
    console.log('Successfully seeded database with Harry Golde Amante BSIT Portfolio dataset!');
    return true;
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error seeding database:', err);
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { seedDatabase };
