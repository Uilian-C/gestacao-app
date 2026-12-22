// "O bebê nasceu": as contagens acabam, o Hoje vira a chegada e dá para desfazer.
import { check, finish, launch, OUT, phone, quickAccount } from './lib.mjs';

const b = await launch();
const p = await phone(b);
const dum = new Date(Date.now() - 39 * 7 * 86_400_000).toLocaleDateString('en-CA');
await quickAccount(p, { name: 'Ana', dum });
await p.reload();

await p.getByRole('button', { name: 'O bebê nasceu?' }).click();
const sec = p.getByRole('region', { name: 'O bebê nasceu' });
await sec.getByRole('button', { name: 'O bebê nasceu', exact: true }).click();
await sec.getByRole('button', { name: 'Ainda não nasceu' }).waitFor();
await p.reload();
await p.getByRole('heading', { name: 'O bebê chegou' }).waitFor();
check((await p.getByRole('button', { name: 'Senti algo' }).count()) === 0 && (await p.getByText(/Faltam/).count()) === 0, 'sem contagem nem cartões da gestação');
check(await p.getByRole('button', { name: /^Guardar a chegada/ }).isVisible(), 'com o caminho para guardar a chegada');
await p.screenshot({ path: `${OUT}nasceu.png`, fullPage: true });
await p.emulateMedia({ colorScheme: 'dark' });
await p.screenshot({ path: `${OUT}nasceu-escuro.png`, fullPage: true });
await p.getByRole('navigation', { name: 'Seções' }).filter({ visible: true }).getByRole('button', { name: /^Agenda/ }).click();
await p.getByRole('group', { name: 'Parte da agenda' }).waitFor();
check((await p.getByRole('button', { name: 'Pré-natal', exact: true }).count()) === 0, 'o roteiro do pré-natal sai da Agenda');

await p.getByRole('navigation', { name: 'Seções' }).filter({ visible: true }).getByRole('button', { name: /^Hoje/ }).click();
await p.getByRole('button', { name: 'Corrigir o dia do nascimento' }).click();
await sec.getByRole('button', { name: 'Ainda não nasceu' }).click();
await p.getByRole('button', { name: 'Fechar' }).first().click();
await p.getByRole('button', { name: 'Senti algo' }).waitFor();
check(true, 'desfazer traz a gestação de volta');

await b.close();
finish();
