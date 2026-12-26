/** Linha de cores para escolher (pele, cabelo) */
export function SwatchRow({ title, label, colors, value, onChange }: { title: string; label: string; colors: string[]; value: number; onChange: (index: number) => void }) {
  return (
    <div role="group" aria-label={title}>
      <div className="fs-xs extrabold text-faint uppercase mb-4">{title}</div>
      <div className="flex wrap gap-6">
        {colors.map((c, i) => (
          <button key={c} type="button" aria-label={`${label} ${i + 1}`} aria-pressed={value === i} onClick={() => onChange(i)}
            style={{ width: 28, height: 28, borderRadius: 6, background: c, cursor: 'pointer', border: value === i ? '3px solid var(--primary)' : '1px solid var(--border)' }} />
        ))}
      </div>
    </div>
  );
}
