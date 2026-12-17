import { useMemo, type ReactNode, type RefObject } from 'react';
import { solveJaw } from '../../../engine/jawKinematics';
import { useSimStore } from '../../../store/useSimStore';
import { Workspace } from '../../shell/Workspace';
import { JawStage } from './JawStage';
import { JawPanel } from './JawPanel';

interface ModuleProps {
  stageRef: RefObject<HTMLDivElement | null>;
  banner?: ReactNode;
}

export function JawModule({ stageRef, banner }: ModuleProps) {
  const jaw = useSimStore((s) => s.jaw);
  const activePresetId = useSimStore((s) => s.activeJawPresetId);
  const updateJaw = useSimStore((s) => s.updateJaw);
  const applyPreset = useSimStore((s) => s.applyJawPreset);
  const resetJaw = useSimStore((s) => s.resetJaw);

  const output = useMemo(() => solveJaw(jaw), [jaw]);

  return (
    <Workspace
      banner={banner}
      stage={
        <JawStage
          stageRef={stageRef}
          input={jaw}
          output={output}
          activePresetId={activePresetId}
          onUpdate={updateJaw}
          onApplyPreset={applyPreset}
          onReset={resetJaw}
        />
      }
      dock={<JawPanel input={jaw} output={output} onUpdate={updateJaw} />}
    />
  );
}
