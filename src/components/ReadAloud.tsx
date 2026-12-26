import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { localVoice, onVoicesChange, speak, stopSpeaking } from '../lib/speech';

/** Botão "Ouvir": lê o texto em voz alta. Some nos aparelhos sem voz em português instalada */
export function ReadAloud({ text, label = 'Ouvir' }: { text: string; label?: string }) {
  const available = useSyncExternalStore(onVoicesChange, () => !!localVoice());
  const [speaking, setSpeaking] = useState(false);
  const active = useRef(false);
  const finish = () => { active.current = false; setSpeaking(false); };

  // Trocou o texto ou saiu da tela: para de ler
  useEffect(() => () => {
    if (active.current) stopSpeaking();
    active.current = false;
    setSpeaking(false);
  }, [text]);

  if (!available) return null;
  const toggle = () => {
    if (speaking) {
      stopSpeaking();
      finish();
      return;
    }
    speak(text, finish);
    active.current = true;
    setSpeaking(true);
  };
  return (
    <button type="button" className="btn btn-secondary btn-sm inline-row gap-6 no-shrink" style={{ alignSelf: 'flex-start' }} onClick={toggle} aria-pressed={speaking}>
      {speaking ? <><Square size={14} /> Parar</> : <><Volume2 size={16} /> {label}</>}
    </button>
  );
}
