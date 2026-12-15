import { useEffect, useState } from 'react';
import type { Language, PolityProfile } from '../../types/polity';

type RoModule = typeof import('./ro');

let cachedRoModule: RoModule | null = null;
let roModulePromise: Promise<RoModule> | null = null;

function loadRoPolityModule(): Promise<RoModule> {
  if (cachedRoModule) return Promise.resolve(cachedRoModule);
  if (!roModulePromise) {
    roModulePromise = import('./ro').then((mod) => {
      cachedRoModule = mod;
      return mod;
    });
  }
  return roModulePromise;
}

export function useLocalizedPolityText(
  profile: PolityProfile,
  lang: Language,
): { headOfStateTitle: string; poliSciNote: string } {
  const [roMod, setRoMod] = useState<RoModule | null>(cachedRoModule);

  useEffect(() => {
    if (lang !== 'ro' || roMod) return;
    let cancelled = false;
    loadRoPolityModule().then((mod) => {
      if (!cancelled) setRoMod(mod);
    });
    return () => {
      cancelled = true;
    };
  }, [lang, roMod]);

  if (lang === 'ro' && roMod) {
    return roMod.getLocalizedPolityText(profile, 'ro');
  }

  return {
    headOfStateTitle: profile.headOfStateTitle,
    poliSciNote: profile.poliSciNote,
  };
}
