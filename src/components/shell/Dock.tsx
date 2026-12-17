import type { ReactNode } from 'react';

interface DockProps {
  children: ReactNode;
}

export function Dock({ children }: DockProps) {
  return (
    <div className="w-full lg:h-full rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 lg:p-5 lg:overflow-y-auto flex flex-col gap-4">
      {children}
    </div>
  );
}
