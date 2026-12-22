import { Phone } from 'lucide-react';
import AlertSigns from './AlertSigns';
import Sheet from './Sheet';

/** "Estou sentindo algo": os sinais de alerta, o 192 e o atalho para anotar um sintoma. */
export default function FeelingSheet({ onClose, onNewSymptom }: { onClose: () => void; onNewSymptom: () => void }) {
  return (
    <Sheet title="Quando procurar a maternidade" onClose={onClose}>
      <AlertSigns open />
      <div className="mt-5 space-y-2">
        <a href="tel:192" className="w-full flex items-center justify-center gap-2 rounded-full bg-alert text-on-accent px-4 py-3 text-[15px] font-extrabold">
          <Phone className="w-5 h-5" /> Ligar 192 (SAMU)
        </a>
        <button type="button" onClick={() => (onClose(), onNewSymptom())} className="w-full rounded-full bg-surface-2 text-ink px-4 py-3 text-[14px] font-bold">
          É outra coisa: anotar um sintoma
        </button>
        <p className="text-[12.5px] text-ink-mute">A lista não é completa. Na dúvida, liguem para a equipe de saúde ou vão à maternidade.</p>
      </div>
    </Sheet>
  );
}
