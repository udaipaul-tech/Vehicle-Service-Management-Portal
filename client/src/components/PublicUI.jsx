import { useEffect, useRef, useState } from 'react';

/* Scroll-reveal wrapper (fail-safe: content always becomes visible) */
export const Reveal = ({ children, delay = 0, className = '' }) => {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) { setShown(true); return; }
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) { setShown(true); return; }
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setShown(true); obs.disconnect(); } },
      { threshold: 0.1, rootMargin: '0px 0px -5% 0px' }
    );
    obs.observe(el);
    const t = setTimeout(() => setShown(true), 3000);
    return () => { obs.disconnect(); clearTimeout(t); };
  }, []);
  return (
    <div ref={ref} className={`reveal ${shown ? 'in-view' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
};

/* Consistent dark hero banner for public inner pages */
export const PageHero = ({ tag, title, subtitle, image = '/images/workshop-wide.jpg' }) => (
  <section className="relative overflow-hidden bg-slate-950 text-white">
    <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
    <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/80 to-slate-950" />
    <div className="relative max-w-7xl mx-auto px-4 lg:px-6 py-20 lg:py-24 text-center">
      {tag && (
        <span className="anim-fadeUp inline-block rounded-full bg-blue-500/15 border border-blue-400/30 text-cyan-300 text-xs font-bold tracking-[0.2em] px-4 py-1.5">
          {tag}
        </span>
      )}
      <h1 className="anim-fadeUp anim-delay-1 text-4xl lg:text-5xl font-extrabold mt-5">{title}</h1>
      {subtitle && <p className="anim-fadeUp anim-delay-2 text-slate-300 mt-4 max-w-2xl mx-auto text-lg">{subtitle}</p>}
    </div>
  </section>
);
