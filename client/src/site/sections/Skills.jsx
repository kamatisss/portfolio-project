import { Link } from 'react-router';
import { EditLink } from '../bits';

export default function Skills({ categories, projects }) {
  const visible = categories.filter((c) => c.skills?.length);
  if (!visible.length) return null;
  const projectById = new Map(projects.map((p) => [p.id, p]));
  const anyLinked = visible.some((c) => c.skills.some((s) => projectById.has(s.project_id)));

  return (
    <section id="skills" className="section wrap skills" aria-labelledby="skills-title">
      <div className="skills__head">
        <h2 id="skills-title" className="section-title">
          Skills
        </h2>
        {anyLinked && <p className="section-note">Underlined skills link to the project where I used them.</p>}
        <EditLink to="skills" label="skills" />
      </div>
      <dl className="skills__table">
        {visible.map((cat) => (
          <div key={cat.id} className="skills__row">
            <dt>{cat.name}</dt>
            <dd>
              <ul className="skill-list">
                {cat.skills.map((s) => {
                  const project = projectById.get(s.project_id);
                  return (
                    <li key={s.id}>
                      {project ? (
                        <Link viewTransition to={`/projects/${project.slug}`} title={`Used in: ${project.title}`}>
                          {s.name}
                        </Link>
                      ) : (
                        s.name
                      )}
                    </li>
                  );
                })}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
