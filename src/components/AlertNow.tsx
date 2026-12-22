import { AlertTriangle, Phone } from 'lucide-react';
import type { AlertKind } from '../lib/alerts';

/** O aviso de urgência, com o telefone a um toque. */
export default function AlertNow({ kind, children }: { kind: AlertKind; children?: React.ReactNode }) {
  return (
    <div className="flex gap-3 rounded-2xl bg-alert-soft text-alert p-4 text-left" role="alert">
      <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
      <div className="space-y-3 min-w-0">
        <p className="text-sm">
          {children ??
            (kind === 'emocional' ? (
              <>
                <strong>Você não precisa passar por isso sem ajuda.</strong> Ligue para o CVV no 188, de graça e a qualquer hora, chame alguém de confiança e conte à equipe do pré-natal.
              </>
            ) : (
              <>
                <strong>Isso pode ser um sinal de alerta.</strong> Não esperem a próxima consulta: liguem para o obstetra ou vão à maternidade agora.
              </>
            ))}
        </p>
        <div className="flex flex-wrap gap-2">
          {kind === 'emocional' && (
            <a href="tel:188" className="inline-flex items-center gap-2 rounded-full bg-alert text-on-accent px-4 py-2 text-sm font-extrabold">
              <Phone className="w-4 h-4" /> CVV 188
            </a>
          )}
          <a href="tel:192" className="inline-flex items-center gap-2 rounded-full bg-alert text-on-accent px-4 py-2 text-sm font-extrabold">
            <Phone className="w-4 h-4" /> SAMU 192
          </a>
        </div>
      </div>
    </div>
  );
}
