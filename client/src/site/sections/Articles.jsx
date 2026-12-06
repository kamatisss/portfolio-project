import { Link } from 'react-router';
import { formatDay, isoDate } from '../../lib/format';
import { EditLink } from '../bits';

export default function Articles({ articles }) {
  if (!articles.length) return null;
  return (
    <section id="articles" className="section wrap split" aria-labelledby="articles-title">
      <div className="split__aside">
        <h2 id="articles-title" className="section-title section-title--small">
          Writing
        </h2>
        <EditLink to="articles" label="articles" />
      </div>
      <ul className="article-list">
        {articles.map((a) => (
          <li key={a.id}>
            {a.published_at && (
              <time className="article-list__date tabular" dateTime={isoDate(a.published_at)}>
                {formatDay(a.published_at)}
              </time>
            )}
            <h3>
              <Link to={`/articles/${a.slug}`}>{a.title}</Link>
            </h3>
            {a.excerpt && <p>{a.excerpt}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
