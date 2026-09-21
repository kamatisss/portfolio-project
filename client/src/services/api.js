import axios from 'axios';

// Resolve base URL dynamically:
// 1. If VITE_API_BASE_URL is explicitly set (e.g., https://your-backend.onrender.com), use it.
// 2. In local dev mode, fallback to 'http://localhost:5000'.
// 3. In single-service production (served by Express), fallback to same-origin relative '/api'.
const rawBaseUrl =
  import.meta.env.VITE_API_BASE_URL ||
  (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1'
    ? ''
    : 'http://localhost:5000');

const cleanBaseUrl = (rawBaseUrl || '').trim().replace(/\/+$/, '');
const API_BASE_URL = cleanBaseUrl
  ? (cleanBaseUrl.endsWith('/api') ? cleanBaseUrl : `${cleanBaseUrl}/api`)
  : '/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Response interceptor to unwrap standard response format
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.error || error.message || 'An unexpected API error occurred';
    return Promise.reject(new Error(message));
  }
);

export const api = {
  // Aggregated Portfolio Summary (Optimized initial payload)
  getPortfolioSummary: () => apiClient.get('/portfolio/summary'),

  // Users CRUD
  getUsers: () => apiClient.get('/users'),
  getUserById: (id) => apiClient.get(`/users/${id}`),
  updateUser: (id, data) => apiClient.put(`/users/${id}`, data),

  // Categories & Skills
  getCategories: () => apiClient.get('/categories'),
  getSkills: () => apiClient.get('/skills'),

  // Projects & Details
  getProjects: () => apiClient.get('/projects'),
  getProjectById: (id) => apiClient.get(`/projects/${id}`),
  getProjectDetails: () => apiClient.get('/project-details'),
  getProjectSkills: () => apiClient.get('/project-skills'),

  // Experiences & Responsibilities
  getExperiences: () => apiClient.get('/experiences'),
  getExperienceResponsibilities: () => apiClient.get('/experience-responsibilities'),

  // Certifications
  getCertifications: () => apiClient.get('/certifications'),

  // Testimonials
  getTestimonials: () => apiClient.get('/testimonials'),

  // Blog Posts
  getBlogPosts: () => apiClient.get('/blog-posts'),

  // Contact Messages & Submission
  getContactMessages: () => apiClient.get('/contact-messages'),
  sendContactMessage: (formData) => apiClient.post('/contact', formData),

  // System & Health
  getHealth: () => apiClient.get('/health'),
  seedDatabase: (force = false) => apiClient.post(`/seed?force=${force}`),
};

export default api;
