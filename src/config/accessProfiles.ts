/**
 * Perfis dos botões de acesso do site (site/acesso.html), que abrem o app com ?perfil=…
 * Só preparam a tela de entrada: quem decide o que a pessoa vê é a conta e a senha.
 */
export const ACCESS_PROFILES = {
  aluno: { title: 'Entrar como aluno', hint: 'Use o usuário e a senha que a escola criou para você. Esqueceu? Peça ajuda na secretaria.' },
  familia: { title: 'Entrar como família', hint: 'Use o e-mail que você informou à escola. A conta mostra só os filhos ligados a você.' },
  professor: { title: 'Entrar como professor', hint: 'Use o e-mail e a senha da sua conta de professor.' },
  gestao: { title: 'Entrar como gestão escolar', hint: 'Para direção, coordenação e secretaria da escola. Use o e-mail e a senha da sua conta.' },
} as const;

export type AccessProfile = keyof typeof ACCESS_PROFILES;

export function profileFromUrl(search: string): AccessProfile | null {
  const value = new URLSearchParams(search).get('perfil') ?? '';
  return Object.hasOwn(ACCESS_PROFILES, value) ? (value as AccessProfile) : null;
}
