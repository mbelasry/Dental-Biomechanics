import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useT } from '../../i18n';

export interface PrecisionSliderProps {
  label: string;
  symbol?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  fineStep?: number;
  unit?: string;
  defaultValue: number;
  decimals?: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

function getDecimalPlaces(num: number): number {
  const str = String(num);
  const dot = str.indexOf('.');
  return dot === -1 ? 0 : str.length - dot - 1;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function snapValue(raw: number, min: number, max: number, step: number): number {
  const clamped = clamp(raw, min, max);
  const steps = Math.round((clamped - min) / step);
  const snapped = min + steps * step;
  const precision = Math.max(getDecimalPlaces(step), getDecimalPlaces(min));
  return clamp(Number(snapped.toFixed(precision)), min, max);
}

export function PrecisionSlider({
  label,
  symbol,
  value,
  min,
  max,
  step = 1,
  fineStep,
  unit = '',
  defaultValue,
  decimals,
  onChange,
  disabled = false,
}: PrecisionSliderProps) {
  const { t } = useT();
  const trackRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draftValue, setDraftValue] = useState('');

  const effectiveFineStep = fineStep ?? (step >= 1 ? 0.1 : Number((step / 10).toFixed(4)));
  const span = Math.max(max - min, 1e-6);
  const pct = clamp(((value - min) / span) * 100, 0, 100);
  const isBipolar = min < 0 && max > 0;
  const zeroPct = isBipolar ? clamp(((0 - min) / span) * 100, 0, 100) : 0;
  const fillLeft = isBipolar ? Math.min(zeroPct, pct) : 0;
  const fillWidth = isBipolar ? Math.abs(pct - zeroPct) : pct;

  const isModified = Math.abs(value - defaultValue) > 1e-6;
  const displayDecimals =
    decimals !== undefined ? decimals : Math.max(getDecimalPlaces(step), getDecimalPlaces(value) > 0 ? 1 : 0);
  const formattedValue = value.toFixed(displayDecimals);

  const updateFromClientX = (clientX: number, activeStep: number) => {
    const el = trackRef.current;
    if (!el || disabled) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    const raw = min + ratio * span;
    onChange(snapValue(raw, min, max, activeStep));
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromClientX(e.clientX, e.shiftKey ? effectiveFineStep : step);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging || disabled) return;
    updateFromClientX(e.clientX, e.shiftKey ? effectiveFineStep : step);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const deltaStep = e.shiftKey ? effectiveFineStep : step;
    let next: number | null = null;

    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      next = snapValue(value + deltaStep, min, max, deltaStep);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      next = snapValue(value - deltaStep, min, max, deltaStep);
    } else if (e.key === 'PageUp') {
      next = snapValue(value + step * 10, min, max, step);
    } else if (e.key === 'PageDown') {
      next = snapValue(value - step * 10, min, max, step);
    } else if (e.key === 'Home') {
      next = min;
    } else if (e.key === 'End') {
      next = max;
    }

    if (next !== null) {
      e.preventDefault();
      onChange(next);
    }
  };

  const handleReset = () => {
    if (!disabled) {
      setIsEditing(false);
      onChange(defaultValue);
    }
  };

  const startEditing = () => {
    if (disabled) return;
    setDraftValue(formattedValue);
    setIsEditing(true);
    window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 0);
  };

  const commitEdit = () => {
    setIsEditing(false);
    const normalized = draftValue.trim().replace(',', '.');
    if (!normalized) return;
    const parsed = Number(normalized);
    if (!Number.isFinite(parsed)) return;
    onChange(snapValue(parsed, min, max, effectiveFineStep));
  };

  return (
    <div
      className={`flex flex-col gap-0.5 select-none ${disabled ? 'opacity-50 pointer-events-none' : ''}`}
      onDoubleClick={handleReset}
    >
      {/* Top row: Label + symbol badge | Tabular value + unit + reset dot */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[12px] font-medium text-[var(--deep-graphite)] truncate">
            {label}
          </span>
          {symbol && (
            <span className="shrink-0 font-mono text-[10px] font-medium px-1.5 py-0.5 rounded-[var(--radius-sm)] bg-[var(--limestone-tint)] text-[var(--obsidian)]">
              {symbol}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isModified && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleReset();
              }}
              title={t.shell.actions.resetSlider}
              aria-label={`${t.shell.actions.resetSlider}: ${label}`}
              className="inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-[var(--limestone-tint)] cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-[var(--bronze-ink)]" />
            </button>
          )}
          {isEditing ? (
            <div className="inline-flex items-center gap-0.5">
              <input
                ref={inputRef}
                type="text"
                inputMode="decimal"
                aria-label={label}
                value={draftValue}
                onChange={(e) => setDraftValue(e.target.value)}
                onBlur={commitEdit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    commitEdit();
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    setIsEditing(false);
                  }
                }}
                className="w-16 px-1.5 py-0.5 rounded-[var(--radius-sm)] border border-[var(--bronze-ink)] bg-[var(--porcelain-pure)] font-mono tabular text-[12.5px] font-medium text-[var(--deep-graphite)] text-right focus:outline-none"
              />
              {unit && (
                <span className="text-[11px] font-normal text-[var(--obsidian-muted)] ml-0.5">
                  {unit}
                </span>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                startEditing();
              }}
              title="Click to type exact value"
              className="font-mono tabular text-[13px] font-medium text-[var(--deep-graphite)] whitespace-nowrap px-1 -mr-1 rounded-[var(--radius-sm)] hover:bg-[var(--limestone-tint)] transition-colors cursor-text"
            >
              {formattedValue}
              {unit && (
                <span className="text-[11px] font-normal text-[var(--obsidian-muted)] ml-0.5">
                  {unit}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Interactive 32px hit-target slider */}
      <div
        ref={trackRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${formattedValue}${unit ? ` ${unit}` : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="group relative h-8 flex items-center cursor-pointer touch-none focus-visible:outline-none"
      >
        {/* 3px track */}
        <div className="relative w-full h-[3px] rounded-full bg-[var(--soft-limestone)]">
          {/* Center zero marker for bipolar sliders */}
          {isBipolar && (
            <span
              aria-hidden="true"
              style={{ left: `${zeroPct}%` }}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-[1.5px] h-2.5 bg-[var(--border-strong)]"
            />
          )}

          {/* Active fill */}
          <div
            style={{ left: `${fillLeft}%`, width: `${fillWidth}%` }}
            className="absolute top-0 bottom-0 rounded-full bg-[var(--accent-primary)]"
          />

          {/* Thumb (14px -> 16px on hover/drag/focus) */}
          <div
            style={{ left: `${pct}%` }}
            className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--porcelain-pure)] border-2 border-[var(--deep-graphite)] transition-[width,height,box-shadow] duration-100 ${
              isDragging
                ? 'w-4 h-4 ring-4 ring-[rgba(181,139,89,0.28)]'
                : 'w-[14px] h-[14px] group-hover:w-4 group-hover:h-4 group-hover:ring-4 group-hover:ring-[rgba(181,139,89,0.22)] group-focus-visible:w-4 group-focus-visible:h-4 group-focus-visible:ring-4 group-focus-visible:ring-[rgba(124,90,50,0.28)]'
            }`}
          />
        </div>
      </div>
    </div>
  );
}
