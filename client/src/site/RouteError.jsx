import { useRouteError } from 'react-router';

export default function RouteError() {
  const error = useRouteError();
  console.error(error);
  return (
    <main className="wrap not-found">
      <h1>Something went wrong loading this page.</h1>
      <p>Reload the page to try again.</p>
      <div className="not-found__actions">
        <button type="button" className="button" onClick={() => window.location.reload()}>
          Reload page
        </button>
        <a className="button button--secondary" href="/">
          Go to the homepage
        </a>
      </div>
    </main>
  );
}
