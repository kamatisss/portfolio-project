import { safeUrl, formatMonth, isoDate } from '../../lib/format';
import { EditLink } from '../bits';

export default function Certifications({ certifications }) {
  if (!certifications.length) return null;
  return (
    <section id="certifications" className="section wrap split" aria-labelledby="certs-title">
      <div className="split__aside">
        <h2 id="certs-title" className="section-title section-title--small">
          Certifications
        </h2>
        <EditLink to="certifications" label="certifications" />
      </div>
      <ul className="cert-list">
        {certifications.map((c) => {
          const url = safeUrl(c.credential_url);
          return (
            <li key={c.id} className="cert">
              <span className="cert__title">{c.title}</span>
              <span className="cert__issuer">{c.issuer}</span>
              <span className="cert__date tabular">
                {c.issued_on && <time dateTime={isoDate(c.issued_on)}>{formatMonth(c.issued_on)}</time>}
              </span>
              <span className="cert__verify">
                {url && (
                  <a href={url} target="_blank" rel="noreferrer">
                    Verify<span className="visually-hidden"> {c.title}</span>
                  </a>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
