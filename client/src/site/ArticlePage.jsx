import { Link, useParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { useContent } from './ContentContext';
import { usePageMeta } from '../lib/usePageMeta';
import { formatDay, isoDate } from '../lib/format';
import { Skeleton } from './bits';
import NotFound from './NotFound';

export default function ArticlePage() {
  const { slug } = useParams();
  const { status, data } = useContent();
  const article = data?.articles?.find((a) => a.slug === slug);
  usePageMeta({ title: article?.title, description: article?.excerpt });

  if (status === 'loading') return <div className="wrap case"><Skeleton height="3rem" width="70%" /></div>;
  if (!article) return <NotFound />;

  return (
    <article className="wrap case prose-page">
      <Link to="/#articles" className="back-link">
        <ArrowLeft size={18} aria-hidden="true" /> All writing
      </Link>
      <h1 className="case__title">{article.title}</h1>
      {article.published_at && (
        <p className="case__date tabular">
          <time dateTime={isoDate(article.published_at)}>{formatDay(article.published_at)}</time>
        </p>
      )}
      <div className="prose">
        {(article.body || '').split(/\n{2,}/).filter(Boolean).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </article>
  );
}
