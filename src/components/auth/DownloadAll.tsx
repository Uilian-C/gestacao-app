import { useState } from 'react';
import { Download } from 'lucide-react';
import { buildBackup } from '../../lib/downloadAll';
import { toISODate } from '../../lib/dates';
import { Button } from '../ui';

export default function DownloadAll() {
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    setStatus('Preparando…');
    try {
      const { blob, failed } = await buildBackup((done, total) => setStatus(`Baixando ${done + 1} de ${total}…`));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tumtum-${toISODate(new Date())}.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setStatus(failed ? `Pronto, mas ${failed} ${failed === 1 ? 'arquivo não veio' : 'arquivos não vieram'}. A lista está em "faltaram.txt".` : 'Pronto. O arquivo está nos downloads.');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Não foi possível preparar a cópia. Tentem de novo.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-2">
      <Button disabled={busy} onClick={run}>
        <Download /> Baixar tudo com fotos e vídeos
      </Button>
      {status && <p role="status" className="text-sm text-ink-soft">{status}</p>}
    </div>
  );
}
