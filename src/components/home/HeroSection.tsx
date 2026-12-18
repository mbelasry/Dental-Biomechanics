import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { RotateCcw } from 'lucide-react';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { isWebGLAvailable } from '../../utils/webgl';

const HeroDentalScene = lazy(() => import('./HeroDentalScene'));

interface WebGLErrorBoundaryProps {
  onError: () => void;
  children: ReactNode;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

class HeroWebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  state: WebGLErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    this.props.onError();
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

function getInitialReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface HeroSectionProps {
  onNavigateAnchor: (id: string) => void;
}

export function HeroSection({ onNavigateAnchor }: HeroSectionProps) {
  const setActiveModule = useSimStore((s) => s.setActiveModule);
  const { t, term } = useT();
  const hero = t.shell.landing.hero;

  const [webGLSupported] = useState<boolean>(() => isWebGLAvailable());
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    getInitialReducedMotion(),
  );
  const [mode, setMode] = useState<'studio' | 'interactive3d'>(() =>
    isWebGLAvailable() && !getInitialReducedMotion() ? 'interactive3d' : 'studio',
  );
  const [shouldMount3D, setShouldMount3D] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [webGLError, setWebGLError] = useState(false);
  const [isOrbited, setIsOrbited] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const [isInViewport, setIsInViewport] = useState(true);
  const [isDocHidden, setIsDocHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );

  const heroVisualRef = useRef<HTMLDivElement | null>(null);

