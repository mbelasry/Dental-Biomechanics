import type { ReactNode, RefObject } from 'react';
import { Workspace } from '../../shell/Workspace';
import { AtlasStage } from './AtlasStage';
import { AtlasPanel } from './AtlasPanel';

interface ModuleProps {
  stageRef: RefObject<HTMLDivElement | null>;
  banner?: ReactNode;
}

export function AtlasModule({ stageRef, banner }: ModuleProps) {
  return (
    <Workspace
      banner={banner}
      stage={<AtlasStage stageRef={stageRef} />}
      dock={<AtlasPanel />}
    />
  );
}
