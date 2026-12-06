import { Link } from 'react-router';
import { usePageMeta } from '../lib/usePageMeta';

export default function NotFound() {
  usePageMeta({ title: 'Page not found', noindex: true });
  return (
    <section className="wrap not-found">
      <p className="not-found__code tabular" aria-hidden="true">
        404
      </p>
      <h1>This page doesn&rsquo;t exist.</h1>
      <p>The link may be old, or the project may have been renamed.</p>
      <div className="not-found__actions">
        <Link className="button" to="/">
          Go to the homepage
        </Link>
        <Link className="button button--secondary" to="/#projects">
          See projects
        </Link>
      </div>
    </section>
  );
}