  // Subscribe to prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Progressive 3D enhancement scheduled after initial paint
  useEffect(() => {
    if (!webGLSupported || webGLError || mode !== 'interactive3d' || shouldMount3D) {
      return;
    }

    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(
        () => {
          setShouldMount3D(true);
        },
        { timeout: 600 },
      );
      return () => {
        if (typeof window.cancelIdleCallback === 'function') {
          window.cancelIdleCallback(idleId);
        }
      };
    }

    const timerId = window.setTimeout(() => {
      setShouldMount3D(true);
    }, 150);
    return () => {
      window.clearTimeout(timerId);
    };
  }, [mode, shouldMount3D, webGLError, webGLSupported]);

  // Pause 3D idle motion when hero is off-screen
  useEffect(() => {
    const el = heroVisualRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInViewport(entry.isIntersecting);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Pause 3D idle motion when browser tab is hidden
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibilityChange = () => {
      setIsDocHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleWebGLFailure = useCallback(() => {
    setWebGLError(true);
    setMode('studio');
    setSceneReady(false);
  }, []);

  const handleSelectStudio = () => {
    setMode('studio');
  };

  const handleSelectInteractive3D = () => {
    if (!webGLSupported || webGLError) return;
    setMode('interactive3d');
    setShouldMount3D(true);
  };

  const canUse3D = webGLSupported && !webGLError;
  const show3DLayer = canUse3D && mode === 'interactive3d' && shouldMount3D;
  const isPaused = !isInViewport || isDocHidden;

  return (
    <section className="bg-warm-porcelain border-b border-soft-limestone">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-10 md:pt-14 md:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left 5 Columns: Editorial Typography & CTAs */}
        <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-px bg-champagne-bronze shrink-0" aria-hidden="true" />
            <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-bronze-ink">
              {hero.eyebrow}
            </span>
          </div>

          <h1 className="font-editorial text-[36px] leading-[42px] md:text-[54px] md:leading-[58px] tracking-[-0.015em] font-medium text-deep-graphite text-balance">
            {hero.headlineStart}
            <em className="italic text-bronze-ink">{hero.headlineAccent}</em>
            {hero.headlineEnd}
          </h1>

          <p className="font-body text-[16px] leading-[26px] text-obsidian-muted max-w-prose text-pretty">
            {term(hero.supportingCopy)}
          </p>

          <div className="flex flex-wrap items-center gap-5 pt-1">
            <button
              type="button"
              data-testid="hero-primary-cta"
              onClick={() => setActiveModule('atlas')}
              className="px-6 py-2.5 rounded-[2px] bg-deep-graphite text-warm-porcelain font-headline font-medium text-[14px] leading-5 tracking-[0.01em] hover:bg-obsidian transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze-ink cursor-pointer"
            >
              {hero.primaryCta}
            </button>

            <a
              href="#modules"
              onClick={(e) => {
                e.preventDefault();
                onNavigateAnchor('modules');
              }}
              className="font-headline font-medium text-[14px] leading-5 text-deep-graphite border-b border-champagne-bronze pb-0.5 hover:text-bronze-ink transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze-ink"
            >
              {hero.secondaryCta}
            </a>
          </div>

          <div className="pt-4 border-t border-soft-limestone flex flex-wrap gap-4 font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-obsidian-muted">
            <span>{hero.supportingLine}</span>
          </div>
        </div>

        {/* Right 7 Columns: Zero-CLS Poster + Progressive Isolated 3D Arch */}
        <div className="lg:col-span-7 flex justify-center">
          <div
            ref={heroVisualRef}
            data-testid="hero-visual-stage"
            className="aspect-[1200/896] w-full max-w-[720px] rounded-[2px] border border-soft-limestone bg-warm-porcelain relative overflow-hidden"
          >
            {/* Immediate Studio Poster — always opacity-100 underneath for zero CLS */}
            <img
              src={hero.posterImage}
              alt={hero.posterAlt}
              width={1200}
              height={896}
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover opacity-100 select-none block"
            />

            {/* Lazy Progressive 3D Specimen Overlay */}
            {show3DLayer && (
              <div
                aria-hidden={mode !== 'interactive3d'}
                className={`absolute inset-0 transition-opacity duration-[450ms] ease-out ${
                  mode === 'interactive3d' && sceneReady
                    ? 'opacity-100 pointer-events-auto'
                    : 'opacity-0 pointer-events-none'
                }`}
              >
                <HeroWebGLErrorBoundary onError={handleWebGLFailure}>
                  <Suspense fallback={null}>
                    <HeroDentalScene
                      prefersReducedMotion={prefersReducedMotion}
                      isPaused={isPaused}
                      resetSignal={resetSignal}
                      onReady={handleSceneReady}
                      onOrbitChange={setIsOrbited}
                      onContextLost={handleWebGLFailure}
                    />
                  </Suspense>
                </HeroWebGLErrorBoundary>
              </div>
            )}

            {/* Discreet loading status only while 3D chunk/GLB is loading */}
            {show3DLayer && !sceneReady && (
              <div
                aria-live="polite"
                className="pointer-events-none absolute bottom-3 left-3 z-10 px-2.5 py-1 rounded-[2px] border border-soft-limestone bg-porcelain-pure/90 font-mono text-[10px] tracking-[0.06em] uppercase text-obsidian-muted"
              >
                {hero.modes.loading3d}
              </div>
            )}

            {/* Discreet Architectural Studio / 3D Switcher */}
            {canUse3D && (
              <div
                className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5"
                data-testid="hero-mode-switcher"
              >
                {mode === 'interactive3d' && isOrbited && (
                  <button
                    type="button"
                    onClick={() => setResetSignal((n) => n + 1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] border border-soft-limestone bg-porcelain-pure/95 text-deep-graphite font-mono text-[10.5px] tracking-[0.04em] hover:border-champagne-bronze transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze-ink cursor-pointer"
                  >
                    <RotateCcw size={11} strokeWidth={1.5} aria-hidden="true" />
                    <span>{hero.modes.resetView}</span>
                  </button>
                )}

                <div
                  role="group"
                  aria-label={hero.modes.interactive3d}
                  className="inline-flex items-center rounded-[2px] border border-soft-limestone bg-porcelain-pure/95 p-0.5"
                >
                  <button
                    type="button"
                    aria-pressed={mode === 'studio'}
                    onClick={handleSelectStudio}
                    className={`px-2.5 py-1 rounded-[2px] font-mono text-[10.5px] tracking-[0.04em] transition-colors duration-150 cursor-pointer ${
                      mode === 'studio'
                        ? 'bg-deep-graphite text-warm-porcelain'
                        : 'text-obsidian-muted hover:text-deep-graphite'
                    }`}
                  >
                    {hero.modes.studio}
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === 'interactive3d'}
                    onClick={handleSelectInteractive3D}
                    className={`px-2.5 py-1 rounded-[2px] font-mono text-[10.5px] tracking-[0.04em] transition-colors duration-150 cursor-pointer ${
                      mode === 'interactive3d'
                        ? 'bg-deep-graphite text-warm-porcelain'
                        : 'text-obsidian-muted hover:text-deep-graphite'
                    }`}
                  >
                    {hero.modes.interactive3d}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4-Column Architectural Capability Strip */}
      <div className="border-t border-soft-limestone bg-porcelain-pure">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x divide-soft-limestone">
          {hero.metrics.map((metric, idx) => (
            <div
              key={metric.index}
              className={`flex flex-col gap-1 ${
                idx === 0
                  ? 'lg:pr-6'
                  : idx === hero.metrics.length - 1
                    ? 'lg:pl-6'
                    : 'lg:px-6'
              }`}
            >
              <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-bronze-ink">
                {metric.index}
              </span>
              <span className="font-editorial text-[22px] leading-[28px] tracking-[-0.015em] font-medium text-deep-graphite tabular">
                {metric.value}
              </span>
              <span className="font-body text-[14px] leading-[21px] text-obsidian-muted">
                {metric.sub}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
