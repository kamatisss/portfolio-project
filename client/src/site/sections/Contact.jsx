import { useId, useState } from 'react';
import { submitContact } from '../../lib/content';
import { safeUrl } from '../../lib/format';
import { LinkedinIcon } from '../Icons';
import { CopyEmailButton, EditLink } from '../bits';

const EMPTY = { name: '', email: '', message: '', website: '' };

function validate(v) {
  const errors = {};
  if (!v.name.trim()) errors.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) errors.email = 'Enter an email address I can reply to.';
  if (!v.message.trim()) errors.message = 'Write a short message.';
  else if (v.message.length > 5000) errors.message = 'Keep the message under 5,000 characters.';
  return errors;
}

export default function Contact({ profile }) {
  const id = useId();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: 'idle' }); // idle | sending | sent | error
  const linkedin = safeUrl(profile.linkedin_url);

  const update = (e) => {
    const { name: key, value } = e.target;
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`${id}-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    setStatus({ state: 'sending' });
    try {
      await submitContact(values);
      setStatus({ state: 'sent', email: values.email.trim() });
      setValues(EMPTY);
    } catch (err) {
      const text =
        err.message === 'rate_limited'
          ? 'Several messages were sent from your network in the last few minutes. Try again in 10 minutes, or email me directly.'
          : err.message === 'invalid_input'
            ? 'Check your name, email and message, then send again.'
            : `The message couldn't be sent. Email me at ${profile.email} instead.`;
      setStatus({ state: 'error', text });
    }
  };

  const field = (key, label, props = {}) => (
    <div className="field">
      <label htmlFor={`${id}-${key}`}>{label}</label>
      {props.as === 'textarea' ? (
        <textarea
          id={`${id}-${key}`}
          name={key}
          className="input"
          rows={6}
          value={values[key]}
          onChange={update}
          aria-invalid={Boolean(errors[key])}
          aria-describedby={errors[key] ? `${id}-${key}-error` : undefined}
          maxLength={5000}
        />
      ) : (
        <input
          id={`${id}-${key}`}
          name={key}
          className="input"
          value={values[key]}
          onChange={update}
          aria-invalid={Boolean(errors[key])}
          aria-describedby={errors[key] ? `${id}-${key}-error` : undefined}
          {...props}
        />
      )}
      {errors[key] && (
        <p className="error" id={`${id}-${key}-error`}>
          {errors[key]}
        </p>
      )}
    </div>
  );

  return (
    <section id="contact" className="section wrap contact" aria-labelledby="contact-title">
      <div className="contact__invite">
        <h2 id="contact-title" className="contact__title">
          Hiring a junior developer or data analyst? Let&rsquo;s talk.
        </h2>
        <p className="contact__lede">
          Send a message here or email me directly. I&rsquo;m happy to walk you through any of my projects.
        </p>
        {profile.email && (
          <p className="contact__email">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </p>
        )}
        <div className="contact__actions">
          <CopyEmailButton email={profile.email} />
          {linkedin && (
            <a href={linkedin} className="button button--secondary" target="_blank" rel="noreferrer">
              <LinkedinIcon size={18} aria-hidden="true" /> LinkedIn
            </a>
          )}
        </div>
        {profile.phone && <p className="contact__phone">Phone: {profile.phone}</p>}
        <EditLink to="inbox" label="messages" />
      </div>

      <form className="contact__form" onSubmit={onSubmit} noValidate>
        {status.state === 'sent' ? (
          <div className="form-done" role="status" tabIndex={-1} ref={(el) => el?.focus()}>
            <h3>Message sent</h3>
            <p>Thanks. I&rsquo;ll reply to {status.email}.</p>
            <button type="button" className="button button--secondary" onClick={() => setStatus({ state: 'idle' })}>
              Send another message
            </button>
          </div>
        ) : (
          <>
            {field('name', 'Name', { autoComplete: 'name', maxLength: 120 })}
            {field('email', 'Email', { type: 'email', autoComplete: 'email', maxLength: 254 })}
            {field('message', 'Message', { as: 'textarea' })}
            {/* Honeypot: hidden from people, filled in by bots. */}
            <div className="honeypot" aria-hidden="true">
              <label htmlFor={`${id}-website`}>Website</label>
              <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={update} />
            </div>
            {status.state === 'error' && (
              <p className="form-error" role="alert">
                {status.text}
              </p>
            )}
            <button type="submit" className="button" disabled={status.state === 'sending'}>
              {status.state === 'sending' ? 'Sending…' : 'Send message'}
            </button>
          </>
        )}
      </form>
    </section>
  );
}
