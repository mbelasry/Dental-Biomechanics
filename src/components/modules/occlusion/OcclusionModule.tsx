import { useMemo, type ReactNode, type RefObject } from 'react';
import { solveLateralOcclusion } from '../../../engine/occlusionLateralSolver';
import { solveOcclusion } from '../../../engine/occlusionSolver';
import { useSimStore } from '../../../store/useSimStore';
import { Workspace } from '../../shell/Workspace';
import { OcclusionPanel } from './OcclusionPanel';
import { OcclusionStage } from './OcclusionStage';

interface ModuleProps {
  stageRef: RefObject<HTMLDivElement | null>;
  banner?: ReactNode;
}

export function OcclusionModule({ stageRef, banner }: ModuleProps) {
  const occlusion = useSimStore((s) => s.occlusion);
  const occlusionPlane = useSimStore((s) => s.occlusionPlane);
  const occlusionLateral = useSimStore((s) => s.occlusionLateral);
  const pinnedOcclusion = useSimStore((s) => s.pinnedOcclusion);
  const pinnedOcclusionLateral = useSimStore((s) => s.pinnedOcclusionLateral);

  const output = useMemo(() => solveOcclusion(occlusion), [occlusion]);
  const lateralOutput = useMemo(
    () => solveLateralOcclusion(occlusionLateral),
    [occlusionLateral],
  );

  const pinnedOutput = useMemo(
    () => (pinnedOcclusion ? solveOcclusion(pinnedOcclusion) : null),
    [pinnedOcclusion],
  );
  const pinnedLateralOutput = useMemo(
    () => (pinnedOcclusionLateral ? solveLateralOcclusion(pinnedOcclusionLateral) : null),
    [pinnedOcclusionLateral],
  );

  return (
    <Workspace
      banner={banner}
      stage={
        <OcclusionStage
          stageRef={stageRef}
          plane={occlusionPlane}
          input={occlusion}
          output={output}
          lateralInput={occlusionLateral}
          lateralOutput={lateralOutput}
          pinnedInput={pinnedOcclusion}
          pinnedOutput={pinnedOutput}
          pinnedLateralInput={pinnedOcclusionLateral}
          pinnedLateralOutput={pinnedLateralOutput}
        />
      }
      dock={
        <OcclusionPanel
          plane={occlusionPlane}
          input={occlusion}
          output={output}
          lateralInput={occlusionLateral}
          lateralOutput={lateralOutput}
        />
      }
    />
  );
}
