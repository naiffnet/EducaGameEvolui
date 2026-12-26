import { createContext, useContext } from 'react';
import { DEFAULT_ART_AGE, type ArtAge } from '../engine/ArtAge';

/** Faixa de idade usada nos desenhos dos heróis. Vem da turma de quem entrou no sistema */
export const HeroAgeContext = createContext<ArtAge>(DEFAULT_ART_AGE);

export const useHeroAge = () => useContext(HeroAgeContext);
