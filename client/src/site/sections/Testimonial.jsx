import { EditLink } from '../bits';

export default function Testimonial({ testimonials }) {
  const t = testimonials.find((x) => x.is_featured) || testimonials[0];
  if (!t) return null;
  const byline = [t.author_role, t.author_org].filter(Boolean).join(', ');
  return (
    <section className="band" aria-label="Testimonial">
      <figure className="wrap quote">
        <blockquote>
          <p>{t.quote}</p>
        </blockquote>
        <figcaption>
          {t.avatar_url && <img src={t.avatar_url} alt={t.avatar_alt || ''} width="56" height="56" loading="lazy" />}
          <span>
            <strong>{t.author_name}</strong>
            {byline && <span className="quote__role">{byline}</span>}
          </span>
        </figcaption>
        <EditLink to="testimonials" label="testimonials" />
      </figure>
    </section>
  );
}
