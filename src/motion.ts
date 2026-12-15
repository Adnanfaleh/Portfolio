import { useEffect, useRef, useState } from 'react';

export const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isStill = () => document.documentElement.classList.contains('still');

const BURST = ['hsl(168 41% 34%)', 'hsl(14 72% 56%)', '#e4c283', 'hsl(168 41% 54%)'];

/** A burst of small balls from the centre of an element (used when a role is picked). */
export function burst(el: Element) {
  if (prefersReduced() || isStill()) return;
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let n = 0; n < 16; n++) {
    const d = document.createElement('i');
    d.className = 'burst';
    d.style.background = BURST[n % 4];
    document.body.appendChild(d);
    const ang = (n / 16) * Math.PI * 2 + Math.random() * 0.4, dist = 60 + Math.random() * 70, sz = 0.5 + Math.random();
    d.animate(
      [{ transform: `translate(${cx}px,${cy}px) scale(${sz})`, opacity: 1 }, { transform: `translate(${cx + Math.cos(ang) * dist}px,${cy + Math.sin(ang) * dist}px) scale(0)`, opacity: 0 }],
      { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.2,.7,.2,1)' },
    ).onfinish = () => d.remove();
  }
}

/** Page-wide motion: ripple on press, magnetic buttons, 3D tilt of the orbit stages, header scroll progress. */
export function useMotionLayer() {
  useEffect(() => {
    const cleanups: (() => void)[] = [];
    const on = <K extends keyof DocumentEventMap>(t: Document | Window | Element, ev: K, fn: (e: DocumentEventMap[K]) => void, opts?: AddEventListenerOptions) => {
      t.addEventListener(ev, fn as EventListener, opts);
      cleanups.push(() => t.removeEventListener(ev, fn as EventListener, opts));
    };

    // Scroll progress along the header
    const prog = document.getElementById('prog');
    const onScroll = () => {
      if (!prog) return;
      const max = document.documentElement.scrollHeight - innerHeight;
      prog.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    cleanups.push(() => window.removeEventListener('scroll', onScroll));
    onScroll();

    // Ripple where a button is pressed
    on(document, 'pointerdown', (e) => {
      const b = (e.target as Element).closest<HTMLElement>('.pill, .icon-btn, .search-btn, .role, .now');
      if (!b || isStill()) return;
      const r = b.getBoundingClientRect(), s = document.createElement('span');
      s.className = 'ripple';
      s.style.left = e.clientX - r.left + 'px';
      s.style.top = e.clientY - r.top + 'px';
      b.appendChild(s);
      setTimeout(() => s.remove(), 650);
    });

    if (!matchMedia('(pointer: fine)').matches || prefersReduced()) return () => cleanups.forEach((c) => c());

    // Magnetic buttons lean toward the cursor
    let last: HTMLElement | null = null;
    on(document, 'pointermove', (e) => {
      const b = (e.target as Element).closest<HTMLElement>('.mag, .pill, .icon-btn, .search-btn');
      if (last && last !== b) last.style.translate = '';
      last = b;
      if (!b || isStill()) return;
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
      b.style.translate = `${(x * 10).toFixed(1)}px ${(y * 8).toFixed(1)}px`;
    });

    // Each orbit stage tilts in 3D toward the cursor
    document.querySelectorAll<HTMLElement>('.stage').forEach((stage) => {
      const host = stage.closest('section');
      if (!host) return;
      const tracks = () => stage.querySelectorAll<HTMLElement>('.track');
      on(host, 'pointermove', (e) => {
        if (isStill()) return;
        const r = stage.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) / innerWidth, y = (e.clientY - (r.top + r.height / 2)) / innerHeight;
        tracks().forEach((t, i) => {
          t.style.setProperty('--ty', (x * (12 + i * 6)).toFixed(2) + 'deg');
          t.style.setProperty('--tx', (-y * (12 + i * 6)).toFixed(2) + 'deg');
        });
      });
      on(host, 'pointerleave', () => tracks().forEach((t) => { t.style.removeProperty('--tx'); t.style.removeProperty('--ty'); }));
    });

    return () => cleanups.forEach((c) => c());
  }, []);
}

/** Adds the "in" class once the element scrolls into view. */
export function useReveal<T extends HTMLElement>(delay = 0) {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(() => prefersReduced());
  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }), { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);
  return { ref, className: shown ? 'rv in' : 'rv', style: { transitionDelay: `${delay}ms` } };
}

/** Counts a number up from zero the first time it is seen ("~35" keeps its tilde). */
export function useCountUp(raw: string) {
  const ref = useRef<HTMLElement>(null);
  const [text, setText] = useState(raw);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced()) return;
    const pre = raw.startsWith('~') ? '~' : '', end = parseInt(raw.replace(/\D/g, ''), 10);
    if (!end) return;
    setText(pre + '0');
    let raf = 0;
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (now: number) => {
        const k = Math.min(1, (now - t0) / 1200), e = 1 - (1 - k) ** 3;
        setText(pre + Math.round(end * e));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [raw]);
  return { ref, text };
}
