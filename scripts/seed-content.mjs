// Starting content for a fresh database. Edit everything later in /admin.
// Rule: nothing invented. Unverified items are stored hidden (visible: false)
// or left empty so the site simply doesn't show them.

export const profile = {
  full_name: 'Harry Golde Amante',
  headline: 'Junior Full-Stack Developer & Data Analyst',
  value_statement:
    'I build web apps from the database up, then turn the data they collect into reports people can act on.',
  bio:
    'BSIT graduate who led my capstone team and built its Django REST API, React front end and PostgreSQL schema. ' +
    'I like the whole path a piece of data takes: how it is stored, how an API serves it, and how a screen or a report makes it useful.',
  degree: 'BS Information Technology',
  school: null, // TODO: add in /admin
  graduation_year: null, // TODO: add in /admin
  location: 'Philippines',
  open_to_remote: true,
  email: 'harryamante5@gmail.com',
  phone: null,
  show_phone: false,
  github_url: 'https://github.com/kamatisss',
  linkedin_url: 'https://linkedin.com/in/harryamante',
  resume_url: null, // upload a PDF in /admin
  sections: {
    projects: true,
    skills: true,
    experience: true,
    certifications: false, // enable after adding real verify links
    testimonials: false, // enable after adding a real quote
    articles: false,
    contact: true,
  },
  seo_title: 'Harry Golde Amante, Junior Full-Stack Developer & Data Analyst',
  seo_description:
    'BSIT graduate in the Philippines, open to remote. I build full-stack web apps with React, Django, Node.js and PostgreSQL, and analyze the data they produce.',
};

export const projects = [
  {
    slug: 'capstone-web-application',
    title: 'Capstone web application',
    summary:
      'An operations and reporting system built as our BSIT capstone, with a Django REST API, a React front end and PostgreSQL.',
    problem:
      'Day-to-day records were kept by hand, so summaries took a long time to put together and were hard to check.',
    role: 'Team lead and full-stack developer. I split the work across the team, built the REST API and designed the database.',
    stack: ['Django REST Framework', 'React', 'PostgreSQL', 'Python'],
    outcome: 'Completed and defended as our capstone in December 2025.',
    body:
      'The back end is a Django REST Framework API with authentication and role-based access. The React front end shows the key figures as dashboards, and reports can be exported.\n\n' +
      'I designed the PostgreSQL schema around the reports the users needed, which kept the reporting queries simple.',
    repo_url: 'https://github.com/kamatisss/bsit-capstone-system',
    live_url: null,
    completed_on: '2025-12-15',
    is_featured: true,
  },
  {
    slug: 'portfolio-with-private-editor',
    title: 'This portfolio, with a private content editor',
    summary:
      'A React site whose content lives in Supabase, plus a login-protected editor so I can update every section without touching code.',
    problem: 'Updating a hardcoded portfolio meant editing code and redeploying for every small change.',
    role: 'Solo: design, front end, database and security.',
    stack: ['React', 'Vite', 'Supabase', 'PostgreSQL'],
    outcome:
      'Every section is editable from a private admin panel, and row level security keeps visitors read-only.',
    body:
      'Visitors read published content straight from Supabase with a public key, so the site has no server to wake up. ' +
      'Row level security policies decide what each visitor can see: hidden items stay private, and only my account can write.\n\n' +
      'The contact form goes through a database function that validates input, catches bots with a honeypot field and limits how often one address can send.',
    repo_url: 'https://github.com/kamatisss/portfolio-project',
    live_url: null,
    completed_on: null,
    is_featured: true,
  },
  {
    slug: 'sql-data-analysis-dashboard',
    title: 'SQL data analysis dashboard',
    summary:
      'A dashboard that summarizes structured datasets with SQL and Python and charts the trends in React.',
    problem: 'Raw records are hard to read; people needed monthly trends and category breakdowns at a glance.',
    role: 'Solo: queries, data processing and charts.',
    stack: ['PostgreSQL', 'SQL', 'Python', 'React'],
    outcome: 'Monthly trend and category reports generated from SQL aggregations and window functions.',
    body:
      'The analysis runs in PostgreSQL with GROUP BY aggregations, window functions and joins across tables. ' +
      'Python summarizes the results, and React components chart them so trends can be compared month to month.',
    repo_url: 'https://github.com/kamatisss/sql-data-analytics-dashboard',
    live_url: null,
    completed_on: '2025-10-30',
    is_featured: true,
  },
];

export const skillCategories = [
  { name: 'Frontend', skills: [['React', 'portfolio-with-private-editor'], ['JavaScript (ES6+)'], ['HTML & CSS'], ['Vite', 'portfolio-with-private-editor']] },
  { name: 'Backend', skills: [['Django REST Framework', 'capstone-web-application'], ['Python', 'capstone-web-application'], ['Node.js'], ['Express'], ['REST APIs', 'capstone-web-application']] },
  { name: 'Database', skills: [['PostgreSQL', 'capstone-web-application'], ['SQL', 'sql-data-analysis-dashboard'], ['Supabase', 'portfolio-with-private-editor'], ['Database design', 'capstone-web-application']] },
  { name: 'Data and analytics', skills: [['Data analysis', 'sql-data-analysis-dashboard'], ['Data visualization', 'sql-data-analysis-dashboard']] },
  { name: 'Tools', skills: [['Git and GitHub'], ['VS Code']] },
];

export const experiences = [
  {
    title: 'Capstone Project — Team Lead & Full-Stack Developer',
    organization: 'BSIT capstone',
    employment_type: 'Academic project',
    start_date: '2025-08-01',
    end_date: '2025-12-15',
    is_current: false,
    bullets: [
      'Led the team: split the work, ran check-ins and reviewed changes through GitHub.',
      'Built the REST API in Django REST Framework, including authentication and role-based access.',
      'Designed the PostgreSQL schema and the queries behind the reports.',
      'Built the React dashboards that show the key figures.',
    ],
    stack: ['Django REST Framework', 'React', 'PostgreSQL', 'Git'],
  },
  {
    title: 'IT / Web Development Intern',
    organization: 'Tech Solutions & IT Services', // TODO: confirm company name in /admin
    employment_type: 'Internship',
    start_date: '2025-01-15',
    end_date: '2025-05-30',
    is_current: false,
    bullets: [
      'Fixed layout and responsiveness bugs in React interfaces on desktop and mobile.',
      'Wrote and reviewed SQL queries for routine business reports.',
    ],
    stack: ['React', 'JavaScript', 'CSS', 'PostgreSQL'],
  },
];

// Hidden until real credential links are added.
export const certifications = [
  { title: 'Google Data Analytics Certificate', issuer: 'Google / Coursera' },
  { title: 'Meta Front-End Developer Specialization', issuer: 'Meta / Coursera' },
  { title: 'Python for Everybody Specialization', issuer: 'University of Michigan / Coursera' },
  { title: 'Relational Database & SQL Certificate', issuer: 'freeCodeCamp' },
].map((c) => ({ ...c, visible: false }));

export const testimonials = [];
export const articles = [];
