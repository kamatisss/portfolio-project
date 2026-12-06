import { Link } from 'react-router';
import { ExternalLink } from 'lucide-react';
import { safeUrl } from '../../lib/format';
import { GithubIcon } from '../Icons';
import { EditLink, ProjectCover } from '../bits';

function ProjectLinks({ project }) {
  const live = safeUrl(project.live_url);
  const repo = safeUrl(project.repo_url);
  if (!live && !repo) return null;
  return (
    <ul className="project-links">
      {live && (
        <li>
          <a href={live} target="_blank" rel="noreferrer">
            <ExternalLink size={16} aria-hidden="true" /> Live demo
            <span className="visually-hidden"> of {project.title}</span>
          </a>
        </li>
      )}
      {repo && (
        <li>
          <a href={repo} target="_blank" rel="noreferrer">
            <GithubIcon size={16} aria-hidden="true" /> Source code
            <span className="visually-hidden"> of {project.title}</span>
          </a>
        </li>
      )}
    </ul>
  );
}

function FeatureProject({ project }) {
  return (
    <article className="feature-project">
      <Link viewTransition to={`/projects/${project.slug}`} className="feature-project__media" tabIndex={-1} aria-hidden="true">
        <ProjectCover project={project} sizes="(min-width: 900px) 58vw, 100vw" />
      </Link>
      <div className="feature-project__body">
        <h3 className="project-title">
          <Link viewTransition to={`/projects/${project.slug}`}>{project.title}</Link>
        </h3>
        {project.summary && <p className="feature-project__summary">{project.summary}</p>}
        <dl className="facts">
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
        </dl>
        <ProjectLinks project={project} />
      </div>
    </article>
  );
}

function CompactProject({ project }) {
  return (
    <article className="compact-project">
      <Link viewTransition to={`/projects/${project.slug}`} className="compact-project__media" tabIndex={-1} aria-hidden="true">
        <ProjectCover project={project} sizes="(min-width: 900px) 40vw, 100vw" />
      </Link>
      <h3 className="project-title">
        <Link viewTransition to={`/projects/${project.slug}`}>{project.title}</Link>
      </h3>
      {project.summary && <p>{project.summary}</p>}
      {project.outcome && (
        <p className="compact-project__outcome">
          <span className="visually-hidden">Result: </span>
          <mark className="highlight">{project.outcome}</mark>
        </p>
      )}
      {project.stack?.length > 0 && <p className="compact-project__stack">{project.stack.join(', ')}</p>}
      <ProjectLinks project={project} />
    </article>
  );
}

export default function Projects({ projects }) {
  // Homepage shows up to 3 featured projects (or the first 3 if none are featured).
  const featured = projects.filter((p) => p.is_featured);
  const shown = (featured.length ? featured : projects).slice(0, 3);
  if (!shown.length) return null;
  const [first, ...others] = shown;

  return (
    <section id="projects" className="section wrap" aria-labelledby="projects-title">
      <div className="section-head">
        <h2 id="projects-title" className="section-title">
          Selected projects
        </h2>
        <EditLink to="projects" label="projects" />
      </div>
      <FeatureProject project={first} />
      {others.length > 0 && (
        <div className="project-pair">
          {others.map((p) => (
            <CompactProject key={p.id} project={p} />
          ))}
        </div>
      )}
    </section>
  );
}
