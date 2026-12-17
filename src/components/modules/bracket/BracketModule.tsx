import { useMemo, type ReactNode, type RefObject } from 'react';
import { solveBracket } from '../../../engine/bracketSolver';
import { useSimStore } from '../../../store/useSimStore';
import { Workspace } from '../../shell/Workspace';
import { BracketStage } from './BracketStage';
import { BracketPanel } from './BracketPanel';

interface ModuleProps {
  stageRef: RefObject<HTMLDivElement | null>;
  banner?: ReactNode;
}

export function BracketModule({ stageRef, banner }: ModuleProps) {
  const bracket = useSimStore((s) => s.bracket);
  const activePresetId = useSimStore((s) => s.activeBracketPresetId);
  const updateBracket = useSimStore((s) => s.updateBracket);
  const applyPreset = useSimStore((s) => s.applyBracketPreset);
  const resetBracket = useSimStore((s) => s.resetBracket);

  const output = useMemo(() => solveBracket(bracket), [bracket]);

  return (
    <Workspace
      banner={banner}
      stage={
        <BracketStage
          stageRef={stageRef}
          input={bracket}
          output={output}
          activePresetId={activePresetId}
          onUpdate={updateBracket}
          onSelectPreset={applyPreset}
          onReset={resetBracket}
        />
      }
      dock={<BracketPanel input={bracket} output={output} onUpdate={updateBracket} />}
    />
  );
}
