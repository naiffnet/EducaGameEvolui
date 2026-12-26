import { expect, it } from 'vitest';
import { pickVoice } from '../src/lib/speech';

const voice = (lang: string, localService = true) => ({ lang, localService });

it('lê só com voz em português instalada no aparelho, de preferência do Brasil', () => {
  expect(pickVoice([voice('en-US'), voice('pt-PT'), voice('pt_BR')])?.lang).toBe('pt_BR');
  expect(pickVoice([voice('pt-PT')])?.lang).toBe('pt-PT');
  expect(pickVoice([voice('pt-BR', false), voice('en-US')])).toBeUndefined();
  expect(pickVoice([])).toBeUndefined();
});
