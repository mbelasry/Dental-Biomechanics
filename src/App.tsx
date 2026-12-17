import { useRef } from 'react';
import { useSimStore } from './store/useSimStore';
import { Header } from './components/shell/Header';
import { DisclaimerFooter } from './components/shell/DisclaimerFooter';
import { BracketModule } from './components/modules/bracket/BracketModule';
import { JawModule } from './components/modules/jaw/JawModule';
import { OcclusionModule } from './components/modules/occlusion/OcclusionModule';

export function App() {
  const activeModule = useSimStore((s) => s.activeModule);
  const stageRef = useRef<HTMLDivElement>(null);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--ink-primary)]">
      <Header stageRef={stageRef} />

      <div className="flex-1 min-h-0">
        {activeModule === 'bracket' && <BracketModule stageRef={stageRef} />}
        {activeModule === 'jaw' && <JawModule stageRef={stageRef} />}
        {activeModule === 'occlusion' && <OcclusionModule stageRef={stageRef} />}
      </div>

      <DisclaimerFooter />
    </div>
  );
}

export default App;
