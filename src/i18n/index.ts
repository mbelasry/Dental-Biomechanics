import { useSimStore } from '../store/useSimStore';
import type { DualTerm } from '../engine/types';
import { en } from './en';
import { fr } from './fr';

const dictionaries = {
  en,
  fr,
} as const;

export function useT() {
  const locale = useSimStore((s) => s.locale);
  const terminology = useSimStore((s) => s.terminology);
  const t = dictionaries[locale];

  const term = (dual: DualTerm): string => dual[terminology];

  return {
    t,
    term,
    locale,
    terminology,
  };
}
