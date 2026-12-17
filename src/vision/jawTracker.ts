export type JawCameraErrorCode =
  | 'permission_denied'
  | 'no_camera'
  | 'load_failed'
  | 'unknown';

export class JawCameraError extends Error {
  readonly code: JawCameraErrorCode;

  constructor(code: JawCameraErrorCode, message: string) {
    super(message);
    this.name = 'JawCameraError';
    this.code = code;
  }
}

export interface JawTrackerFrame {
  rotationDeg: number;
  rawAperture: number;
  normalizedAperture: number;
  hasFace: boolean;
}

export interface JawCameraTracker {
  start: (
    videoEl: HTMLVideoElement,
    onFrame: (frame: JawTrackerFrame) => void,
    onError?: (err: JawCameraError) => void,
  ) => void;
  calibrateClosed: () => number | null;
  stop: () => void;
}

const MEDIAPIPE_WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm';
const FACE_LANDMARKER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

const DEFAULT_CLOSED_APERTURE = 0.04;
const EMA_BETA = 0.25;
const MAX_ROTATION_DEG = 34;

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function classifyMediaError(err: unknown): JawCameraError {
  if (err instanceof JawCameraError) {
    return err;
  }
  const name = err instanceof Error ? err.name : '';
  const msg = err instanceof Error ? err.message : String(err);

  if (
    name === 'NotAllowedError' ||
    name === 'PermissionDeniedError' ||
    /permission|denied|notallowed/i.test(msg)
  ) {
    return new JawCameraError('permission_denied', msg || 'Camera permission denied');
  }

  if (
    name === 'NotFoundError' ||
    name === 'DevicesNotFoundError' ||
    name === 'OverconstrainedError' ||
    /not found|no device|requested device/i.test(msg)
  ) {
    return new JawCameraError('no_camera', msg || 'No camera detected');
  }

  return new JawCameraError('unknown', msg || 'Unknown camera error');
}

export async function createJawCameraTracker(): Promise<JawCameraTracker> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.getUserMedia !== 'function'
  ) {
    throw new JawCameraError('no_camera', 'navigator.mediaDevices.getUserMedia is unavailable');
  }

  // 1. Request camera stream first (user explicitly clicked Enable Camera)
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'user',
        width: { ideal: 640 },
        height: { ideal: 480 },
      },
      audio: false,
    });
  } catch (err) {
    throw classifyMediaError(err);
  }

  // 2. Strictly lazy-load MediaPipe Tasks Vision only after camera stream succeeds
  type FaceLandmarkerInstance = {
    detectForVideo: (
      videoFrame: HTMLVideoElement,
      timestamp: number,
    ) => {
      faceLandmarks?: Array<Array<{ x: number; y: number; z?: number }>>;
    };
    close: () => void;
  };

  let landmarker: FaceLandmarkerInstance;
  try {
    const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision');
    const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);

    try {
      landmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: FACE_LANDMARKER_MODEL_URL,
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numFaces: 1,
        minFaceDetectionConfidence: 0.5,
        minFacePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
    } catch {
      // Fallback to CPU delegate if WebGL/GPU delegate is unavailable
      landmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: FACE_LANDMARKER_MODEL_URL,
          delegate: 'CPU',
        },
        runningMode: 'VIDEO',
        numFaces: 1,
        minFaceDetectionConfidence: 0.5,
        minFacePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
    }
  } catch (err) {
    // Release stream immediately if MediaPipe WASM/CDN fails to load
    for (const track of stream.getTracks()) {
      track.stop();
    }
    const msg = err instanceof Error ? err.message : 'Failed to load MediaPipe Face Landmarker';
    throw new JawCameraError('load_failed', msg);
  }

  let rafId: number | null = null;
  let stopped = false;
  let a0 = DEFAULT_CLOSED_APERTURE;
  let lastRawAperture = DEFAULT_CLOSED_APERTURE;
  let hasSeenFace = false;
  let emaNormalized = 0;
  let hasEma = false;
  let lastVideoTime = -1;
  let boundVideoEl: HTMLVideoElement | null = null;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    for (const track of stream.getTracks()) {
      track.stop();
    }
    if (boundVideoEl) {
      boundVideoEl.pause();
      boundVideoEl.srcObject = null;
      boundVideoEl = null;
    }
    try {
      landmarker.close();
    } catch {
      // Ignore double-close errors
    }
  };

  const calibrateClosed = (): number | null => {
    if (!hasSeenFace) return null;
    a0 = clamp(lastRawAperture, 0.005, 0.25);
    emaNormalized = 0;
    hasEma = true;
    return a0;
  };

  const start = (
    videoEl: HTMLVideoElement,
    onFrame: (frame: JawTrackerFrame) => void,
    onError?: (err: JawCameraError) => void,
  ) => {
    if (stopped) return;
    boundVideoEl = videoEl;
    videoEl.srcObject = stream;
    void videoEl.play().catch(() => {
      // Ignore autoplay promise rejection if muted/playsInline handles playback
    });

    const tick = () => {
      if (stopped) return;

      if (videoEl.readyState >= 2 && videoEl.videoWidth > 0 && videoEl.currentTime !== lastVideoTime) {
        lastVideoTime = videoEl.currentTime;
        try {
          const result = landmarker.detectForVideo(videoEl, performance.now());
          const landmarks = result.faceLandmarks?.[0];
          const p13 = landmarks?.[13];
          const p14 = landmarks?.[14];
          const p33 = landmarks?.[33];
          const p263 = landmarks?.[263];

          if (p13 && p14 && p33 && p263) {
            const iod = Math.max(Math.hypot(p263.x - p33.x, p263.y - p33.y), 1e-4);
            const aRaw = Math.hypot(p14.x - p13.x, p14.y - p13.y) / iod;
            lastRawAperture = aRaw;
            hasSeenFace = true;

            const aMax = Math.max(a0 + 0.3, 0.48);
            const u = clamp((aRaw - a0) / Math.max(aMax - a0, 1e-4), 0, 1);

            emaNormalized = hasEma ? EMA_BETA * u + (1 - EMA_BETA) * emaNormalized : u;
            hasEma = true;

            const rotationDeg = Number((emaNormalized * MAX_ROTATION_DEG).toFixed(1));
            onFrame({
              rotationDeg,
              rawAperture: aRaw,
              normalizedAperture: emaNormalized,
              hasFace: true,
            });
          } else {
            onFrame({
              rotationDeg: Number((emaNormalized * MAX_ROTATION_DEG).toFixed(1)),
              rawAperture: lastRawAperture,
              normalizedAperture: emaNormalized,
              hasFace: false,
            });
          }
        } catch (err) {
          onError?.(classifyMediaError(err));
        }
      }

      if (!stopped) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
  };

  return {
    start,
    calibrateClosed,
    stop,
  };
}
