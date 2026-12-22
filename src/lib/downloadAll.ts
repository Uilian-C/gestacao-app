import { zipWriter } from './zip';

export interface ExportFile {
  origem: 'diario' | 'exame';
  id: string;
  tipo: string;
  data: string;
  titulo: string | null;
}

const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf', 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm' };

const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40).toLowerCase();

/** "fotos/2026-07-01-1.jpg", "exames/2026-07-01-morfologico-2.pdf". */
export function fileName(f: ExportFile, n: number): string {
  const folder = f.origem === 'exame' ? 'exames' : f.tipo.startsWith('video/') ? 'videos' : 'fotos';
  const title = f.titulo ? slug(f.titulo) : '';
  return `${folder}/${f.data.slice(0, 10)}${title ? `-${title}` : ''}-${n}.${EXT[f.tipo] ?? 'bin'}`;
}

/** Junta os dados e todos os arquivos num .zip. Devolve quantos não puderam ser baixados. */
export async function buildBackup(onProgress: (done: number, total: number) => void) {
  const res = await fetch('/api/account');
  if (!res.ok) throw new Error('Não foi possível preparar a cópia. Tentem de novo.');
  const json = await res.text();
  const files: ExportFile[] = JSON.parse(json).space?.arquivos ?? [];
  const zip = zipWriter();
  await zip.add('dados.json', new Blob([json]));
  const failed: string[] = [];
  for (const [i, f] of files.entries()) {
    onProgress(i, files.length);
    const name = fileName(f, i + 1);
    try {
      const file = await fetch(f.origem === 'exame' ? `/api/exames?arquivo=${f.id}` : `/api/fotos?id=${f.id}`);
      if (!file.ok) throw new Error();
      await zip.add(name, await file.blob());
    } catch {
      failed.push(name);
    }
  }
  if (failed.length) await zip.add('faltaram.txt', new Blob([`Não foi possível baixar:\n${failed.join('\n')}\n`]));
  return { blob: zip.finish(), failed: failed.length };
}
