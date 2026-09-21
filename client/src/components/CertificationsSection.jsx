import { Award, ExternalLink, Calendar, CheckCircle } from 'lucide-react';

const CertificationsSection = ({ certifications = [] }) => {
  return (
    <section id="certifications" className="section-padding" style={{ position: 'relative' }}>
      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <div className="section-tag">
            <Award size={14} />
            <span>Verified Credentials</span>
          </div>
          <h2 className="section-title">
            Certifications & <span className="gradient-text">Learning Paths</span>
          </h2>
          <p className="section-subtitle">
            Verified technical credentials, online course specializations, and certificates in full-stack development and data analytics.
          </p>
        </div>

        {/* Certifications Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
          {certifications.map((cert) => (
            <div
              key={cert.certification_id}
              className="glass-card"
              style={{
                padding: '28px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div
                    style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: '12px',
                      background: 'rgba(6, 182, 212, 0.12)',
                      border: '1px solid rgba(6, 182, 212, 0.25)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--accent-cyan)',
                    }}
                  >
                    <Award size={24} />
                  </div>

                  {cert.does_not_expire ? (
                    <span className="badge badge-emerald">
                      <CheckCircle size={12} />
                      <span>Verified</span>
                    </span>
                  ) : (
                    <span className="badge badge-primary">
                      <span>Active</span>
                    </span>
                  )}
                </div>

                <h3 style={{ fontSize: '1.15rem', color: '#ffffff', marginBottom: '8px', lineHeight: 1.4 }}>
                  {cert.title}
                </h3>

                <div style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)', fontWeight: 600, marginBottom: '16px' }}>
                  {cert.issuing_organization}
                </div>
              </div>

              <div style={{ paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
                {cert.credential_id && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: '8px' }}>
                    ID: {cert.credential_id}
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '12px' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={13} /> Issued: {cert.issue_date}
                  </span>

                  {cert.credential_url && (
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary"
                      style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                    >
                      <span>Verify</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CertificationsSection;
