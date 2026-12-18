import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';

function readReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(readReducedMotion);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

function useRevealOnce(
  ref: { current: HTMLElement | null },
  reducedMotion: boolean,
): boolean {
  const [visible, setVisible] = useState<boolean>(
    () => reducedMotion || typeof IntersectionObserver === 'undefined',
  );

  useEffect(() => {
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    if (visible) return;

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -4% 0px',
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, ref, visible]);

  return visible;
}

export interface RevealProps {
  children: ReactNode;
  delayMs?: number;
  y?: number;
  className?: string;
  as?: 'div' | 'section' | 'article';
}

export function Reveal({
  children,
  delayMs = 0,
  y = 14,
  className = '',
  as = 'div',
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const visible = useRevealOnce(ref, reducedMotion);

  const style = {
    '--dm-delay': `${delayMs}ms`,
    '--dm-y': `${y}px`,
  } as CSSProperties;

  if (as === 'section') {
    return (
      <section
        ref={ref}
        data-reveal="true"
        data-visible={visible ? 'true' : 'false'}
        style={style}
        className={`dm-reveal ${className}`}
      >
        {children}
      </section>
    );
  }

  if (as === 'article') {
    return (
      <article
        ref={ref}
        data-reveal="true"
        data-visible={visible ? 'true' : 'false'}
        style={style}
        className={`dm-reveal ${className}`}
      >
        {children}
      </article>
    );
  }

  return (
    <div
      ref={ref}
      data-reveal="true"
      data-visible={visible ? 'true' : 'false'}
      style={style}
      className={`dm-reveal ${className}`}
    >
      {children}
    </div>
  );
}

export interface ArchitecturalRuleProps {
  className?: string;
  delayMs?: number;
  center?: boolean;
}

export function ArchitecturalRule({
  className = '',
  delayMs = 0,
  center = false,
}: ArchitecturalRuleProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const visible = useRevealOnce(ref, reducedMotion);

  const style = {
    '--dm-delay': `${delayMs}ms`,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-reveal="true"
      data-visible={visible ? 'true' : 'false'}
      style={style}
      className={`h-px w-full dm-rule-draw ${center ? 'dm-rule-draw-center' : ''} ${className}`}
    />
  );
}

export function LandingScrollProgress() {
  const reducedMotion = usePrefersReducedMotion();
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const bar = barRef.current;
      if (!bar) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-12 lg:top-14 left-0 right-0 h-[2px] z-20 pointer-events-none bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full bg-champagne-bronze origin-left"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}
