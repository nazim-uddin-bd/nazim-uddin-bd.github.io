import { useEffect, useRef } from 'react';

// Hero background: ruled ledger lines that ripple and bend around the pointer,
// with small entries travelling along them. Stops when off screen.
export default function LedgerField() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const GAP = 36;
    let w = 0, h = 0, frame = 0, visible = true;
    let text = { left: 0, right: 0, top: 0, bottom: 0 }; // entries never cross the words
    const pointer = { x: -999, y: -999, tx: -999, ty: -999 };
    const entries = Array.from({ length: 16 }, (_, i) => ({
      row: (i * 7) % 24, x: (i * 0.377) % 1, speed: 0.00003 + (i % 5) * 0.000012, len: 14 + (i % 4) * 9,
    }));

    const yAt = (x, row, t) => {
      const base = row * GAP + 10;
      const wave = Math.sin(x * 0.006 + t * 0.0005 + row * 0.42) * 6;
      const dx = x - pointer.x, dy = base - pointer.y;
      const near = Math.exp(-(dx * dx + dy * dy) / 16000);
      return base + wave + Math.sign(dy || 1) * near * 22;
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      const rows = Math.ceil(h / GAP) + 1;
      ctx.strokeStyle = 'rgba(2,73,80,.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        for (let x = 0; x <= w + 18; x += 18) {
          const y = yAt(x, r, t);
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
      }
      ctx.stroke();
      ctx.strokeStyle = '#0FA4AF';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (const e of entries) {
        const row = e.row % rows;
        const x = ((e.x + t * e.speed) % 1.1) * w - 40;
        const y = row * GAP + 10;
        if (x + e.len > text.left && x < text.right && y > text.top && y < text.bottom) continue;
        ctx.moveTo(x, yAt(x, row, t));
        ctx.lineTo(x + e.len, yAt(x + e.len, row, t));
      }
      ctx.stroke();
    };

    const loop = (t) => {
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;
      draw(t);
      frame = visible && !still.matches ? requestAnimationFrame(loop) : 0;
    };
    const start = () => { if (!frame) frame = requestAnimationFrame(loop); };

    const resize = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const c = canvas.getBoundingClientRect();
      const b = canvas.parentElement.querySelector('.hero-text').getBoundingClientRect();
      text = { left: b.left - c.left - 20, right: b.right - c.left, top: b.top - c.top - 50, bottom: b.bottom - c.top + 50 };
      start();
    });
    const inView = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); });
    const move = (e) => {
      const b = canvas.getBoundingClientRect();
      if (pointer.tx < -900) { pointer.x = e.clientX - b.left; pointer.y = e.clientY - b.top; }
      pointer.tx = e.clientX - b.left; pointer.ty = e.clientY - b.top;
    };
    resize.observe(canvas);
    inView.observe(canvas);
    still.addEventListener('change', start);
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      inView.disconnect();
      still.removeEventListener('change', start);
      window.removeEventListener('pointermove', move);
    };
  }, []);
  return <canvas ref={ref} className="ledger-field" aria-hidden="true" />;
}
