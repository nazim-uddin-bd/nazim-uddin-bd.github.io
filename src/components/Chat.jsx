import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { reply, suggested } from '../answers.js';
import { site } from '../content.js';

const PAGES = { 'Contact page': '/contact/', 'Projects page': '/projects/', 'About page': '/about/' };

// `question` is filled into WhatsApp or email when the chat has no answer. The visitor still has to send it.
function links(names, question) {
  const said = question ? encodeURIComponent(question) : '';
  const outside = {
    WhatsApp: site.whatsapp && `https://wa.me/${site.whatsapp.replace(/\D/g, '')}${said && `?text=${said}`}`,
    Email: site.email && `mailto:${site.email}${said && `?subject=Question%20from%20your%20website&body=${said}`}`,
    Call: site.phone && `tel:${site.phone.replace(/[^\d+]/g, '')}`,
    LinkedIn: site.linkedin,
    'Book a meeting': site.bookingUrl,
    'Download CV': site.cvFile,
  };
  return names.map((name) => ({ name, page: PAGES[name], href: outside[name] })).filter((l) => l.page || l.href);
}

function Suggestions({ questions, ask }) {
  return (
    <div className="chat-more">
      {questions.map((q) => <button type="button" key={q} onClick={() => ask(q)}>{q}</button>)}
    </div>
  );
}

export default function Chat({ messages, setMessages, close }) {
  const [text, setText] = useState('');
  const heading = useRef(null);
  const input = useRef(null);
  const log = useRef(null);

  useEffect(() => {
    // On a phone, focusing the box would open the keyboard over the suggestions.
    (window.matchMedia('(hover: hover)').matches ? input : heading).current.focus();
  }, []);
  useEffect(() => {
    const asked = log.current.querySelectorAll('.chat-asked');
    // Show the newest question at the top, with its answer below it.
    if (asked.length) log.current.scrollTop = asked[asked.length - 1].offsetTop - log.current.offsetTop - 16;
  }, [messages]);

  const ask = (question) => {
    const q = question.trim();
    if (!q) return input.current.focus();
    setMessages((m) => [...m, { question: q, ...reply(q) }]);
    setText('');
  };
  // On a phone the chat covers the page, so close it when a page is opened.
  const leave = () => window.matchMedia('(max-width: 560px)').matches && close();

  return (
    <section className="chat" role="dialog" aria-labelledby="chat-title" onKeyDown={(e) => e.key === 'Escape' && close()}>
      <div className="chat-head">
        <div>
          <h2 id="chat-title" ref={heading} tabIndex={-1}>Ask about {site.name}</h2>
          <p>Automatic assistant with prepared answers</p>
        </div>
        <button type="button" onClick={close}>Close</button>
      </div>
      <div className="chat-log" ref={log} role="log" tabIndex={0} aria-label="Chat messages">
        <div>
          <p className="chat-reply">Ask about projects, experience, skills or how to get in touch.</p>
          <Suggestions questions={suggested} ask={ask} />
        </div>
        {messages.flatMap((m, i) => [
          <p className="chat-asked" key={`q${i}`}>{m.question}</p>,
          <div key={`a${i}`}>
            <p className="chat-reply">{m.answer}</p>
            {(m.page || m.buttons.length > 0) && (
              <div className="chat-links">
                {m.page && <Link to={m.page} onClick={leave} viewTransition>Open the project</Link>}
                {links(m.buttons, m.unknown && m.question).map((l) => l.page
                  ? <Link key={l.name} to={l.page} onClick={leave} viewTransition>{l.name}</Link>
                  : <a key={l.name} href={l.href} download={l.name === 'Download CV' || undefined}>{l.name}</a>)}
              </div>
            )}
            {m.more.length > 0 && <Suggestions questions={m.more} ask={ask} />}
          </div>,
        ])}
      </div>
      <form className="chat-form" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
        <input ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={300} autoComplete="off"
          aria-label="Your question" placeholder="Type your question" enterKeyHint="send" />
        <button className="button" type="submit">Ask</button>
      </form>
    </section>
  );
}
