import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ErrorInfo,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RotateCcw } from 'lucide-react';
import * as THREE from 'three';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';

export type CameraPresetId = 'frontal' | 'lateral' | 'occlusal' | 'lingual' | 'reset';

export interface CameraPresetTarget {
  position: [number, number, number];
  target: [number, number, number];
}

export interface Dental3DViewerProps {
  /** Initial / reset camera pose */
  defaultPreset?: CameraPresetId;
  /** Optional custom camera coordinates per preset */
  presets?: Partial<Record<CameraPresetId, CameraPresetTarget>>;
  /** Optional external camera preset trigger */
  activePreset?: CameraPresetId;
  onPresetChange?: (preset: CameraPresetId) => void;
  /** Invoked when WebGL fails, errors inside WebGLErrorBoundary, or fires webglcontextlost */
  onWebGLError?: () => void;
  /** Optional compact module-specific 3D tools/layers popover or pill rendered at top-right of the 3D pane */
  toolsOverlay?: ReactNode;
  /** Optional simulated/educational notice rendered as a compact pill below CameraPresetControls */
  simulatedNotice?: string;
  /** Show/hide the CC BY credit pill inside the 3D pane (default true) */
  showCreditBadge?: boolean;
  /** Render studio ContactShadows below static specimens in Specimen mode (default true) */
  showContactShadows?: boolean;
  /** World Y height for ContactShadows plane (default -1.65) */
  contactShadowY?: number;
  /** ContactShadows bake frame count (default 1) */
  contactShadowFrames?: number;
  /** Invoked when clicking empty canvas background */
  onPointerMissed?: () => void;
  /** Optional non-panning HUD overlay (e.g. hover tooltips) */
  hudOverlay?: ReactNode;
  /** Controls OrbitControls pan (default true) */
  enablePan?: boolean;
  /** Extra CSS class on root container */
  className?: string;
  children: ReactNode;
}

const DEFAULT_CAMERA_PRESETS: Record<CameraPresetId, CameraPresetTarget> = {
  frontal: { position: [0, 0.7, 6.2], target: [0, 0, 0] },
  lateral: { position: [6.0, 0.6, 0.3], target: [0, 0, 0] },
  occlusal: { position: [0, 6.2, 0.45], target: [0, 0, 0] },
  lingual: { position: [0, 0.7, -6.2], target: [0, 0, 0] },
  reset: { position: [0, 0.7, 6.2], target: [0, 0, 0] },
};

const PRESET_ORDER: readonly CameraPresetId[] = [
  'frontal',
  'lateral',
  'occlusal',
  'lingual',
  'reset',
];

interface ErrorBoundaryProps {
  onError?: () => void;
  fallbackText: string;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    this.props.onError?.();
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-[#07080A] text-[var(--stage-ink-muted)] text-[12px] px-4 text-center">
          {this.props.fallbackText}
        </div>
      );
    }
    return this.props.children;
  }
}

interface CameraRigProps {
  targetPose: CameraPresetTarget;
  poseVersion: number;
  enablePan: boolean;
}

