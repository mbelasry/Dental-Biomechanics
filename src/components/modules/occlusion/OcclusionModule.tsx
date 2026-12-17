import { useMemo, type ReactNode, type RefObject } from 'react';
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
  const output = useMemo(() => solveOcclusion(occlusion), [occlusion]);

  return (
    <Workspace
      banner={banner}
      stage={<OcclusionStage stageRef={stageRef} input={occlusion} output={output} />}
      dock={<OcclusionPanel input={occlusion} output={output} />}
    />
  );
}
