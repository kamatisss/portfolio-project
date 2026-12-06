import { Link, useParams } from 'react-router';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { useContent } from './ContentContext';
import { usePageMeta } from '../lib/usePageMeta';
import { safeUrl, formatMonth } from '../lib/format';
import { GithubIcon } from './Icons';
import { EditLink, ProjectCover, Skeleton } from './bits';
import NotFound from './NotFound';

export default function ProjectPage() {
  const { slug } = useParams();
  const { status, data } = useContent();
  const project = data?.projects?.find((p) => p.slug === slug);

  usePageMeta({
    title: project ? `${project.title}, a project by ${data.profile?.full_name || 'Harry Golde Amante'}` : undefined,
    description: project?.summary,
  });

  if (status === 'loading') {
    return (
      <div className="wrap case" aria-busy="true">
        <Skeleton height="3rem" width="70%" />
        <Skeleton height="20rem" style={{ marginTop: 32 }} />
      </div>
    );
  }
  if (!project) return <NotFound />;

  const live = safeUrl(project.live_url);
  const repo = safeUrl(project.repo_url);
  const paragraphs = (project.body || '').split(/\n{2,}/).filter(Boolean);

  return (
    <article className="wrap case">
      <Link viewTransition to="/#projects" className="back-link">
        <ArrowLeft size={18} aria-hidden="true" /> All projects
      </Link>
      <header className="case__head">
        <h1 className="case__title">{project.title}</h1>
        {project.summary && <p className="case__summary">{project.summary}</p>}
        <div className="case__actions">
          {live && (
            <a className="button" href={live} target="_blank" rel="noreferrer">
              <ExternalLink size={18} aria-hidden="true" /> Open live demo
            </a>
          )}
          {repo && (
            <a className="button button--secondary" href={repo} target="_blank" rel="noreferrer">
              <GithubIcon size={18} aria-hidden="true" /> View source code
            </a>
          )}
          <EditLink to={`projects/${project.id}`} label={project.title} />
        </div>
      </header>

      {project.cover_url && (
        <div className="case__cover">
          <ProjectCover project={project} eager sizes="100vw" />
        </div>
      )}

      <div className="case__grid">
        <dl className="facts facts--stacked">
          {project.problem && (
            <div>
              <dt>Problem</dt>
              <dd>{project.problem}</dd>
            </div>
          )}
          {project.role && (
            <div>
              <dt>My role</dt>
              <dd>{project.role}</dd>
            </div>
          )}
          {project.stack?.length > 0 && (
            <div>
              <dt>Stack</dt>
              <dd>{project.stack.join(', ')}</dd>
            </div>
          )}
          {project.outcome && (
            <div>
              <dt>Result</dt>
              <dd>
                <mark className="highlight">{project.outcome}</mark>
              </dd>
            </div>
          )}
          {project.completed_on && (
            <div>
              <dt>Completed</dt>
              <dd className="tabular">{formatMonth(project.completed_on)}</dd>
            </div>
          )}
        </dl>
        {paragraphs.length > 0 && (
          <div className="prose">
            <h2>How it works</h2>
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        )}
      </div>

      {project.images?.length > 0 && (
        <section className="gallery" aria-label="Screenshots">
          {project.images.map((img) => (
            <figure key={img.id}>
              <img src={img.url} alt={img.alt} loading="lazy" decoding="async" width="1600" height="1000" />
              {img.caption && <figcaption>{img.caption}</figcaption>}
            </figure>
          ))}
        </section>
      )}
    </article>
  );
}