function CameraRig({ targetPose, poseVersion, enablePan }: CameraRigProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls> | null>(null);
  const { camera } = useThree();

  const desiredPosRef = useRef(new THREE.Vector3(...targetPose.position));
  const desiredTargetRef = useRef(new THREE.Vector3(...targetPose.target));
  const isTweeningRef = useRef(false);
  const lastVersionRef = useRef(-1);

  useEffect(() => {
    if (lastVersionRef.current !== poseVersion) {
      desiredPosRef.current.set(...targetPose.position);
      desiredTargetRef.current.set(...targetPose.target);
      isTweeningRef.current = lastVersionRef.current !== -1;
      if (lastVersionRef.current === -1) {
        camera.position.set(...targetPose.position);
        if (controlsRef.current) {
          controlsRef.current.target.set(...targetPose.target);
          controlsRef.current.update();
        }
      }
      lastVersionRef.current = poseVersion;
    }
  }, [camera, poseVersion, targetPose]);

  // Respond to global keyboard viewport commands (+, -, 0)
  useEffect(() => {
    const onCommand = (e: Event) => {
      const detail = (e as CustomEvent<{ type?: string }>).detail;
      if (!detail?.type || !controlsRef.current) return;
      const ctrl = controlsRef.current;

      if (detail.type === 'reset') {
        desiredPosRef.current.set(...targetPose.position);
        desiredTargetRef.current.set(...targetPose.target);
        isTweeningRef.current = true;
        return;
      }

      if (detail.type === 'zoomIn' || detail.type === 'zoomOut') {
        isTweeningRef.current = false;
        const offset = camera.position.clone().sub(ctrl.target);
        const factor = detail.type === 'zoomIn' ? 0.82 : 1.22;
        const nextLen = THREE.MathUtils.clamp(offset.length() * factor, 0.85, 18);
        offset.setLength(nextLen);
        camera.position.copy(ctrl.target).add(offset);
        ctrl.update();
      }
    };

    window.addEventListener('dental:viewport-command', onCommand);
    return () => window.removeEventListener('dental:viewport-command', onCommand);
  }, [camera, targetPose]);

  useFrame((_, delta) => {
    const ctrl = controlsRef.current;
    if (!ctrl || !isTweeningRef.current) return;

    const alpha = 1 - Math.exp(-9 * Math.min(delta, 0.05));
    camera.position.lerp(desiredPosRef.current, alpha);
    ctrl.target.lerp(desiredTargetRef.current, alpha);
    ctrl.update();

    if (
      camera.position.distanceTo(desiredPosRef.current) < 0.004 &&
      ctrl.target.distanceTo(desiredTargetRef.current) < 0.004
    ) {
      camera.position.copy(desiredPosRef.current);
      ctrl.target.copy(desiredTargetRef.current);
      ctrl.update();
      isTweeningRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan={enablePan}
      minDistance={0.8}
      maxDistance={18}
      onStart={() => {
        isTweeningRef.current = false;
      }}
    />
  );
}

function ViewerFallbackLoader({ text }: { text: string }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-2.5 bg-[#07080A] text-[var(--stage-ink-muted)] px-4">
      <div className="w-5 h-5 rounded-full border-2 border-[var(--stage-border)] border-t-[var(--accent-amber-bright)] animate-spin" />
      <span className="text-[11.5px] font-medium tracking-[0.01em] text-center">{text}</span>
    </div>
  );
}

export function Dental3DViewer({
  defaultPreset = 'frontal',
  presets,
  activePreset,
  onPresetChange,
  onWebGLError,
  toolsOverlay,
  simulatedNotice,
  showCreditBadge = true,
  showContactShadows = true,
  contactShadowY = -1.65,
  contactShadowFrames = 1,
  onPointerMissed,
  hudOverlay,
  enablePan = true,
  className = '',
  children,
}: Dental3DViewerProps): ReactElement {
  const { t } = useT();
  const renderStyle = useSimStore((s) => s.renderStyle);
  const viewMode = useSimStore((s) => s.viewMode);

  const [internalPreset, setInternalPreset] = useState<CameraPresetId>(defaultPreset);
  const [poseVersion, setPoseVersion] = useState(0);
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const contextLostHandlerRef = useRef<((e: Event) => void) | null>(null);

  const resolvedPresets = useMemo<Record<CameraPresetId, CameraPresetTarget>>(() => {
    const base = {
      frontal: presets?.frontal ?? DEFAULT_CAMERA_PRESETS.frontal,
      lateral: presets?.lateral ?? DEFAULT_CAMERA_PRESETS.lateral,
      occlusal: presets?.occlusal ?? DEFAULT_CAMERA_PRESETS.occlusal,
      lingual: presets?.lingual ?? DEFAULT_CAMERA_PRESETS.lingual,
      reset: presets?.reset ?? presets?.[defaultPreset] ?? DEFAULT_CAMERA_PRESETS[defaultPreset],
    };
    return base;
  }, [defaultPreset, presets]);

  const currentPreset = activePreset ?? internalPreset;
  const targetPose = resolvedPresets[currentPreset] ?? resolvedPresets[defaultPreset];

  useEffect(() => {
    if (activePreset !== undefined) {
      setPoseVersion((v) => v + 1);
    }
  }, [activePreset]);

  const handleSelectPreset = useCallback(
    (preset: CameraPresetId) => {
      const nextPreset = preset === 'reset' ? defaultPreset : preset;
      setInternalPreset(nextPreset);
      setPoseVersion((v) => v + 1);
      onPresetChange?.(preset);
    },
    [defaultPreset, onPresetChange],
  );

  useEffect(() => {
    return () => {
      if (canvasElRef.current && contextLostHandlerRef.current) {
        canvasElRef.current.removeEventListener(
          'webglcontextlost',
          contextLostHandlerRef.current,
        );
      }
    };
  }, []);

  const backgroundColor =
    renderStyle === 'radiograph'
      ? '#030508'
      : renderStyle === 'blueprint'
        ? '#060A12'
        : '#07080A';

  const creditPositionClass = 'bottom-2 left-2 sm:bottom-2.5 sm:left-3 z-10';

  return (
    <div
      data-stage-canvas="true"
      className={`relative w-full h-full bg-[#07080A] overflow-hidden select-none ${className}`}
    >
      <WebGLErrorBoundary
        onError={onWebGLError}
        fallbackText={t.shell.viewer3d.webglFallbackToast}
      >
        <Suspense fallback={<ViewerFallbackLoader text={t.shell.viewer3d.loading} />}>
          <Canvas
            dpr={[1, 2]}
            gl={{
              antialias: true,
              preserveDrawingBuffer: true,
              powerPreference: 'high-performance',
              localClippingEnabled: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.08,
            }}
            camera={{
              fov: 36,
              near: 0.05,
              far: 200,
              position: targetPose.position,
            }}
            onPointerMissed={onPointerMissed}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 1.08;
              const domEl = gl.domElement;
              if (canvasElRef.current && contextLostHandlerRef.current) {
                canvasElRef.current.removeEventListener(
                  'webglcontextlost',
                  contextLostHandlerRef.current,
                );
              }
              const handleLost = (e: Event) => {
                e.preventDefault();
                onWebGLError?.();
              };
              canvasElRef.current = domEl;
              contextLostHandlerRef.current = handleLost;
              domEl.addEventListener('webglcontextlost', handleLost, false);
            }}
          >
            <color attach="background" args={[backgroundColor]} />

            {/* 100% Procedural Studio IBL (zero external HDR files or network fetches) */}
            <Environment resolution={256} frames={1}>
              <Lightformer
                form="rect"
                intensity={2.4}
                color="#FFF3E0"
                position={[4, 5, 5]}
                scale={[6, 4, 1]}
                target={[0, 0, 0]}
              />
              <Lightformer
                form="rect"
                intensity={1.7}
                color="#BAE6FD"
                position={[-5, 3, -4]}
                scale={[5, 4, 1]}
                target={[0, 0, 0]}
              />
              <Lightformer
                form="rect"
                intensity={1.5}
                color="#F8FAFC"
                position={[0, 7, 1]}
                scale={[8, 6, 1]}
                rotation={[Math.PI / 2, 0, 0]}
              />
              <Lightformer
                form="ring"
                intensity={0.65}
                color="#334155"
                position={[0, -5, 2]}
                scale={[6, 6, 1]}
                rotation={[-Math.PI / 2, 0, 0]}
              />
            </Environment>

            {/* Studio lighting calibrated for dental enamel, cortical bone & translucent tissues */}
            <ambientLight intensity={0.28} />
            <directionalLight position={[4.5, 6.5, 6]} intensity={1.35} color="#FFF8EE" />
            <directionalLight position={[-5, 3, -4]} intensity={0.7} color="#CBE3FF" />
            <hemisphereLight args={['#F5F5F7', '#1E2430', 0.3]} />

            {showContactShadows && renderStyle === 'specimen' && (
              <ContactShadows
                position={[0, contactShadowY, 0]}
                opacity={0.42}
                scale={7.5}
                blur={2.4}
                far={4.2}
                resolution={256}
                frames={contactShadowFrames}
                color="#020305"
              />
            )}

            <CameraRig targetPose={targetPose} poseVersion={poseVersion} enablePan={enablePan} />

            {children}
          </Canvas>
        </Suspense>
      </WebGLErrorBoundary>

      {/* Top-Left HUD: Camera Preset Controls */}
      <div
        data-no-pan="true"
        onPointerDown={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        className={`absolute top-2 left-2 sm:top-3 sm:left-3 z-10 ${
          toolsOverlay
            ? 'max-w-[calc(100%-128px)] sm:max-w-[calc(100%-140px)]'
            : 'max-w-[calc(100%-16px)]'
        }`}
      >
        <div
          role="group"
          aria-label={t.shell.viewer3d.cameraPresetsLabel}
          className="inline-flex items-center gap-0.5 h-7 px-1 rounded-[var(--radius-pill)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.88)] backdrop-blur-[2px] overflow-x-auto no-scrollbar max-w-full"
        >
          {PRESET_ORDER.map((presetId) => {
            const isReset = presetId === 'reset';
            const active = !isReset && currentPreset === presetId;
            return (
              <button
                key={presetId}
                type="button"
                data-camera-preset={presetId}
                aria-pressed={isReset ? undefined : active}
                title={t.shell.viewer3d.cameraPresets[presetId]}
                onClick={() => handleSelectPreset(presetId)}
                className={`inline-flex items-center gap-1 h-5 px-2 rounded-[var(--radius-pill)] text-[10.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[rgba(245,158,11,0.18)] text-[var(--accent-amber-bright)] border border-[rgba(245,158,11,0.45)]'
                    : 'border border-transparent text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)]'
                }`}
              >
                {isReset && <RotateCcw size={10} strokeWidth={1.75} />}
                <span>{t.shell.viewer3d.cameraPresets[presetId]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Top-Right HUD: Module-specific 3D Tools / Layers */}
      {toolsOverlay && (
        <div
          data-no-pan="true"
          onPointerDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          className="absolute top-2 right-2 sm:top-3 sm:right-3 z-10"
        >
          {toolsOverlay}
        </div>
      )}

      {/* Below Camera Presets: Simulated / Educational Notice */}
      {simulatedNotice && (
        <div
          data-no-pan="true"
          className="pointer-events-none absolute top-10 left-2 sm:top-11 sm:left-3 z-10 max-w-[calc(100%-16px)]"
        >
          <div className="inline-flex max-w-full items-center gap-1.5 px-2 py-0.5 rounded-[var(--radius-pill)] border border-[rgba(245,158,11,0.35)] bg-[rgba(17,19,24,0.86)] text-[10px] font-medium text-[var(--stage-ink-muted)] backdrop-blur-[2px]">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--accent-amber-bright)] shrink-0" />
            <span className="truncate">{simulatedNotice}</span>
          </div>
        </div>
      )}

      {/* Optional module-specific HUD overlay (e.g. hover tooltips) */}
      {hudOverlay}

      {/* Bottom CC BY Credit Badge */}
      {showCreditBadge && (
        <div
          data-no-pan="true"
          title={t.shell.viewer3d.creditFull}
          className={`pointer-events-auto absolute ${creditPositionClass} max-w-[calc(100%-24px)]`}
        >
          <a
            href="/licenses/ASSET_CREDITS.md"
            target="_blank"
            rel="noopener noreferrer"
            title={t.shell.viewer3d.creditFull}
            aria-label={t.shell.viewer3d.creditFull}
            className="inline-flex items-center gap-1.5 max-w-full overflow-hidden px-2 py-0.5 rounded-[var(--radius-pill)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.84)] text-[10px] text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)] hover:border-[rgba(245,245,247,0.28)] transition-colors whitespace-nowrap backdrop-blur-[2px]"
          >
            <span
              className={
                viewMode === 'combined'
                  ? 'hidden xl:inline truncate'
                  : 'hidden lg:inline truncate'
              }
            >
              {t.shell.viewer3d.creditBadge}
            </span>
            <span
              className={
                viewMode === 'combined' ? 'xl:hidden truncate' : 'lg:hidden truncate'
              }
            >
              {t.shell.viewer3d.creditShort}
            </span>
          </a>
        </div>
      )}
    </div>
  );
}
