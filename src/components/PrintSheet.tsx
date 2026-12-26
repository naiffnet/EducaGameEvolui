import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** Manda o conteúdo para a impressora e avisa quando terminar. Só aparece no papel (styles/print.css) */
export function PrintSheet({ children, onDone }: { children: ReactNode; onDone: () => void }) {
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; }, [onDone]);
  useEffect(() => {
    const finish = () => done.current();
    window.addEventListener('afterprint', finish);
    const timer = setTimeout(() => window.print(), 50);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('afterprint', finish);
    };
  }, []);
  return createPortal(<div className="print-sheet">{children}</div>, document.body);
}
