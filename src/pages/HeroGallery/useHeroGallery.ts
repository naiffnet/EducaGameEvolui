import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../db/database';
import type { RpgGender } from '../../types';
import { getHeroFamily, resolveHeroSpec, type HeroFamilyId, type HeroSpec } from '../../engine/HeroCatalog';
import { parseSchoolYear } from '../../engine/SkillMasteryEngine';

/** Família aberta, aparência escolhida, respostas do quiz e a gravação do herói */
export function useHeroGallery() {
  const { currentUser, refreshUser } = useAuth();
  const char = currentUser?.rpgCharacter;
  const isStudent = currentUser?.role === 'STUDENT' && !!char;
  const schoolYear = parseSchoolYear(currentUser?.schoolClass);
  const currentSpec = resolveHeroSpec(char?.heroSpecId, char?.selectedClass);

  const [tab, setTab] = useState<'gallery' | 'quiz'>('gallery');
  const [familyId, setFamilyId] = useState<HeroFamilyId>(currentSpec?.familyId ?? 'ARCANISTA');
  const [gender, setGender] = useState<RpgGender>(char?.gender ?? 'MALE');
  const [skinTone, setSkinTone] = useState(char?.appearance?.skinTone ?? 1);
  const hairColor = char?.appearance?.hairColor ?? (char?.gender === 'FEMALE' ? 2 : 1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [saved, setSaved] = useState<string | null>(null);

  // A roupa da loja continua ao trocar de herói ou de pele
  const appearance = { ...char?.appearance, skinTone, hairColor };
  const family = getHeroFamily(familyId);

  const chooseHero = (spec: HeroSpec) => {
    if (!currentUser || !char) return;
    db.updateUser({
      ...currentUser,
      rpgCharacter: { ...char, heroSpecId: spec.id, selectedClass: spec.legacyClass, gender, appearance },
    });
    refreshUser();
    setSaved(spec.id);
  };

  const saveAppearance = () => {
    if (!currentUser || !char) return;
    db.updateUser({ ...currentUser, rpgCharacter: { ...char, gender, appearance } });
    refreshUser();
    setSaved('appearance');
  };

  /** Mudou depois de salvar: o botão volta a dizer "Salvar aparência" */
  const changeLook = <T,>(set: (value: T) => void) => (value: T) => { set(value); setSaved(null); };

  return {
    char, isStudent, schoolYear, currentSpec, tab, setTab, familyId, setFamilyId, family, gender, setGender: changeLook(setGender),
    skinTone, setSkinTone: changeLook(setSkinTone), appearance, answers, setAnswers, saved, chooseHero, saveAppearance,
  };
}

export type HeroGalleryState = ReturnType<typeof useHeroGallery>;
