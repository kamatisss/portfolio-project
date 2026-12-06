import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import '@fontsource-variable/schibsted-grotesk/wght.css';
import './styles/base.css';
import SiteLayout from './site/SiteLayout';
import HomePage from './site/HomePage';
import ProjectPage from './site/ProjectPage';
import ArticlePage from './site/ArticlePage';
import NotFound from './site/NotFound';
import RouteError from './site/RouteError';

const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'projects/:slug', element: <ProjectPage /> },
      { path: 'articles/:slug', element: <ArticlePage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    // Admin is code-split: visitors never download it.
    path: 'admin/*',
    lazy: async () => ({ Component: (await import('./admin/AdminApp')).default }),
    errorElement: <RouteError />,
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
