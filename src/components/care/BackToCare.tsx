import { ArrowLeft } from 'lucide-react';

/** O caminho de volta das páginas que abrem de Cuidar. */
export default function BackToCare({ onBack }: { onBack: () => void }) {
  return (
    <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-sm font-bold text-ink-soft mb-2">
      <ArrowLeft className="w-4 h-4" /> Cuidar
    </button>
  );
}
