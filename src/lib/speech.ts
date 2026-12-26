/**
 * Leitura em voz alta com a voz do próprio aparelho. Só usa vozes locais: as vozes da internet enviam o
 * texto para fora, e ele pode falar do aluno.
 */
type VoiceInfo = Pick<SpeechSynthesisVoice, 'lang' | 'localService'>;

export function pickVoice<T extends VoiceInfo>(voices: readonly T[]): T | undefined {
  const local = voices.filter(v => v.localService && /^pt([-_]|$)/i.test(v.lang));
  return local.find(v => /^pt[-_]br/i.test(v.lang)) ?? local[0];
}

const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : undefined);

export const localVoice = () => pickVoice(synth()?.getVoices() ?? []);

/** As vozes carregam depois da página */
export function onVoicesChange(listener: () => void) {
  const s = synth();
  s?.addEventListener?.('voiceschanged', listener);
  return () => s?.removeEventListener?.('voiceschanged', listener);
}

export function speak(text: string, onEnd: () => void) {
  const s = synth();
  const voice = localVoice();
  if (!s || !voice) return;
  s.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.95;
  utterance.onend = onEnd;
  utterance.onerror = onEnd;
  s.speak(utterance);
}

export const stopSpeaking = () => synth()?.cancel();
