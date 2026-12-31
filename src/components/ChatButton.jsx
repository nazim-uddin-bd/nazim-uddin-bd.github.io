import { lazy, Suspense, useEffect, useRef, useState } from 'react';

// The chat is downloaded only when a visitor opens it, so it does not slow the pages down.
const Chat = lazy(() => import('./Chat.jsx'));

export default function ChatButton() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const button = useRef(null);
  const used = useRef(false);
  useEffect(() => {
    if (open) used.current = true;
    else if (used.current) button.current.focus({ preventScroll: true });
  }, [open]);
  return open ? (
    <Suspense fallback={null}><Chat messages={messages} setMessages={setMessages} close={() => setOpen(false)} /></Suspense>
  ) : (
    <button ref={button} type="button" className="chat-open" onClick={() => setOpen(true)}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
      </svg>
      <span>Ask a question</span>
    </button>
  );
}
