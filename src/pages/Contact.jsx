import { useRef, useState } from 'react';
import Field from '../demos/Field.jsx';
import Missing from '../components/Missing.jsx';
import { site } from '../content.js';

const empty = { name: '', email: '', message: '' };
const digits = (v) => v.replace(/\D/g, '');
const whatsapp = site.whatsapp && `https://wa.me/${digits(site.whatsapp)}`;

function check(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Enter your name.';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) errors.email = 'Enter an email address like name@example.com.';
  if (form.message.trim().length < 10) errors.message = 'Write a few words about what you need.';
  return errors;
}

function MessageForm() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('ready'); // ready, sending, sent, failed
  const trap = useRef(null);
  const note = useRef(null);

  const change = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };
  const finish = (next) => {
    setState(next);
    requestAnimationFrame(() => note.current?.focus());
  };
  const send = async (event) => {
    event.preventDefault();
    const found = check(form);
    setErrors(found);
    const wrong = Object.keys(found)[0];
    if (wrong) return document.getElementById(`contact-${wrong}`)?.focus();
    setState('sending');
    try {
      const reply = await fetch(site.formUrl, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, _gotcha: trap.current.value }),
      });
      if (!reply.ok) return finish('failed');
      setForm(empty);
      finish('sent');
    } catch {
      finish('failed');
    }
  };
  const field = { id: 'contact', form, errors, change, disabled: state === 'sending' };

  if (state === 'sent') {
    return (
      <div className="demo-form">
        <h2 ref={note} tabIndex={-1}>Message sent</h2>
        <p>Thank you. I will reply to your email address.</p>
        <button type="button" className="button quiet" onClick={() => setState('ready')}>Write another message</button>
      </div>
    );
  }
  return (
    <form className="demo-form" onSubmit={send} noValidate>
      <h2>Send a message</h2>
      <Field {...field} name="name" label="Your name" autoComplete="name" maxLength={80} />
      <Field {...field} name="email" label="Your email" type="email" autoComplete="email" maxLength={120} />
      <Field {...field} name="message" label="Your message" lines={6} maxLength={3000} />
      <input className="trap" ref={trap} name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {state === 'failed' && (
        <p className="error" ref={note} tabIndex={-1} role="alert">
          The message was not sent, and your text is still here. Try again{whatsapp && <>, or <a href={whatsapp}>use WhatsApp</a></>}.
        </p>
      )}
      {site.formUrl
        ? <button className="button" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'}</button>
        : <p><Missing>Formspree form link</Missing></p>}
      <p className="hint">Formspree, a form service, delivers your message to my email. Please do not send passwords or bank details.</p>
    </form>
  );
}

export default function Contact() {
  const ways = [
    ['WhatsApp', whatsapp, site.whatsapp, 'WhatsApp number'],
    ['Email', site.email && `mailto:${site.email}`, site.email, 'email address'],
    ['Call', site.phone && `tel:${site.phone.replace(/[^\d+]/g, '')}`, site.phone, 'phone number'],
    ['Book a meeting', site.bookingUrl, 'Choose a time', 'booking link'],
    ['Download my CV', site.cvFile, 'PDF', 'CV file'],
  ];
  return (
    <div className="contact-page">
      <div className="wrap">
        <div className="hero-text">
          <h1>Contact me</h1>
          <p>Write to me about a role, or about finance work you want to automate.</p>
        </div>
        <ul className="ways">
          {ways.map(([label, href, shown, need]) => (
            <li key={label}>
              {href ? <a href={href}><strong>{label}</strong><span>{shown}</span></a> : <div><strong>{label}</strong><Missing>{need}</Missing></div>}
            </li>
          ))}
        </ul>
        <MessageForm />
      </div>
    </div>
  );
}
