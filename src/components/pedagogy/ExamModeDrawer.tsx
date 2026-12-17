import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  GraduationCap,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Trophy,
} from 'lucide-react';
import { getBracketRepresentativeFdi } from '../../anatomy/dentalNomenclature';
import { solveBracket } from '../../engine/bracketSolver';
import {
  EXAM_CASES,
  type ExamCaseDefinition,
  type ExamEvaluationContext,
} from '../../engine/examCases';
import { solveJaw } from '../../engine/jawKinematics';
import { solveLateralOcclusion } from '../../engine/occlusionLateralSolver';
import { solveOcclusion } from '../../engine/occlusionSolver';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';

function formatCountdown(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function ExamModeDrawer() {
  const { t, term, locale } = useT();

  const activeModule = useSimStore((s) => s.activeModule);
  const activeExamCaseId = useSimStore((s) => s.activeExamCaseId);
  const setActiveExamCaseId = useSimStore((s) => s.setActiveExamCaseId);
  const completedExamCaseIds = useSimStore((s) => s.completedExamCaseIds);
  const examStreak = useSimStore((s) => s.examStreak);
  const examBestStreak = useSimStore((s) => s.examBestStreak);
  const examScore = useSimStore((s) => s.examScore);
  const recordExamCasePass = useSimStore((s) => s.recordExamCasePass);
  const resetExamProgress = useSimStore((s) => s.resetExamProgress);

  const bracket = useSimStore((s) => s.bracket);
  const jaw = useSimStore((s) => s.jaw);
  const occlusion = useSimStore((s) => s.occlusion);
  const occlusionPlane = useSimStore((s) => s.occlusionPlane);
  const occlusionLateral = useSimStore((s) => s.occlusionLateral);
  const selectedToothFdi = useSimStore((s) => s.selectedToothFdi);
  const dentitionMode = useSimStore((s) => s.dentitionMode);

  const setSelectedToothFdi = useSimStore((s) => s.setSelectedToothFdi);
  const setDentitionMode = useSimStore((s) => s.setDentitionMode);
  const resetBracket = useSimStore((s) => s.resetBracket);
  const updateBracket = useSimStore((s) => s.updateBracket);
  const resetJaw = useSimStore((s) => s.resetJaw);
  const updateJaw = useSimStore((s) => s.updateJaw);
  const resetOcclusion = useSimStore((s) => s.resetOcclusion);
  const updateOcclusion = useSimStore((s) => s.updateOcclusion);
  const setOcclusionPlane = useSimStore((s) => s.setOcclusionPlane);
  const resetOcclusionLateral = useSimStore((s) => s.resetOcclusionLateral);
  const updateOcclusionLateral = useSimStore((s) => s.updateOcclusionLateral);

  const moduleCases = useMemo(
    () => EXAM_CASES.filter((c) => c.module === activeModule),
    [activeModule],
  );

  const activeIndex = useMemo(() => {
    const idx = moduleCases.findIndex((c) => c.id === activeExamCaseId);
    return idx >= 0 ? idx : 0;
  }, [activeExamCaseId, moduleCases]);

  const activeCase: ExamCaseDefinition | undefined = moduleCases[activeIndex];

  const [showHint, setShowHint] = useState(false);
  const [timerPresetSec, setTimerPresetSec] = useState<60 | 90>(60);
  const [secondsLeft, setSecondsLeft] = useState<number>(60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Sync default timer preset when active case changes
  useEffect(() => {
    if (!activeCase) return;
    const nextPreset: 60 | 90 = activeCase.recommendedTimeSec >= 90 ? 90 : 60;
    setTimerPresetSec(nextPreset);
    setSecondsLeft(nextPreset);
    setTimerRunning(false);
    setShowHint(false);
  }, [activeCase]);

  const repFdi = getBracketRepresentativeFdi(selectedToothFdi);
  const bracketOutput = useMemo(() => solveBracket(bracket, repFdi), [bracket, repFdi]);
  const jawOutput = useMemo(() => solveJaw(jaw), [jaw]);
  const occlusionOutput = useMemo(() => solveOcclusion(occlusion), [occlusion]);
  const occlusionLateralOutput = useMemo(
    () => solveLateralOcclusion(occlusionLateral),
    [occlusionLateral],
  );

  const evalCtx = useMemo<ExamEvaluationContext>(
    () => ({
      bracket: {
        input: bracket,
        output: bracketOutput,
        toothFdi: repFdi,
      },
      jaw: {
        input: jaw,
        output: jawOutput,
      },
      occlusion: {
        plane: occlusionPlane,
        input: occlusion,
        output: occlusionOutput,
        lateralInput: occlusionLateral,
        lateralOutput: occlusionLateralOutput,
      },
      atlas: {
        selectedToothFdi,
        dentitionMode,
      },
    }),
    [
      bracket,
      bracketOutput,
      dentitionMode,
      jaw,
      jawOutput,
      occlusion,
      occlusionLateral,
      occlusionLateralOutput,
      occlusionOutput,
      occlusionPlane,
      repFdi,
      selectedToothFdi,
    ],
  );

  const isPassed = useMemo(
    () => (activeCase ? activeCase.evaluate(evalCtx) : false),
    [activeCase, evalCtx],
  );

  useEffect(() => {
    if (activeCase && isPassed) {
      recordExamCasePass(activeCase.id, activeCase.points);
      setTimerRunning(false);
    }
  }, [activeCase, isPassed, recordExamCasePass]);

  useEffect(() => {
    if (!timerRunning || isPassed) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPassed, timerRunning]);

  if (!activeCase) return null;

  const handleLoadCase = (examCase: ExamCaseDefinition) => {
    setActiveExamCaseId(examCase.id);
    setShowHint(false);
    const nextPreset: 60 | 90 = examCase.recommendedTimeSec >= 90 ? 90 : 60;
    setTimerPresetSec(nextPreset);
    setSecondsLeft(nextPreset);
    setTimerRunning(false);

    if (examCase.module === 'bracket') {
      setDentitionMode('permanent');
      setSelectedToothFdi(examCase.startingToothFdi ?? '11');
      resetBracket();
      updateBracket(examCase.startingInput);
    } else if (examCase.module === 'jaw') {
      resetJaw();
      updateJaw(examCase.startingInput);
    } else if (examCase.module === 'occlusion') {
      setOcclusionPlane(examCase.startingPlane);
      resetOcclusion();
      resetOcclusionLateral();
      if (examCase.startingInput) {
        updateOcclusion(examCase.startingInput);
      }
      if (examCase.startingLateralInput) {
        updateOcclusionLateral(examCase.startingLateralInput);
      }
    } else {
      setDentitionMode(examCase.startingDentition);
      setSelectedToothFdi(examCase.startingToothFdi);
    }
  };

  const handleSelectTimerPreset = (sec: 60 | 90) => {
    setTimerPresetSec(sec);
    setSecondsLeft(sec);
    setTimerRunning(false);
  };

  const handlePrevCase = () => {
    const prevIdx = (activeIndex - 1 + moduleCases.length) % moduleCases.length;
    const target = moduleCases[prevIdx];
    if (target) handleLoadCase(target);
  };

  const handleNextCase = () => {
    const nextIdx = (activeIndex + 1) % moduleCases.length;
    const target = moduleCases[nextIdx];
    if (target) handleLoadCase(target);
  };

  const completedSet = new Set(completedExamCaseIds);
  const moduleCompletedCount = moduleCases.filter(
    (c) => completedSet.has(c.id) || (c.id === activeCase.id && isPassed),
  ).length;
  const totalCompletedCount = new Set([
    ...completedExamCaseIds,
    ...(isPassed ? [activeCase.id] : []),
  ]).size;

  const isResident = activeCase.level === 'resident';

  return (
    <div className="flex flex-col gap-2.5" data-testid="exam-mode-drawer">
      {/* Case Selector Pills + Scoreboard */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* 6 Case Pills for Active Module + Prev/Next */}
        <div className="flex flex-wrap items-center gap-1 min-w-0">
          <button
            type="button"
            onClick={handlePrevCase}
            aria-label={t.shell.challenges.exam.prevCase}
            title={t.shell.challenges.exam.prevCase}
            className="inline-flex items-center justify-center w-6 h-6 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
          >
            <ChevronLeft size={13} strokeWidth={1.5} />
          </button>

          {moduleCases.map((c, idx) => {
            const selected = c.id === activeCase.id;
            const done = completedSet.has(c.id) || (selected && isPassed);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleLoadCase(c)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-pill)] border text-[11px] font-medium transition-colors cursor-pointer ${
                  selected
                    ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-surface)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {done && (
                  <CheckCircle2
                    size={11}
                    strokeWidth={1.75}
                    className={selected ? 'text-[#34D399]' : 'text-[var(--status-optimal)]'}
                  />
                )}
                <span className="font-mono tabular">
                  {t.shell.challenges.exam.caseLabel} {idx + 1}
                </span>
                <span
                  className={`text-[9.5px] uppercase tracking-[0.03em] ${
                    selected ? 'text-white/75' : 'text-[var(--ink-muted)]'
                  }`}
                >
                  {c.level === 'resident' ? 'R' : 'S'}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleNextCase}
            aria-label={t.shell.challenges.exam.nextCase}
            title={t.shell.challenges.exam.nextCase}
            className="inline-flex items-center justify-center w-6 h-6 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
          >
            <ChevronRight size={13} strokeWidth={1.5} />
          </button>
        </div>

        {/* Scoreboard & Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Score / Streak / Best / Total Progress */}
          <div className="inline-flex flex-wrap items-center gap-2 px-2.5 py-0.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-page)] font-mono tabular text-[10.5px] text-[var(--ink-secondary)]">
            <span className="inline-flex items-center gap-1 text-[var(--ink-primary)] font-semibold">
              <Trophy size={11} strokeWidth={1.5} className="text-[var(--accent-primary)]" />
              {t.shell.challenges.exam.score} {examScore}
            </span>
            <span aria-hidden="true" className="text-[var(--border-strong)]">
              ·
            </span>
            <span className="inline-flex items-center gap-1">
              <Flame size={11} strokeWidth={1.5} className="text-[#E85D4A]" />
              {t.shell.challenges.exam.streak} {examStreak} ({t.shell.challenges.exam.bestStreak}{' '}
              {examBestStreak})
            </span>
            <span aria-hidden="true" className="text-[var(--border-strong)]">
              ·
            </span>
            <span>
              {t.shell.challenges.moduleProgress} {moduleCompletedCount}/6 ·{' '}
              {t.shell.challenges.exam.allModulesProgress} {totalCompletedCount}/24
            </span>
          </div>

          {/* Optional Timer (60s / 90s) */}
          <div className="inline-flex items-center gap-1 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-page)] px-1.5 py-0.5">
            <Timer size={12} strokeWidth={1.5} className="text-[var(--ink-muted)]" />
            <div className="inline-flex items-center gap-0.5 border-r border-[var(--border-hairline)] pr-1">
              {([60, 90] as const).map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => handleSelectTimerPreset(sec)}
                  className={`px-1 py-0.2 rounded text-[10px] font-mono tabular cursor-pointer transition-colors ${
                    timerPresetSec === sec
                      ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] font-medium'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
            <span
              className={`font-mono tabular text-[11px] font-semibold min-w-[34px] text-center ${
                secondsLeft === 0
                  ? 'text-[var(--status-danger)]'
                  : secondsLeft <= 15 && timerRunning
                    ? 'text-[var(--accent-primary)]'
                    : 'text-[var(--ink-primary)]'
              }`}
            >
              {formatCountdown(secondsLeft)}
            </span>
            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) {
                  setSecondsLeft(timerPresetSec);
                  setTimerRunning(true);
                } else {
                  setTimerRunning((prev) => !prev);
                }
              }}
              aria-label={
                timerRunning ? t.shell.challenges.exam.timerStop : t.shell.challenges.exam.timerStart
              }
              title={
                timerRunning ? t.shell.challenges.exam.timerStop : t.shell.challenges.exam.timerStart
              }
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[10.5px] font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] cursor-pointer"
            >
              {timerRunning ? (
                <>
                  <Pause size={10} strokeWidth={1.5} />
                  <span>{t.shell.challenges.exam.timerStop}</span>
                </>
              ) : (
                <>
                  <Play size={10} strokeWidth={1.5} />
                  <span>{t.shell.challenges.exam.timerStart}</span>
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleLoadCase(activeCase)}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
          >
            <RotateCcw size={12} strokeWidth={1.5} />
            <span>{t.shell.challenges.exam.loadCase}</span>
          </button>

          <button
            type="button"
            onClick={resetExamProgress}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-page)] text-[10.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
          >
            <span>{t.shell.challenges.exam.resetProgress}</span>
          </button>
        </div>
      </div>

      {/* Case Vignette Card */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2.5 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-pill)] border text-[10.5px] font-medium ${
                isResident
                  ? 'border-[#D97706]/35 bg-[#FEF3C7] text-[#92400E]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
              }`}
            >
              <GraduationCap size={11} strokeWidth={1.5} />
              <span>
                {isResident ? t.shell.challenges.exam.resident : t.shell.challenges.exam.student}
              </span>
            </span>

            <span className="font-mono tabular text-[10.5px] text-[var(--ink-muted)]">
              +{activeCase.points} pts
            </span>

            <h3 className="font-display text-[14.5px] font-semibold text-[var(--ink-primary)] m-0 leading-snug">
              {term(activeCase.title[locale])}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              aria-expanded={showHint}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-md)] border text-[11px] font-medium transition-colors cursor-pointer ${
                showHint
                  ? 'border-[var(--accent-primary)] bg-[#FEF3C7] text-[#92400E]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Lightbulb size={12} strokeWidth={1.5} />
              <span>{t.shell.challenges.exam.showHint}</span>
            </button>

            <span
              data-testid="exam-case-status-badge"
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-pill)] border text-[11px] font-medium ${
                isPassed
                  ? 'border-[#10B981]/40 bg-[#ECFDF5] text-[#065F46]'
                  : 'border-[#D97706]/35 bg-[#FEF3C7] text-[#92400E]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isPassed ? 'bg-[var(--status-optimal)]' : 'bg-[var(--accent-primary)]'
                }`}
              />
              {isPassed ? t.shell.challenges.statusPass : t.shell.challenges.statusInProgress}
            </span>
          </div>
        </div>

        <p className="m-0 text-[12px] text-[var(--ink-secondary)] leading-relaxed">
          {term(activeCase.vignette[locale])}
        </p>

        {showHint && (
          <div className="rounded-[var(--radius-sm)] border border-[#D97706]/30 bg-[#FEF3C7]/45 px-2.5 py-1.5 text-[11.5px] text-[#78350F] flex items-start gap-1.5">
            <Lightbulb size={13} strokeWidth={1.5} className="shrink-0 mt-0.5 text-[#D97706]" />
            <div>
              <span className="font-semibold mr-1">{t.shell.challenges.exam.hint}:</span>
              <span>{term(activeCase.hint[locale])}</span>
            </div>
          </div>
        )}

        {isPassed && (
          <div className="rounded-[var(--radius-sm)] border border-[#10B981]/35 bg-[#ECFDF5] px-2.5 py-1.5 text-[11.5px] text-[#065F46] flex items-start gap-1.5">
            <CheckCircle2
              size={14}
              strokeWidth={1.75}
              className="shrink-0 mt-0.5 text-[#059669]"
            />
            <div>
              <span className="font-semibold mr-1">{t.shell.challenges.exam.explanation}:</span>
              <span>{term(activeCase.explanation[locale])}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
