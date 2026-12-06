import { safeUrl, formatRange, isoDate } from '../../lib/format';
import { EditLink } from '../bits';

export default function Experience({ experiences }) {
  if (!experiences.length) return null;
  return (
    <section id="experience" className="section wrap split" aria-labelledby="experience-title">
      <div className="split__aside">
        <h2 id="experience-title" className="section-title">
          Experience
        </h2>
        <EditLink to="experience" label="experience" />
      </div>
      <ol className="timeline">
        {experiences.map((e) => {
          const orgUrl = safeUrl(e.organization_url);
          return (
            <li key={e.id} className="timeline__item">
              <p className="timeline__date tabular">
                <time dateTime={isoDate(e.start_date)}>{formatRange(e.start_date, e.end_date, e.is_current)}</time>
              </p>
              <h3 className="timeline__title">{e.title}</h3>
              <p className="timeline__org">
                {orgUrl ? (
                  <a href={orgUrl} target="_blank" rel="noreferrer">
                    {e.organization}
                  </a>
                ) : (
                  e.organization
                )}
                {e.employment_type && <span className="timeline__type">, {e.employment_type.toLowerCase()}</span>}
                {e.location && <span className="timeline__type">, {e.location}</span>}
              </p>
              {e.bullets?.length > 0 && (
                <ul className="timeline__bullets">
                  {e.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
              {e.stack?.length > 0 && <p className="timeline__stack">{e.stack.join(', ')}</p>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
