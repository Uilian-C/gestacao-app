// "Baixar tudo": o .zip leva os dados e as fotos.
import { execFileSync } from 'node:child_process';
import { check, finish, launch, OUT, phone, quickAccount } from './lib.mjs';

const b = await launch();
const p = await phone(b, { acceptDownloads: true });
await quickAccount(p, { name: 'Ana' });
const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 1), Buffer.from([0xff, 0xd9])]).toString('base64');
const ok = await p.evaluate(async jpg => {
  const call = async (path, body) => (await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).json();
  const entry = await call('/api/data', { op: 'createEntry', date: new Date().toLocaleDateString('en-CA'), body: 'Barriga', visibility: 'shared', folder: 'barriga' });
  return call('/api/fotos', { op: 'add', entryId: entry.id, data: jpg });
}, jpg);
check(!ok.error, 'foto guardada');
await p.reload();

await p.getByRole('button', { name: /^Abrir nosso espaço/ }).first().click();
const [download] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Baixar tudo com fotos e vídeos' }).click()]);
const path = `${OUT}baixar-tudo.zip`;
await download.saveAs(path);
const names = execFileSync('python3', ['-c', 'import sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; print("\\n".join(z.namelist()))', path]).toString();
check(names.includes('dados.json') && /fotos\/\d{4}-\d{2}-\d{2}-1\.jpg/.test(names) && !names.includes('faltaram'), `o .zip leva os dados e a foto: ${names.trim().replace('\n', ', ')}`);

await b.close();
finish();
