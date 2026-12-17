import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Camera, CameraOff, Crosshair } from 'lucide-react';
import { useSimStore } from '../../../store/useSimStore';
import { useT } from '../../../i18n';
import {
  createJawCameraTracker,
  JawCameraError,
  type JawCameraErrorCode,
  type JawCameraTracker,
} from '../../../vision/jawTracker';

interface CameraControlProps {
  onRotationUpdate: (rotationDeg: number) => void;
}

type CameraStatus = 'idle' | 'loading' | 'active' | 'error';

export function CameraControl({ onRotationUpdate }: CameraControlProps) {
  const activeModule = useSimStore((s) => s.activeModule);
  const { t, term } = useT();

  const [status, setStatus] = useState<CameraStatus>('idle');
  const [errorCode, setErrorCode] = useState<JawCameraErrorCode | null>(null);
  const [liveDeg, setLiveDeg] = useState<number>(0);
  const [calibratedFlash, setCalibratedFlash] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const trackerRef = useRef<JawCameraTracker | null>(null);
  const mountedRef = useRef(true);
  const requestIdRef = useRef(0);
  const onRotationRef = useRef(onRotationUpdate);
  onRotationRef.current = onRotationUpdate;

  const stopCamera = useCallback(() => {
    requestIdRef.current += 1;
    if (trackerRef.current) {
      trackerRef.current.stop();
      trackerRef.current = null;
    }
    if (mountedRef.current) {
      setStatus('idle');
      setErrorCode(null);
    }
  }, []);

  // Guaranteed cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
      if (trackerRef.current) {
        trackerRef.current.stop();
        trackerRef.current = null;
      }
    };
  }, []);

  // Guaranteed cleanup if user switches away from Jaw Live
  useEffect(() => {
    if (activeModule !== 'jaw') {
      stopCamera();
    }
  }, [activeModule, stopCamera]);

  // Bind stream once status transitions to active and video element mounts
  useEffect(() => {
    const tracker = trackerRef.current;
    const videoEl = videoRef.current;
    if (status !== 'active' || !tracker || !videoEl) return;

    tracker.start(
      videoEl,
      (frame) => {
        if (!mountedRef.current) return;
        if (frame.hasFace) {
          setLiveDeg(frame.rotationDeg);
          onRotationRef.current(frame.rotationDeg);
        }
      },
      (err) => {
        if (!mountedRef.current) return;
        tracker.stop();
        trackerRef.current = null;
        setStatus('error');
        setErrorCode(err.code);
      },
    );
  }, [status]);

  const handleEnable = async () => {
    if (status === 'loading' || status === 'active') return;
    const currentReq = ++requestIdRef.current;
    setStatus('loading');
    setErrorCode(null);

    try {
      const tracker = await createJawCameraTracker();
      // If unmounted, stopped, or switched tab while loading, release immediately
      if (!mountedRef.current || requestIdRef.current !== currentReq) {
        tracker.stop();
        return;
      }
      trackerRef.current = tracker;
      setStatus('active');
    } catch (err) {
      if (!mountedRef.current || requestIdRef.current !== currentReq) return;
      const code = err instanceof JawCameraError ? err.code : 'unknown';
      setStatus('error');
      setErrorCode(code);
    }
  };

  const handleCalibrate = () => {
    const res = trackerRef.current?.calibrateClosed();
    if (res !== null && res !== undefined) {
      setCalibratedFlash(true);
      onRotationRef.current(0);
      setLiveDeg(0);
      window.setTimeout(() => {
        if (mountedRef.current) setCalibratedFlash(false);
      }, 1400);
    }
  };

  const errorMessage = (() => {
    switch (errorCode) {
      case 'permission_denied':
        return term(t.jaw.camera.errorPermission);
      case 'no_camera':
        return term(t.jaw.camera.errorNoCamera);
      case 'load_failed':
        return term(t.jaw.camera.errorLoad);
      case 'unknown':
        return term(t.jaw.camera.errorGeneric);
      default:
        return '';
    }
  })();

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3 flex flex-col gap-2.5">
      {/* Header row with On-Device Only green privacy dot */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Camera size={14} strokeWidth={1.5} className="text-[var(--ink-secondary)] shrink-0" />
          <span className="text-[12px] font-medium text-[var(--ink-primary)] truncate">
            {term(t.jaw.camera.title)}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[var(--radius-pill)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[10px] font-medium text-[var(--ink-secondary)] shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-optimal)]" aria-hidden="true" />
          {term(t.jaw.camera.privacyBadge)}
        </span>
      </div>

      {/* Active mirrored 120x90 preview + calibrate/stop controls */}
      {status === 'active' ? (
        <div className="flex items-center gap-3">
          <div className="relative w-[120px] h-[90px] shrink-0 rounded-[var(--radius-sm)] overflow-hidden border border-[var(--border-strong)] bg-[var(--stage-bg)]">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className="w-full h-full object-cover -scale-x-100"
            />
            <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-[var(--radius-sm)] bg-[rgba(7,8,10,0.78)] text-[9.5px] font-mono tabular text-[var(--stage-ink)]">
              {liveDeg.toFixed(0)}°
            </span>
          </div>

          <div className="flex flex-col gap-1.5 flex-1 min-w-0">
            <button
              type="button"
              onClick={handleCalibrate}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[11px] font-medium text-[var(--ink-primary)] transition-colors cursor-pointer"
            >
              <Crosshair size={13} strokeWidth={1.5} />
              <span>
                {calibratedFlash ? term(t.jaw.camera.calibrated) : term(t.jaw.camera.calibrate)}
              </span>
            </button>

            <button
              type="button"
              onClick={stopCamera}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-[var(--radius-sm)] border border-[var(--status-danger)]/35 bg-[rgba(239,68,68,0.06)] hover:bg-[rgba(239,68,68,0.12)] text-[11px] font-medium text-[var(--status-danger)] transition-colors cursor-pointer"
            >
              <CameraOff size={13} strokeWidth={1.5} />
              <span>{term(t.jaw.camera.stop)}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={status === 'loading'}
            onClick={() => void handleEnable()}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] disabled:opacity-60 text-[12px] font-medium text-[var(--ink-primary)] transition-colors cursor-pointer"
          >
            <Camera size={14} strokeWidth={1.5} />
            <span>
              {status === 'loading' ? term(t.jaw.camera.loading) : term(t.jaw.camera.enable)}
            </span>
          </button>

          {status === 'error' && errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-1.5 rounded-[var(--radius-sm)] border border-[var(--status-danger)]/30 bg-[rgba(239,68,68,0.06)] px-2.5 py-1.5 text-[11px] leading-snug text-[var(--status-danger)]"
            >
              <AlertCircle size={13} strokeWidth={1.5} className="shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
