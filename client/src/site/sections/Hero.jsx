import { Link } from 'react-router';
import { Download } from 'lucide-react';
import { safeUrl, formatMonth } from '../../lib/format';
import { GithubIcon, LinkedinIcon } from '../Icons';
import { CopyEmailButton, EditLink, ProjectCover, Skeleton } from '../bits';

function educationLine(p) {
  const school = p.school ? `, ${p.school}` : '';
  const year = p.graduation_year ? ` (${p.graduation_year})` : '';
  return p.degree ? `${p.degree} graduate${school}${year}.` : null;
}

function locationLine(p) {
  if (!p.location) return p.open_to_remote ? 'Open to remote work.' : null;
  return `Based in the ${p.location.replace(/^the\s+/i, '')}${p.open_to_remote ? ', open to remote work' : ''}.`;
}

export function HeroSkeleton() {
  return (
    <section className="hero wrap" aria-busy="true" aria-label="Loading">
      <div className="hero__intro">
        <Skeleton height="5.5rem" width="80%" />
        <Skeleton height="5.5rem" width="60%" style={{ marginTop: 12 }} />
        <Skeleton height="1.6rem" width="70%" style={{ marginTop: 32 }} />
        <Skeleton height="1.1rem" width="90%" style={{ marginTop: 20 }} />
        <Skeleton height="1.1rem" width="75%" style={{ marginTop: 10 }} />
      </div>
      <div className="hero__proof">
        <Skeleton height="clamp(14rem, 30vw, 20rem)" />
      </div>
    </section>
  );
}

export default function Hero({ profile, featured }) {
  const resume = safeUrl(profile.resume_url);
  const github = safeUrl(profile.github_url);
  const linkedin = safeUrl(profile.linkedin_url);
  const [first, ...rest] = profile.full_name.split(' ');
  const education = educationLine(profile);
  const location = locationLine(profile);

  return (
    <section className="hero wrap" aria-labelledby="hero-name">
      <div className="hero__intro">
        <h1 id="hero-name" className="hero__name">
          <span className="hero__line">{first}</span>{' '}
          <span className="hero__line hero__line--2">{rest.join(' ')}</span>
        </h1>
        <p className="hero__headline">{profile.headline}</p>
        {profile.value_statement && <p className="hero__value">{profile.value_statement}</p>}
        {(education || location) && (
          <p className="hero__facts">
            {education && <span>{education}</span>} {location && <span>{location}</span>}
          </p>
        )}

        <div className="hero__actions">
          <Link to="/#projects" className="button">
            View projects
          </Link>
          {resume && (
            <a href={resume} className="button button--secondary" target="_blank" rel="noreferrer">
              <Download size={18} aria-hidden="true" />
              Download résumé
            </a>
          )}
        </div>

        <ul className="hero__links" aria-label="Contact and profiles">
          {github && (
            <li>
              <a href={github} target="_blank" rel="noreferrer">
                <GithubIcon size={18} aria-hidden="true" /> GitHub
              </a>
            </li>
          )}
          {linkedin && (
            <li>
              <a href={linkedin} target="_blank" rel="noreferrer">
                <LinkedinIcon size={18} aria-hidden="true" /> LinkedIn
              </a>
            </li>
          )}
          {profile.email && (
            <li>
              <CopyEmailButton email={profile.email} className="text-button" />
            </li>
          )}
        </ul>
        <EditLink to="profile" label="profile" />
      </div>

      {featured && (
        <aside className="hero__proof" aria-label="Featured project">
          <Link viewTransition to={`/projects/${featured.slug}`} className="proof-card">
            <ProjectCover project={featured} eager sizes="(min-width: 900px) 40vw, 100vw" />
            <div className="proof-card__body">
              <p className="proof-card__meta">
                {featured.completed_on ? `Completed ${formatMonth(featured.completed_on)}` : 'Featured project'}
              </p>
              <h2 className="proof-card__title">{featured.title}</h2>
              {featured.outcome && (
                <p className="proof-card__outcome">
                  <mark className="highlight highlight--sweep">{featured.outcome}</mark>
                </p>
              )}
              {featured.stack?.length > 0 && <p className="proof-card__stack">{featured.stack.join(', ')}</p>}
              <span className="proof-card__cta">Read the case study</span>
            </div>
          </Link>
        </aside>
      )}
    </section>
  );
}
