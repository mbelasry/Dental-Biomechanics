import { useEffect, useMemo } from 'react';
import { Award, CheckCircle2, RotateCcw, X } from 'lucide-react';
import { getBracketRepresentativeFdi } from '../../anatomy/dentalNomenclature';
import { solveBracket } from '../../engine/bracketSolver';
import { CHALLENGES } from '../../engine/challenges';
import { solveJaw } from '../../engine/jawKinematics';
import { solveOcclusion } from '../../engine/occlusionSolver';
import type { ChallengeDefinition } from '../../engine/types';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { ExamModeDrawer } from './ExamModeDrawer';

export function ChallengeBanner() {
  const activeModule = useSimStore((s) => s.activeModule);
  const activeChallengeId = useSimStore((s) => s.activeChallengeId);
  const completedChallengeIds = useSimStore((s) => s.completedChallengeIds);
  const setChallengeOpen = useSimStore((s) => s.setChallengeOpen);
  const setActiveChallengeId = useSimStore((s) => s.setActiveChallengeId);
  const markChallengeCompleted = useSimStore((s) => s.markChallengeCompleted);

  const challengeTab = useSimStore((s) => s.challengeTab);
  const setChallengeTab = useSimStore((s) => s.setChallengeTab);

  const bracket = useSimStore((s) => s.bracket);
  const selectedToothFdi = useSimStore((s) => s.selectedToothFdi);
  const setSelectedToothFdi = useSimStore((s) => s.setSelectedToothFdi);
  const setDentitionMode = useSimStore((s) => s.setDentitionMode);
  const jaw = useSimStore((s) => s.jaw);
  const occlusion = useSimStore((s) => s.occlusion);

  const resetBracket = useSimStore((s) => s.resetBracket);
  const updateBracket = useSimStore((s) => s.updateBracket);
  const resetJaw = useSimStore((s) => s.resetJaw);
  const updateJaw = useSimStore((s) => s.updateJaw);
  const resetOcclusion = useSimStore((s) => s.resetOcclusion);
  const updateOcclusion = useSimStore((s) => s.updateOcclusion);
  const setOcclusionPlane = useSimStore((s) => s.setOcclusionPlane);

  const { t, term, locale } = useT();

  const moduleChallenges = useMemo(
    () => CHALLENGES.filter((c) => c.module === activeModule),
    [activeModule],
  );

  // Auto-switch to Clinical Cases (Exam) tab when on Atlas or when module has 0 quick challenges
  useEffect(() => {
    if ((activeModule === 'atlas' || moduleChallenges.length === 0) && challengeTab !== 'exam') {
      setChallengeTab('exam');
    }
  }, [activeModule, challengeTab, moduleChallenges.length, setChallengeTab]);

  const effectiveTab: 'quick' | 'exam' =
    activeModule === 'atlas' || moduleChallenges.length === 0 ? 'exam' : challengeTab;

  const activeChallenge: ChallengeDefinition | undefined =
    moduleChallenges.find((c) => c.id === activeChallengeId) ?? moduleChallenges[0];

  const repFdi = getBracketRepresentativeFdi(selectedToothFdi);
  const bracketOutput = useMemo(() => solveBracket(bracket, repFdi), [bracket, repFdi]);
  const jawOutput = useMemo(() => solveJaw(jaw), [jaw]);
  const occlusionOutput = useMemo(() => solveOcclusion(occlusion), [occlusion]);

  const isPassed = useMemo(() => {
    if (!activeChallenge) return false;
    return activeChallenge.evaluate(
      { input: bracket, output: bracketOutput },
      { input: jaw, output: jawOutput },
      { input: occlusion, output: occlusionOutput },
    );
  }, [activeChallenge, bracket, bracketOutput, jaw, jawOutput, occlusion, occlusionOutput]);

  useEffect(() => {
    if (effectiveTab === 'quick' && activeChallenge && isPassed) {
      markChallengeCompleted(activeChallenge.id);
    }
  }, [activeChallenge, effectiveTab, isPassed, markChallengeCompleted]);

  const moduleCompletedCount = moduleChallenges.filter(
    (c) => completedChallengeIds.includes(c.id) || (c.id === activeChallenge?.id && isPassed),
  ).length;
  const totalCompletedCount = new Set([
    ...completedChallengeIds,
    ...(isPassed && activeChallenge ? [activeChallenge.id] : []),
  ]).size;

  const handleLoadStartingState = (challenge: ChallengeDefinition) => {
    setActiveChallengeId(challenge.id);
    if (challenge.module === 'bracket') {
      setDentitionMode('permanent');
      setSelectedToothFdi('11');
      resetBracket();
      updateBracket(challenge.startingInput);
    } else if (challenge.module === 'jaw') {
      resetJaw();
      updateJaw(challenge.startingInput);
    } else {
      setOcclusionPlane('sagittal');
      resetOcclusion();
      updateOcclusion(challenge.startingInput);
    }
  };

  const hasQuickChallenges = moduleChallenges.length > 0;

  return (
    <section
      aria-label={term(t.shell.challenges.bannerTitle)}
      className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--porcelain-pure)] px-3.5 py-2.5 flex flex-col gap-2.5"
    >
      {/* Editorial Top Bar: Title + Tabs (Quick Challenges | Clinical Cases) + Close */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-hairline)]">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-[12px] font-headline font-semibold text-[var(--deep-graphite)] shrink-0">
            <Award size={15} strokeWidth={1.5} className="text-[var(--bronze-ink)]" />
            <span>{term(t.shell.challenges.bannerTitle)}</span>
          </div>

          <div
            role="tablist"
            aria-label={term(t.shell.challenges.bannerTitle)}
            className="inline-flex items-center gap-1 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--limestone-tint)] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={effectiveTab === 'quick'}
              disabled={!hasQuickChallenges}
              onClick={() => setChallengeTab('quick')}
              className={`px-2.5 py-1 rounded-[var(--radius-sm)] text-[11px] font-headline font-medium transition-colors ${
                !hasQuickChallenges
                  ? 'text-[var(--obsidian-muted)] opacity-50 cursor-not-allowed'
                  : effectiveTab === 'quick'
                    ? 'bg-[var(--deep-graphite)] text-[var(--warm-porcelain)] cursor-pointer'
                    : 'text-[var(--obsidian)] hover:text-[var(--deep-graphite)] cursor-pointer'
              }`}
            >
              {t.shell.challenges.tabQuick}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={effectiveTab === 'exam'}
              onClick={() => setChallengeTab('exam')}
              className={`px-2.5 py-1 rounded-[var(--radius-sm)] text-[11px] font-headline font-medium transition-colors cursor-pointer ${
                effectiveTab === 'exam'
                  ? 'bg-[var(--deep-graphite)] text-[var(--warm-porcelain)]'
                  : 'text-[var(--obsidian)] hover:text-[var(--deep-graphite)]'
              }`}
            >
              {t.shell.challenges.tabExam}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setChallengeOpen(false)}
          aria-label={t.shell.challenges.close}
          title={t.shell.challenges.close}
          className="inline-flex items-center justify-center w-6 h-6 rounded-[var(--radius-sm)] text-[var(--obsidian-muted)] hover:text-[var(--deep-graphite)] hover:bg-[var(--limestone-tint)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--bronze-ink)]"
        >
          <X size={14} strokeWidth={1.5} />
        </button>
      </div>

      {effectiveTab === 'exam' ? (
        <ExamModeDrawer />
      ) : (
        activeChallenge && (
          <div className="flex flex-col gap-2">
            {/* Quick Challenge Pills & Progress */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1 min-w-0">
                {moduleChallenges.map((c, idx) => {
                  const selected = c.id === activeChallenge.id;
                  const done =
                    completedChallengeIds.includes(c.id) || (selected && isPassed);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setActiveChallengeId(c.id)}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-sm)] border text-[11px] font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-[var(--deep-graphite)] bg-[var(--deep-graphite)] text-[var(--warm-porcelain)]'
                          : 'border-[var(--border-hairline)] bg-[var(--limestone-tint)] text-[var(--obsidian)] hover:text-[var(--deep-graphite)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {done && (
                        <CheckCircle2
                          size={12}
                          strokeWidth={1.75}
                          className={selected ? 'text-[#34D399]' : 'text-[var(--status-optimal)]'}
                        />
                      )}
                      <span className="font-mono tabular">{idx + 1}.</span>
                      <span className="truncate max-w-[160px] sm:max-w-[220px]">
                        {term(c.title[locale])}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto min-w-0">
                <span className="px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--limestone-tint)] font-mono tabular text-[10.5px] text-[var(--obsidian)]">
                  {t.shell.challenges.moduleProgress} {moduleCompletedCount}/3 ·{' '}
                  {t.shell.challenges.totalProgress} {totalCompletedCount}/9
                </span>

                <button
                  type="button"
                  onClick={() => handleLoadStartingState(activeChallenge)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--porcelain-pure)] text-[11px] font-medium text-[var(--deep-graphite)] hover:border-[var(--border-strong)] hover:bg-[var(--limestone-tint)] transition-colors cursor-pointer"
                >
                  <RotateCcw size={12} strokeWidth={1.5} />
                  <span>{t.shell.challenges.loadStart}</span>
                </button>

                <span
                  data-testid="challenge-status-badge"
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-sm)] border text-[11px] font-medium ${
                    isPassed
                      ? 'border-[#10B981]/40 bg-[#ECFDF5] text-[#065F46]'
                      : 'border-[var(--champagne-bronze)]/45 bg-[var(--limestone-tint)] text-[var(--bronze-ink)]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isPassed ? 'bg-[var(--status-optimal)]' : 'bg-[var(--champagne-bronze)]'
                    }`}
                  />
                  {isPassed ? t.shell.challenges.statusPass : t.shell.challenges.statusInProgress}
                </span>
              </div>
            </div>

            {/* Prompt & Live Biomechanical Feedback */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] leading-snug">
              <p className="m-0 text-[var(--obsidian)]">
                {term(activeChallenge.prompt[locale])}
              </p>

              {isPassed && (
                <div className="shrink-0 sm:max-w-[46%] rounded-[var(--radius-sm)] border border-[#10B981]/35 bg-[#ECFDF5] px-2.5 py-1 text-[11.5px] text-[#065F46] flex items-start gap-1.5">
                  <CheckCircle2
                    size={14}
                    strokeWidth={1.75}
                    className="shrink-0 mt-0.5 text-[#059669]"
                  />
                  <span>{term(activeChallenge.successFeedback[locale])}</span>
                </div>
              )}
            </div>
          </div>
        )
      )}
    </section>
  );
}
