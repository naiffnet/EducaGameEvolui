import { useSyncExternalStore } from 'react';

/** Mesmo ponto de quebra do CSS (.dashboard-grid em styles/layout.css): abaixo dele o menu vira gaveta. */
export const MOBILE_NAV_QUERY = '(max-width: 1024px)';

/** Diz se a media query bate agora e acompanha as mudanças (girar o celular, redimensionar a janela). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      if (typeof window === 'undefined' || !window.matchMedia) return () => {};
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () => typeof window !== 'undefined' && !!window.matchMedia?.(query).matches,
    () => false,
  );
}
