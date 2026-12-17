import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, QrCode, X } from 'lucide-react';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { generateQrCode } from '../../utils/qrSvg';
import { serializeSimUrl } from '../../utils/urlSync';

interface ShareQrModalProps {
  open: boolean;
  onClose: () => void;
}

async function copyUrlWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function ShareQrModal({ open, onClose }: ShareQrModalProps) {
  const { t } = useT();
  const [openInPatientMode, setOpenInPatientMode] = useState(true);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | undefined>(undefined);

  const activeModule = useSimStore((s) => s.activeModule);
  const terminology = useSimStore((s) => s.terminology);
  const locale = useSimStore((s) => s.locale);
  const nomenclature = useSimStore((s) => s.nomenclature);
  const selectedToothFdi = useSimStore((s) => s.selectedToothFdi);
  const dentitionMode = useSimStore((s) => s.dentitionMode);
  const bracket = useSimStore((s) => s.bracket);
  const jaw = useSimStore((s) => s.jaw);
  const occlusion = useSimStore((s) => s.occlusion);
  const occlusionPlane = useSimStore((s) => s.occlusionPlane);
  const occlusionLateral = useSimStore((s) => s.occlusionLateral);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const fullUrl = useMemo(() => {
    const query = serializeSimUrl({
      activeModule,
      terminology: openInPatientMode ? 'patient' : terminology,
      locale,
      nomenclature,
      selectedToothFdi,
      dentitionMode,
      bracket,
      jaw,
      occlusion,
      occlusionPlane,
      occlusionLateral,
    });
    if (typeof window !== 'undefined') {
      return `${window.location.origin}${window.location.pathname}${query}${window.location.hash}`;
    }
    return `https://dentalbiomechanics.live/${query}`;
  }, [
    activeModule,
    bracket,
    dentitionMode,
    jaw,
    locale,
    nomenclature,
    occlusion,
    occlusionLateral,
    occlusionPlane,
    openInPatientMode,
    selectedToothFdi,
    terminology,
  ]);

  const qrResult = useMemo(() => {
    try {
      return generateQrCode(fullUrl, {
        ecc: 'M',
        quietZone: 4,
        fg: '#111318',
        bg: '#FFFFFF',
      });
    } catch {
      return null;
    }
  }, [fullUrl]);

  if (!open) return null;

  const handleCopy = async () => {
    const ok = await copyUrlWithFallback(fullUrl);
    if (ok) {
      setCopied(true);
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadSvg = () => {
    if (!qrResult) return;
    const blob = new Blob([qrResult.svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dental-biomech-${activeModule}-qr.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-qr-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(17,19,24,0.42)]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[430px] rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-lg flex flex-col gap-4"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-2.5">
            <QrCode size={18} strokeWidth={1.5} className="text-[var(--accent-primary)] shrink-0" />
            <div>
              <h2
                id="share-qr-modal-title"
                className="font-display text-[18px] font-semibold text-[var(--ink-primary)] leading-tight m-0"
              >
                {t.shell.shareQrModal.title}
              </h2>
              <p className="text-[11.5px] text-[var(--ink-secondary)] mt-0.5 m-0">
                {t.shell.shareQrModal.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.shell.shareQrModal.close}
            title={t.shell.shareQrModal.close}
            className="inline-flex items-center justify-center w-7 h-7 rounded-[var(--radius-md)] border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer shrink-0"
          >
            <X size={14} strokeWidth={1.5} />
          </button>
        </div>

        {/* Patient Mode Toggle */}
        <div className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[12.5px] font-medium text-[var(--ink-primary)]">
              {t.shell.shareQrModal.patientModeToggle}
            </span>
            {openInPatientMode && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-[var(--radius-pill)] border border-[#D97706]/35 bg-[#FEF3C7] text-[10px] font-medium text-[#92400E]">
                {t.shell.shareQrModal.openInPatientBadge}
              </span>
            )}
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={openInPatientMode}
            aria-label={t.shell.shareQrModal.patientModeToggle}
            onClick={() => setOpenInPatientMode((prev) => !prev)}
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
              openInPatientMode
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]'
                : 'border-[var(--border-strong)] bg-[var(--bg-subtle)]'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
                openInPatientMode ? 'translate-x-4.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        {/* QR Specimen Frame */}
        <div className="flex flex-col items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
          {qrResult ? (
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-white p-2 shadow-xs">
              <svg
                viewBox={`0 0 ${qrResult.viewBoxSize} ${qrResult.viewBoxSize}`}
                shapeRendering="crispEdges"
                role="img"
                aria-label={`${t.shell.shareQrModal.title} QR`}
                className="w-[208px] h-[208px] block"
              >
                <rect width={qrResult.viewBoxSize} height={qrResult.viewBoxSize} fill="#FFFFFF" />
                <path d={qrResult.pathD} fill="#111318" />
              </svg>
            </div>
          ) : null}

          {qrResult && (
            <div className="flex items-center gap-2 font-mono tabular text-[10.5px] text-[var(--ink-muted)]">
              <span>{t.shell.modules[activeModule].label}</span>
              <span>·</span>
              <span>
                QR v{qrResult.version} · ECC {qrResult.ecc}
              </span>
            </div>
          )}
        </div>

        {/* URL Preview + Actions */}
        <div className="flex flex-col gap-2">
          <div
            data-testid="share-qr-url-preview"
            className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-page)] px-2.5 py-1.5 font-mono text-[10.5px] text-[var(--ink-secondary)] truncate select-all"
            title={fullUrl}
          >
            {fullUrl}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-surface)] hover:bg-[#23262E] px-3 py-2 text-[12px] font-medium transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check size={14} strokeWidth={1.75} className="text-[#34D399]" />
                  <span>{t.shell.shareQrModal.copied}</span>
                </>
              ) : (
                <>
                  <Copy size={14} strokeWidth={1.5} />
                  <span>{t.shell.shareQrModal.copyUrl}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadSvg}
              disabled={!qrResult}
              className="inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] disabled:opacity-40 px-3 py-2 text-[12px] font-medium transition-colors cursor-pointer"
            >
              <Download size={14} strokeWidth={1.5} />
              <span>{t.shell.shareQrModal.downloadSvg}</span>
            </button>
          </div>
        </div>

        {/* Privacy Note */}
        <p className="m-0 text-center text-[11px] text-[var(--ink-muted)]">
          {t.shell.shareQrModal.privacyNote}
        </p>
      </div>
    </div>
  );
}
