import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { usePrefersReducedMotion } from './landingMotion';

const IDLE_YAW_DEG = 1.6;
const IDLE_PITCH_DEG = 0.6;
const IDLE_DRIFT_PX = 2.5;
const POINTER_YAW_DEG = 4.5;
const POINTER_PITCH_DEG = 2.8;
const DRAG_YAW_DEG = 9.5;
const DRAG_PITCH_DEG = 5.5;
const SCROLL_YAW_DEG = 3.5;
const SCROLL_DRIFT_PX = 10;
const RETURN_DURATION_MS = 650;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function readFinePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(pointer: fine)').matches;
}

export function HeroSpecimenStage() {
  const setActiveModule = useSimStore((s) => s.setActiveModule);
  const { t, term } = useT();
  const hero = t.shell.landing.hero;
  const specimen = hero.specimen;
  const prefersReducedMotion = usePrefersReducedMotion();

  const [isFinePointer, setIsFinePointer] = useState<boolean>(readFinePointer);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isTilted, setIsTilted] = useState(false);
  const [activePinId, setActivePinId] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const tiltLayerRef = useRef<HTMLDivElement | null>(null);
  const specularLayerRef = useRef<HTMLDivElement | null>(null);
  const overlayLayerRef = useRef<HTMLDivElement | null>(null);

  const inViewportRef = useRef(true);
  const docHiddenRef = useRef(
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const pausedRef = useRef(isUserPaused);
  const draggingRef = useRef(false);
  const reducedRef = useRef(prefersReducedMotion);
  const finePointerRef = useRef(isFinePointer);

  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const dragStartRef = useRef({ x: 0, y: 0, yaw: 0, pitch: 0 });
  const dragTargetRef = useRef({ yaw: 0, pitch: 0 });
  const returningRef = useRef(false);
  const returnElapsedRef = useRef(0);
  const returnStartRef = useRef({ yaw: 0, pitch: 0 });

  const currentRef = useRef({ yaw: 0, pitch: 0, driftY: 0 });
  const scrollProgressRef = useRef(0);
  const idleTimeRef = useRef(0);

  useEffect(() => {
    pausedRef.current = isUserPaused;
  }, [isUserPaused]);

  useEffect(() => {
    reducedRef.current = prefersReducedMotion;
  }, [prefersReducedMotion]);

  useEffect(() => {
    finePointerRef.current = isFinePointer;
  }, [isFinePointer]);

  // Listen to pointer capability changes
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(pointer: fine)');
    setIsFinePointer(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsFinePointer(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Track hero viewport visibility & tab visibility
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) inViewportRef.current = entry.isIntersecting;
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibility = () => {
      docHiddenRef.current = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Subtle scroll-linked composition (guidelines §13.4)
  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      scrollProgressRef.current = 0;
      return;
    }

    const updateScroll = () => {
      const el = stageRef.current;
      if (!el) return;
      const h = Math.max(1, el.offsetHeight || window.innerHeight);
      const rect = el.getBoundingClientRect();
      // Progress from 0 at rest to 1 as hero exits the top
      const raw = clamp((-rect.top + 40) / h, 0, 1);
      scrollProgressRef.current = raw;
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [prefersReducedMotion]);

  // Direct DOM 60fps transform loop (zero React state updates per frame)
  useEffect(() => {
    if (prefersReducedMotion) {
      if (tiltLayerRef.current) {
        tiltLayerRef.current.style.transform =
          'rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
      }
      if (specularLayerRef.current) {
        specularLayerRef.current.style.background =
          'radial-gradient(circle at 50% 42%, rgba(255, 250, 240, 0.16) 0%, rgba(255, 250, 240, 0) 64%)';
      }
      if (overlayLayerRef.current) {
        overlayLayerRef.current.style.transform = 'translate3d(0, 0, 24px)';
      }
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const deltaSec = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const activeAmbient =
        inViewportRef.current &&
        !docHiddenRef.current &&
        !pausedRef.current &&
        !draggingRef.current &&
        !reducedRef.current;

      if (activeAmbient) {
        idleTimeRef.current += deltaSec;
      }

      const tSec = idleTimeRef.current;
      const idleYaw =
        pausedRef.current || draggingRef.current
          ? 0
          : IDLE_YAW_DEG * Math.sin((tSec * 2 * Math.PI) / 22);
      const idlePitch =
        pausedRef.current || draggingRef.current
          ? 0
          : IDLE_PITCH_DEG * Math.sin((tSec * 2 * Math.PI) / 19);
      const idleDrift =
        pausedRef.current || draggingRef.current
          ? 0
          : IDLE_DRIFT_PX * Math.sin((tSec * 2 * Math.PI) / 14);

      const scrollYaw = scrollProgressRef.current * SCROLL_YAW_DEG;
      const scrollDrift = scrollProgressRef.current * SCROLL_DRIFT_PX;

      let targetYaw = idleYaw + scrollYaw;
      let targetPitch = idlePitch;
      let targetDrift = idleDrift + scrollDrift;

      if (draggingRef.current) {
        targetYaw = dragTargetRef.current.yaw;
        targetPitch = dragTargetRef.current.pitch;
        targetDrift = scrollDrift;
      } else if (returningRef.current) {
        returnElapsedRef.current += deltaSec * 1000;
        const p = clamp(returnElapsedRef.current / RETURN_DURATION_MS, 0, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        const restYaw =
          idleYaw +
          scrollYaw +
          (finePointerRef.current ? pointerTargetRef.current.x * POINTER_YAW_DEG : 0);
        const restPitch =
          idlePitch +
          (finePointerRef.current ? -pointerTargetRef.current.y * POINTER_PITCH_DEG : 0);
        currentRef.current.yaw =
          returnStartRef.current.yaw + (restYaw - returnStartRef.current.yaw) * ease;
        currentRef.current.pitch =
          returnStartRef.current.pitch + (restPitch - returnStartRef.current.pitch) * ease;
        currentRef.current.driftY = targetDrift;

        if (p >= 1) {
          returningRef.current = false;
        }
      } else {
        if (finePointerRef.current) {
          targetYaw += pointerTargetRef.current.x * POINTER_YAW_DEG;
          targetPitch += -pointerTargetRef.current.y * POINTER_PITCH_DEG;
        }
        const alpha = 1 - Math.exp(-6.5 * deltaSec);
        currentRef.current.yaw += (targetYaw - currentRef.current.yaw) * alpha;
        currentRef.current.pitch += (targetPitch - currentRef.current.pitch) * alpha;
        currentRef.current.driftY += (targetDrift - currentRef.current.driftY) * alpha;
      }

      const yaw = currentRef.current.yaw;
      const pitch = currentRef.current.pitch;
      const driftY = currentRef.current.driftY;

      if (tiltLayerRef.current) {
        tiltLayerRef.current.style.transform = `rotateX(${pitch.toFixed(3)}deg) rotateY(${yaw.toFixed(3)}deg) translate3d(0, ${driftY.toFixed(2)}px, 0)`;
      }

      if (specularLayerRef.current) {
        const sx = clamp(50 - yaw * 4.2, 16, 84);
        const sy = clamp(42 + pitch * 5.0, 14, 78);
        specularLayerRef.current.style.background = `radial-gradient(circle at ${sx.toFixed(1)}% ${sy.toFixed(1)}%, rgba(255, 250, 240, 0.22) 0%, rgba(255, 250, 240, 0.05) 34%, rgba(255, 250, 240, 0) 68%)`;
      }

      if (overlayLayerRef.current) {
        const px = yaw * 1.1;
        const py = -pitch * 0.9;
        overlayLayerRef.current.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 24px)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion]);

  const handleResetView = useCallback(() => {
    dragTargetRef.current = { yaw: 0, pitch: 0 };
    pointerTargetRef.current = { x: 0, y: 0 };
    returnStartRef.current = {
      yaw: currentRef.current.yaw,
      pitch: currentRef.current.pitch,
    };
    returnElapsedRef.current = 0;
    returningRef.current = !prefersReducedMotion;
    setIsTilted(false);
    setActivePinId(null);
  }, [prefersReducedMotion]);

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el || prefersReducedMotion) return;

    if (draggingRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      dragTargetRef.current = {
        yaw: clamp(dragStartRef.current.yaw + dx * 0.08, -DRAG_YAW_DEG, DRAG_YAW_DEG),
        pitch: clamp(
          dragStartRef.current.pitch - dy * 0.06,
          -DRAG_PITCH_DEG,
          DRAG_PITCH_DEG,
        ),
      };
      return;
    }

    if (e.pointerType === 'touch' || !isFinePointer) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerTargetRef.current = {
      x: clamp(nx, -1, 1),
      y: clamp(ny, -1, 1),
    };
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    // Do not initiate drag on touch scroll unless dragging inside stage with mouse/pen
    if (e.pointerType === 'touch') return;
    if (e.button !== 0) return;

    const target = e.target as HTMLElement;
    if (target.closest('button, a')) return;

    draggingRef.current = true;
    returningRef.current = false;
    setIsDragging(true);
    setIsTilted(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      yaw: currentRef.current.yaw,
      pitch: currentRef.current.pitch,
    };
    dragTargetRef.current = {
      yaw: currentRef.current.yaw,
      pitch: currentRef.current.pitch,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    returnStartRef.current = {
      yaw: currentRef.current.yaw,
      pitch: currentRef.current.pitch,
    };
    returnElapsedRef.current = 0;
    returningRef.current = true;
    setIsTilted(false);
  };

  const handlePointerLeave = () => {
    if (draggingRef.current) return;
    pointerTargetRef.current = { x: 0, y: 0 };
  };

  return (
    <div
      ref={stageRef}
      data-testid="hero-visual-stage"
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setActivePinId(null);
        }
      }}
      style={{ perspective: '1200px' }}
      className={`dm-specimen-in aspect-[1200/896] w-full max-w-[720px] rounded-[2px] border border-soft-limestone bg-warm-porcelain relative overflow-hidden select-none shadow-[0_24px_60px_-34px_rgba(32,42,53,0.22)] ${
        prefersReducedMotion
          ? 'cursor-default'
          : isDragging
            ? 'cursor-grabbing'
            : 'cursor-grab'
      }`}
    >
      {/* Multi-depth 3D Plane */}
      <div
        ref={tiltLayerRef}
        data-testid="hero-specimen-plane"
        className="absolute inset-0 will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          transform: 'rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)',
        }}
      >
        {/* Layer 0: Exact Luxury Porcelain & Bronze Specimen Artwork (4K WebP + JPEG fallback) */}
        <picture className="absolute inset-0 block w-full h-full pointer-events-none">
          <source srcSet="/images/landing/hero-dental-arch.webp" type="image/webp" />
          <img
            src={hero.posterImage}
            alt={hero.posterAlt}
            width={3840}
            height={2868}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            draggable={false}
            className="w-full h-full object-cover scale-[1.055] pointer-events-none block"
            style={{ transform: 'translateZ(0px) scale(1.055)' }}
          />
        </picture>

        {/* Layer 1: Warm Porcelain Studio Specular Sheen */}
        <div
          ref={specularLayerRef}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none mix-blend-soft-light"
          style={{
            transform: 'translateZ(10px)',
            background:
              'radial-gradient(circle at 50% 42%, rgba(255, 250, 240, 0.18) 0%, rgba(255, 250, 240, 0) 66%)',
          }}
        />

        {/* Layer 2: Precision Champagne-Bronze Architectural Overlay */}
        <div
          ref={overlayLayerRef}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{ transform: 'translateZ(24px)' }}
        >
          <svg
            viewBox="0 0 1200 896"
            fill="none"
            className="w-full h-full opacity-75"
          >
            {/* 4 Architectural Corner Brackets */}
            <path
              d="M36 72V36H72M1128 36H1164V72M36 824V860H72M1128 860H1164V824"
              stroke="#B58B59"
              strokeWidth="1.15"
              strokeOpacity="0.52"
            />
            {/* Delicate Elliptical Orbital Guide */}
            <ellipse
              cx="605"
              cy="462"
              rx="452"
              ry="292"
              transform="rotate(-9 605 462)"
              stroke="#B58B59"
              strokeWidth="0.9"
              strokeOpacity="0.28"
            />
            {/* Subtle Animated Bronze Focus Trace */}
            {!prefersReducedMotion && !isUserPaused && (
              <ellipse
                cx="605"
                cy="462"
                rx="452"
                ry="292"
                pathLength={100}
                transform="rotate(-9 605 462)"
                stroke="#B58B59"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeOpacity="0.65"
                className="dm-orbit-pulse"
              />
            )}
          </svg>
        </div>

        {/* Layer 3: Interactive Anatomical Landmark Pins */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ transform: 'translateZ(34px)' }}
        >
          {specimen.hotspots.map((pin) => {
            const isOpen = activePinId === pin.id;
            const alignRight = pin.align === 'right';
            return (
              <div
                key={pin.id}
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto"
              >
                <button
                  type="button"
                  data-testid={`hero-hotspot-${pin.id}`}
                  aria-label={`${pin.moduleLabel} — ${term(pin.label)}`}
                  onPointerDown={(e) => e.stopPropagation()}
                  onMouseEnter={() => setActivePinId(pin.id)}
                  onMouseLeave={() =>
                    setActivePinId((prev) => (prev === pin.id ? null : prev))
                  }
                  onFocus={() => setActivePinId(pin.id)}
                  onBlur={() =>
                    setActivePinId((prev) => (prev === pin.id ? null : prev))
                  }
                  onClick={() => setActiveModule(pin.id)}
                  className="relative flex items-center justify-center w-7 h-7 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze-ink cursor-pointer group"
                >
                  {/* Subtle expanding champagne-bronze ring */}
                  {!prefersReducedMotion && !isUserPaused && (
                    <span
                      aria-hidden="true"
                      className="dm-pin-pulse absolute left-1/2 top-1/2 w-3.5 h-3.5 rounded-full border border-champagne-bronze pointer-events-none"
                    />
                  )}
                  {/* Outer architectural ring */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full border transition-transform duration-200 bg-porcelain-pure/70 ${
                      isOpen
                        ? 'border-deep-graphite scale-115'
                        : 'border-champagne-bronze group-hover:scale-110'
                    }`}
                  />
                  {/* Bronze core dot */}
                  <span
                    aria-hidden="true"
                    className={`relative w-[7px] h-[7px] rounded-full transition-colors duration-200 ${
                      isOpen ? 'bg-deep-graphite' : 'bg-bronze-ink'
                    }`}
                  />
                </button>

                {/* Editorial Callout Tooltip */}
                <div
                  role="tooltip"
                  className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap px-2.5 py-1.5 rounded-[2px] border border-soft-limestone bg-porcelain-pure/95 shadow-[0_8px_24px_-12px_rgba(32,42,53,0.28)] pointer-events-none transition-all duration-200 ease-out ${
                    alignRight ? 'right-full mr-2' : 'left-full ml-2'
                  } ${
                    isOpen
                      ? 'opacity-100 translate-x-0'
                      : alignRight
                        ? 'opacity-0 translate-x-1.5'
                        : 'opacity-0 -translate-x-1.5'
                  }`}
                >
                  <span className="block font-mono text-[9.5px] leading-3 tracking-[0.08em] uppercase text-bronze-ink">
                    {pin.code}
                  </span>
                  <span className="block font-headline text-[12px] leading-4 font-semibold text-deep-graphite">
                    {term(pin.label)}
                  </span>
                  <span className="block font-mono text-[10px] leading-3.5 text-obsidian-muted">
                    {pin.moduleLabel} →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Discreet Bottom Architectural Bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-3 flex items-center justify-between gap-2 bg-gradient-to-t from-warm-porcelain/78 via-warm-porcelain/20 to-transparent">
        <span className="hidden sm:inline-flex items-center gap-2 font-mono text-[10px] leading-4 tracking-[0.08em] uppercase text-obsidian-muted px-2 py-1 rounded-[2px] bg-porcelain-pure/85 border border-soft-limestone/80">
          <span className="w-1.5 h-1.5 rounded-full bg-champagne-bronze" aria-hidden="true" />
          {isFinePointer && !prefersReducedMotion ? specimen.dragHint : specimen.caption}
        </span>

        <div className="pointer-events-auto ml-auto flex items-center gap-1.5">
          {isTilted && (
            <button
              type="button"
              onClick={handleResetView}
              aria-label={hero.modes.resetView}
              title={hero.modes.resetView}
              className="inline-flex items-center justify-center w-7 h-7 rounded-[2px] border border-soft-limestone bg-porcelain-pure/92 text-deep-graphite hover:border-champagne-bronze transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze-ink cursor-pointer"
            >
              <RotateCcw size={12} strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}

          <div className="inline-flex items-center rounded-[2px] border border-soft-limestone bg-porcelain-pure/92 p-0.5 gap-0.5">
            {!prefersReducedMotion && (
              <button
                type="button"
                data-testid="hero-motion-toggle"
                onClick={() => setIsUserPaused((prev) => !prev)}
                aria-pressed={isUserPaused}
                aria-label={isUserPaused ? specimen.resumeMotion : specimen.pauseMotion}
                title={isUserPaused ? specimen.resumeMotion : specimen.pauseMotion}
                className="inline-flex items-center justify-center w-6 h-6 rounded-[2px] text-deep-graphite hover:bg-limestone-tint transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-bronze-ink cursor-pointer"
              >
                {isUserPaused ? (
                  <Play size={11} strokeWidth={1.6} aria-hidden="true" />
                ) : (
                  <Pause size={11} strokeWidth={1.6} aria-hidden="true" />
                )}
              </button>
            )}
            <button
              type="button"
              data-testid="hero-open-atlas-btn"
              onClick={() => setActiveModule('atlas')}
              className="group inline-flex items-center gap-1.5 px-2.5 h-6 rounded-[2px] bg-deep-graphite text-warm-porcelain font-mono text-[10px] tracking-[0.06em] uppercase hover:bg-obsidian transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-bronze-ink cursor-pointer"
            >
              <span>{specimen.open3d}</span>
              <ArrowRight
                size={11}
                strokeWidth={1.6}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
