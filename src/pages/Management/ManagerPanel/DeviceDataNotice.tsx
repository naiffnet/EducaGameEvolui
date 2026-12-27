import { useState } from 'react';
import { describeKept, discardKept, importKept } from '../../../db/deviceImport';
import { useSystem } from '../../../context/SystemContext';

/** Registros antigos que ficaram só neste aparelho: a gestão envia para a escola ou descarta */
export function DeviceDataNotice() {
  const { addLog } = useSystem();
  const [text, setText] = useState(describeKept);
  if (!text) return null;

  const send = () => {
    importKept();
    addLog('Envio de Registros', `Registros guardados neste aparelho enviados para a escola: ${text}.`);
    setText('');
  };
  const discard = () => {
    if (!window.confirm(`Apagar de vez deste aparelho: ${text}? Não dá para desfazer.`)) return;
    discardKept();
    setText('');
  };

  return (
    <section className="card mg-section" aria-label="Registros guardados neste aparelho">
      <h3>Há registros que só existem neste aparelho</h3>
      <p className="text-soft mt-0">São de antes de esta parte passar a ser compartilhada: {text}. Confira com a equipe e envie de um aparelho só, para não repetir lançamentos.</p>
      <div className="row gap-8 wrap">
        <button type="button" className="btn btn-primary btn-sm" onClick={send}>Enviar para a escola</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={discard}>Descartar</button>
      </div>
    </section>
  );
}
