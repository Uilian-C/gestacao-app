// Cada casal do seu jeito: duas mães e a barriga solidária de dois pais. O cadastro
// pergunta como o bebê chama cada um e a cor; os textos e as cores seguem a escolha.
import { BASE, check, errs, finish, launch, phone, wait } from './lib.mjs';

const b = await launch();
const RUN = Date.now();

async function signUp(name, url = BASE) {
  const p = await phone(b);
  await p.goto(url);
  if (url === BASE) await p.getByRole('button', { name: 'Criar o nosso espaço' }).first().click();
  const create = p.getByRole('button', { name: 'Criar conta' }).first();
  if (url === BASE) await create.click();
  await p.getByLabel('Seu nome').fill(name);
  await p.getByLabel('E-mail').fill(`${name.split(' ')[0].toLowerCase()}-${RUN}@exemplo.com`);
  await p.getByLabel('Senha').fill('senha-forte-1');
  await p.locator('form').getByRole('button', { name: 'Criar conta' }).click();
  await p.getByRole('checkbox').check();
  await p.getByRole('button', { name: 'Concordo e quero continuar' }).click();
  await p.getByText(`Olá, ${name.split(' ')[0]}`).waitFor();
  return p;
}
const home = p => p.getByText(/^(Bom|Boa) /).first().waitFor();
const inviteLink = async p => {
  await p.getByRole('button', { name: /Abrir nosso espaço/ }).click();
  await p.getByRole('button', { name: 'Gerar link de convite' }).click();
  return (await p.locator('p.break-all').textContent()).trim();
};
const look = p => p.evaluate(() => ({ ...document.documentElement.dataset }));
const iso = days => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

// Duas mães: quem cria não é quem está grávida.
const lia = await signUp('Lia Prado');
await lia.getByRole('group', { name: 'Quem está grávida' }).getByRole('button', { name: 'Meu par' }).click();
await lia.getByRole('button', { name: 'Outro' }).click();
await lia.getByLabel('Outro nome').fill('Mamãe Lia');
await lia.getByRole('button', { name: 'Verde' }).click();
await lia.getByRole('button', { name: 'Criar o espaço da nossa gestação' }).click();
await lia.getByLabel('Data da última menstruação (DUM)').fill(iso(-157));
await lia.getByRole('button', { name: 'Salvar DUM' }).click();
await home(lia);
check((await look(lia)).corEu === 'verde' && (await look(lia)).corPai === 'verde', 'a cor escolhida pinta o app de quem acompanha');

const bia = await signUp('Bia Prado', await inviteLink(lia));
await bia.getByText('Lia Prado convidou você').waitFor();
await bia.getByRole('button', { name: 'Verde (já é da outra pessoa)' }).waitFor();
check((await bia.getByRole('group', { name: 'Quem está grávida' }).count()) === 0, 'quem entra pelo convite só diz o nome e a cor');
await bia.getByRole('button', { name: 'Mamãe' }).click();
await bia.getByRole('button', { name: 'Lilás' }).click();
await bia.getByRole('button', { name: 'Entrar no espaço' }).click();
await home(bia);
const biaLook = await look(bia);
check(biaLook.corMae === 'lilas' && biaLook.corPai === 'verde' && biaLook.corEu === 'lilas', 'as duas cores valem no app das duas');
await bia.getByRole('button', { name: /Abrir nosso espaço/ }).click();
const who = bia.getByRole('dialog');
check(await who.getByText('Mamãe Lia', { exact: true }).isVisible(), 'quem participa aparece como o bebê chama');

// Trocar de lugar troca o das duas: nunca ficam as duas no mesmo.
await who.getByRole('button', { name: 'Quem gesta' }).click();
await wait(1200);
const roles = await bia.evaluate(async () => (await (await fetch('/api/family')).json()).family.members.map(m => `${m.called}:${m.role}`).sort().join(' '));
check(roles === 'Mamãe Lia:pai Mamãe:mae' || roles === 'Mamãe:mae Mamãe Lia:pai', `quem gesta agora é a Bia (${roles})`);

// Barriga solidária: dois pais, data prevista em vez de DUM, sem registros de saúde do casal.
const davi = await signUp('Davi Reis');
await davi.getByRole('button', { name: 'Barriga solidária' }).click();
check((await davi.getByRole('group', { name: 'Quem está grávida' }).count()) === 0, 'na barriga solidária ninguém do casal está grávido');
await davi.getByRole('button', { name: 'Papai' }).click();
await davi.getByRole('button', { name: 'Criar o espaço da nossa gestação' }).click();
await davi.getByRole('heading', { name: 'Quando o bebê deve chegar?' }).waitFor();
await davi.getByLabel('Data prevista do parto').fill(iso(123));
await davi.getByRole('button', { name: 'Salvar data' }).click();
await home(davi);
const semana = await davi.getByRole('button', { name: /^A semana \d+: o bebê/ }).textContent();
console.log('semana na tela:', semana);
check(/A semana 22:/.test(semana), 'a data prevista vira a semana certa');
await davi.getByRole('button', { name: /^A semana \d+: o bebê e a gestação/ }).click();
check(await davi.getByRole('dialog').getByText('Quem carrega o bebê').isVisible(), 'o corpo é de quem carrega o bebê');
await davi.keyboard.press('Escape');
await davi.getByRole('navigation').getByRole('button', { name: /^Cuidar/ }).first().click();
await davi.getByRole('button', { name: /^Parto/ }).first().waitFor();
await wait(600);
check((await davi.getByRole('button', { name: 'Estou sentindo algo' }).count()) === 0, 'sem "estou sentindo algo" para o casal');
await davi.getByRole('button', { name: 'Registrar', exact: true }).click();
await wait(400);
check((await davi.getByRole('button', { name: /^(Sintoma|Peso e pressão):/ }).count()) === 0, 'o Registrar não oferece sintoma nem peso');

await b.close();
if (errs.length) console.log(errs);
finish();
