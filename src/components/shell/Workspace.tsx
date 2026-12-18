import type { ReactNode } from 'react';
import { useSimStore } from '../../store/useSimStore';

interface WorkspaceProps {
  stage: ReactNode;
  dock: ReactNode;
  banner?: ReactNode;
}

export function Workspace({ stage, dock, banner }: WorkspaceProps) {
  const viewMode = useSimStore((s) => s.viewMode);
  const mobileStageHeight =
    viewMode === 'combined' ? 'h-[58vh] min-h-[380px]' : 'h-[46vh] min-h-[260px]';

  return (
    <main className="w-full max-w-[1600px] mx-auto lg:h-[calc(100vh-56px-36px)] lg:overflow-hidden flex flex-col lg:px-4 lg:py-4 lg:gap-3 bg-[var(--warm-porcelain)]">
      {banner && <div className="px-3 pt-2 lg:px-0 lg:pt-0 shrink-0">{banner}</div>}

      <div className="flex-1 min-h-0 flex flex-col lg:flex-row lg:gap-4">
        {/* Left/Center (~66%): Dark Anatomical Stage (sticky on mobile) */}
        <section
          className={`sticky top-[89px] z-20 ${mobileStageHeight} bg-[var(--warm-porcelain)] px-3 py-2 lg:static lg:z-auto lg:p-0 lg:h-full lg:flex-[2] lg:min-w-0`}
        >
          {stage}
        </section>

        {/* Right (~34%, min 340, max 430px): Telemetry & Control Dock */}
        <aside className="px-3 pb-4 lg:p-0 lg:w-[34%] lg:min-w-[340px] lg:max-w-[430px] lg:h-full lg:min-h-0">
          {dock}
        </aside>
      </div>
    </main>
  );
}
