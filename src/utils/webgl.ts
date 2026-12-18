/**
 * Safe synchronous WebGL capability probe.
 * Returns true in SSR/Node environments (`typeof document === 'undefined'`) so unit tests stay unaffected.
 * Never imports `three` or `@react-three/fiber`.
 */
export function isWebGLAvailable(): boolean {
  if (typeof document === 'undefined') {
    return true;
  }
  try {
    const canvas = document.createElement('canvas');
    if (typeof canvas.getContext !== 'function') {
      return false;
    }
    return Boolean(
      canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl'),
    );
  } catch {
    return false;
  }
}
