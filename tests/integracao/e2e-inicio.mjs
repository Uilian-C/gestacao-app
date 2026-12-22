// Início em 4 áreas: como está o bebê (o coração continua batendo), "Para hoje"
// (no máximo 3 linhas, na ordem do que importa), "Vocês dois" (check-in com
// confirmação e abraço, sem os posts do Mural) e o carrossel "Nesta semana".
import { BASE, check, finish, launch, OUT, phone, quickAccount, openAgenda } from './lib.mjs';

const b = await launch();
const mae = await phone(b);
await quickAccount(mae, { name: 'Ana' });
const post = (p, path, body) => p.evaluate(async ([path, body]) => (await (await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).json()), [path, body]);

// ---- Sozinha, sem nada marcado ----
const hoje = mae.locator('section[aria-labelledby="hoje-titulo"]');
await hoje.waitFor({ timeout: 10000 });
const eco = mae.locator('.tt-bebe-eco').first();
check((await eco.count()) === 1 && (await eco.evaluate(el => getComputedStyle(el).animationName)) !== 'none', 'o coração do bebê continua pulsando (eco animado)');
check(await mae.getByRole('button', { name: /Semana 22 de 40/ }).isVisible(), 'o bebê da semana no topo do Início');
check(await mae.getByText(/Faltam \d+ dias · dia \d+ de 280/).isVisible(), 'quanto falta e o dia da gestação');
check(await mae.getByRole('progressbar', { name: 'Quanto da gestação já passou' }).isVisible(), 'barra da gestação com os trimestres');
check((await mae.getByRole('button', { name: /Dados( da gestação)?$/ }).count()) === 0, 'os dados da gestação não se repetem no Início (vivem em Cuidados)');
check((await hoje.getByRole('listitem').count()) <= 3, '"Para hoje" mostra no máximo 3 linhas');
check(await hoje.getByText(/^Primeiros 7 dias · \d de 7$/).isVisible(), 'conta nova: a missão dos primeiros dias entra no "Para hoje"');
const semanaCards = mae.locator('section[aria-labelledby="nesta-semana"]');
check((await semanaCards.getByRole('button', { name: /^Próximo marco em [56] semanas.*: Começa o 3º trimestre/ }).count()) === 1, '"O que vem aí": um cartão só, o próximo marco (o 3º trimestre, daqui a umas 6 semanas)');
check((await mae.getByRole('list').filter({ has: mae.getByText('Seu corpo') }).count()) === 0, 'sem carrossel: a semana cabe numa folha');
await semanaCards.getByRole('button', { name: /^A semana \d+: o bebê, seu corpo e o pai/ }).click();
const folha = mae.getByRole('dialog');
await folha.waitFor();
check((await folha.getByText('Seu corpo', { exact: true }).isVisible()) && (await folha.getByText('Para o pai', { exact: true }).isVisible()) && ((await folha.textContent()) ?? '').length > 120, 'a folha da semana traz o bebê, o corpo e a dica para o pai, por inteiro');
await mae.keyboard.press('Escape');
check((await mae.getByText('Quando procurar a maternidade').count()) === 0, 'sem alerta, os sinais de alerta não ocupam o Início');
check((await mae.getByText('Saúde rápida').count()) === 0, 'a saúde rápida saiu do Início (o botão Registrar cobre)');
check(await mae.getByRole('heading', { name: 'Como você está hoje?' }).isVisible(), 'sem parceiro, o check-in pergunta só por ela');
const ordem = await mae.evaluate(() => ['[aria-label="Semana da gestação"]', '[aria-labelledby="semana-titulo"]', '[aria-labelledby="hoje-titulo"]', '[aria-labelledby="checkin-titulo"]', '[aria-label="Atalhos"]', '#nesta-semana', '#voces-titulo'].map(s => document.querySelector(s).getBoundingClientRect().top));
check(ordem.every((y, i) => i === 0 || y > ordem[i - 1]), 'o bebê, a agenda (a semana e para hoje), como você está, os atalhos, o que vem aí e vocês');
const proximos = mae.getByRole('region', { name: 'Próximos dias' });
check((await proximos.getByRole('button', { name: /feira|sábado|domingo/ }).count()) >= 7, 'a primeira tela mostra os próximos sete dias');
const barra = mae.getByRole('navigation', { name: 'Seções' }).filter({ visible: true });
check((await barra.getByRole('button').allTextContents()).join(' ').includes('Registrar') && (await barra.boundingBox()).height <= 76, 'uma barra só, baixa, com o Registrar nomeado no meio');
await mae.screenshot({ path: `${OUT}inicio-novo.png`, fullPage: true });

// ---- Parceiro, agenda, tarefas e diário ----
const code = (await post(mae, '/api/family', { op: 'invite' })).code;
const pai = await phone(b);
await pai.goto(BASE);
await post(pai, '/api/auth/sign-up/email', { name: 'Caio Souza', email: `caio${Date.now()}@ex.com`, password: 'senha-forte-1' });
await post(pai, '/api/family', { op: 'consent', version: '2026-10-16' });
await post(pai, '/api/family', { op: 'join', code, role: 'pai' });
const iso = n => mae.evaluate(n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); }, n);
const at = async (n, t) => mae.evaluate(([d, t]) => new Date(`${d}T${t}:00`).toISOString(), [await iso(n), t]);
// O ultrassom é daqui a pouco (ainda hoje): é o próximo compromisso.
const soon = await mae.evaluate(() => {
  const end = new Date();
  end.setHours(23, 59, 0, 0);
  return new Date(Math.min(Date.now() + 30 * 60000, end.getTime())).toISOString();
});
await post(mae, '/api/data', { op: 'createConsultation', scheduledAt: soon, specialty: 'ultrassom', professional: 'Clínica Imagem', location: 'Av. Paulista, 1000, São Paulo', kind: 'ultrassom', title: 'Ultrassom morfológico', planItem: 'morfo-2', attendees: 'casal' });
await post(mae, '/api/data', { op: 'createConsultation', scheduledAt: await at(3, '09:00'), specialty: 'outra', professional: null, location: null, kind: 'vacina', title: 'Vacina dTpa' });
await post(mae, '/api/data', { op: 'createConsultation', scheduledAt: await at(20, '09:00'), specialty: 'obstetra', professional: null, location: null });
const task = (title, assignee, dueDate = null) => post(mae, '/api/data', { op: 'createTask', week: 22, title, assignee, priority: 'Média', dueDate, notes: null });
await task('Montar o berço', 'pai');
await task('Lista do enxoval', 'casal', await iso(5));
await task('Marcar a fisioterapia', 'mae', await iso(-2));
await post(pai, '/api/data', { op: 'createEntry', date: await iso(-1), body: 'Senti você mexer pela primeira vez, @Ana!', visibility: 'shared', remindOn: null, folder: 'momento' });
await mae.reload();

await hoje.waitFor();
const ultra = hoje.getByRole('button', { name: /Ultrassom morfológico/ });
check(await ultra.getByText(/^Hoje · \d\d:\d\d · Ultrassom$/).isVisible(), '"Para hoje": o ultrassom de daqui a pouco, com a hora');
check(await hoje.getByRole('button', { name: /Marcar a fisioterapia/ }).getByText('Tarefa atrasada').isVisible(), 'e a tarefa atrasada');
const amanha = await mae.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(10, 0, 0, 0); return d.toISOString(); });
await post(mae, '/api/data', { op: 'createConsultation', scheduledAt: amanha, specialty: 'obstetra', professional: 'Dra. Amanhã', location: null });
await mae.reload();
await hoje.waitFor();
check((await hoje.getByText(/Dra\. Amanhã|Amanhã ·/).count()) === 0, 'a consulta de amanhã não entra no "Para hoje"');
check((await hoje.getByText('Vacina dTpa').count()) === 0 && (await hoje.getByText('Montar o berço').count()) === 0, 'o que é de outro dia fica na Agenda');
check((await hoje.getByRole('listitem').count()) <= 3 && (await hoje.getByText(/jornada para conferir|Qual vai ser o nome/).count()) === 0, 'no máximo três linhas, só do que é de hoje (jornada e nome têm o lugar deles)');
check((await hoje.getByRole('listitem').nth(0).textContent()).includes('Ultrassom'), 'o compromisso vem antes da tarefa atrasada');
await hoje.getByRole('button', { name: /Marcar a fisioterapia/ }).click();
check(await mae.getByRole('dialog').getByText('Marcar a fisioterapia').first().isVisible(), 'tocar na linha abre os detalhes');
await mae.keyboard.press('Escape');

const juntos = mae.locator('section[aria-labelledby="checkin-titulo"]');
check((await juntos.getByText(/Senti você mexer/).count()) === 0 && (await juntos.getByRole('button', { name: 'Ver o mural' }).count()) === 0, '"Vocês dois" fica só com o check-in e o abraço (os posts vivem no Diário)');
check((await mae.locator('section[aria-labelledby="voces-titulo"]').getByRole('button', { name: /^A última lembrança: Senti você mexer/ }).count()) === 1, '"Vocês" traz a última lembrança do Mural');

// ---- Vocês dois hoje ----
const card = mae.locator('section[aria-labelledby="checkin-titulo"]');
check(await card.getByRole('heading', { name: 'Como vocês estão hoje?' }).isVisible() && (await card.getByText('Ainda não contou').isVisible()), 'com o parceiro: os dois lado a lado (Caio ainda não respondeu)');
await card.getByRole('button', { name: 'Cansada' }).click();
await card.getByRole('status').getByText('Registrado. Caio vai ver.').waitFor({ timeout: 10000 });
check((await card.getByRole('button', { name: 'Cansada' }).count()) === 0, 'depois do toque: "Registrado. Caio vai ver." e as opções fecham');
check(await card.getByText('Cansada', { exact: true }).isVisible(), 'o humor dela aparece no lado dela');
const share = card.getByRole('form', { name: 'Guardar na história' });
check(await share.getByText('Quer guardar na história e contar para Caio?').isVisible(), 'depois do humor: pergunta se quer contar no Mural');
await share.getByLabel('Quer dizer mais alguma coisa?').fill('Dormi pouco essa noite.');
await share.getByRole('button', { name: 'Guardar' }).click();
await card.getByText('Guardado na história.').waitFor({ timeout: 10000 });
check(true, 'posta no Mural com um toque');
await card.getByRole('button', { name: 'Trocar' }).click();
check((await card.getByRole('button', { name: 'Cansada' }).getAttribute('aria-pressed')) === 'true', '"Trocar" reabre as opções com a resposta marcada');
await card.getByRole('button', { name: 'Cansada' }).click();
await mae.screenshot({ path: `${OUT}inicio-mae.png`, fullPage: true });

await pai.reload();
await pai.getByRole('button', { name: /^História/ }).first().click();
check(await pai.getByRole('article', { name: /^Dia a dia de Ana/ }).getByText('Hoje estou cansada. Dormi pouco essa noite.').isVisible(), 'o humor chega no Mural do pai, como dia a dia');
await pai.getByRole('button', { name: /^Hoje/ }).first().click();
const cardPai = pai.locator('section[aria-labelledby="checkin-titulo"]');
await cardPai.getByText('Cansada', { exact: true }).waitFor({ timeout: 10000 });
check(await cardPai.getByText(/Assuma uma tarefa da casa/).isVisible(), 'pai vê que a Ana está cansada e uma ideia de cuidado');
check(await cardPai.getByRole('button', { name: 'Cansado' }).isVisible(), 'para o pai, as opções ficam no masculino');
await cardPai.getByRole('button', { name: 'Mandar um abraço' }).click();
await cardPai.getByText('Abraço enviado para Ana').waitFor({ timeout: 10000 });
check(true, 'pai manda um abraço');
await cardPai.getByRole('button', { name: 'Ótimo' }).click();
await cardPai.getByText('Ana vai ver.').waitFor({ timeout: 10000 });
check(true, 'pai responde e vê "Ana vai ver."');
await pai.screenshot({ path: `${OUT}inicio-pai.png`, fullPage: true });

await mae.reload();
await card.getByText('Caio mandou um abraço para você hoje.').waitFor({ timeout: 10000 });
check(await card.getByText('Ótimo', { exact: true }).isVisible(), 'mãe recebe o abraço e vê "Caio: Ótimo"');

// ---- Diário → Humor: a linha do humor, semana a semana (não é calendário) ----
await card.getByText('Registrado. Caio vai ver.').waitFor({ state: 'hidden', timeout: 10000 });
check(true, 'a confirmação some sozinha (não fica parada no cartão)');
await card.getByRole('button', { name: /ver o histórico/ }).click();
const linha = mae.getByRole('region', { name: 'Linha do humor' });
await linha.waitFor({ timeout: 10000 });
const semana = linha.getByRole('button', { name: /^Semana \d+ \(esta semana\)/ });
check((await semana.getAttribute('aria-expanded')) === 'true', '"Ver o histórico" abre o Diário → Humor, com esta semana aberta');
const dias = linha.getByRole('list', { name: 'Dias da semana' });
check(await dias.getByText('Ana: Cansada').isVisible() && (await dias.getByText('Caio: Ótimo').isVisible()), 'o dia de hoje mostra como cada um estava');
check(await dias.getByText('“Dormi pouco essa noite.”').isVisible(), 'e o recado que veio com o humor');
check((await dias.getByText(/Senti você mexer/).count()) === 0, 'outros posts do diário não entram no Humor');
const resumo = mae.getByRole('region', { name: 'Resumo das últimas 4 semanas' });
check(await resumo.getByText('Cansada: 1').isVisible() && (await resumo.getByText('Ótimo: 1').isVisible()), 'resumo das últimas 4 semanas por pessoa');
check((await mae.getByRole('grid').count()) === 0, 'o Diário não tem calendário (o calendário é o da Agenda)');
await mae.screenshot({ path: `${OUT}humor.png`, fullPage: true });

// ---- Agenda → Calendário: o humor aparece no dia, discreto ----
await openAgenda(mae);
await mae.getByRole('button', { name: 'Calendário' }).click();
const hojeCal = await mae.evaluate(() => new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }));
const celula = mae.getByRole('gridcell', { name: new RegExp(`^${hojeCal}.*humor: Ana cansada, Caio ótimo`) });
await celula.waitFor({ timeout: 10000 });
check(true, 'o calendário da Agenda mostra o humor dos dois no dia');
await celula.click();
check(await mae.getByLabel('Humor do dia').getByText(/Ana, cansada/).isVisible(), 'e o detalhe do dia diz como vocês estavam');
await mae.screenshot({ path: `${OUT}agenda-humor.png`, fullPage: true });
await mae.keyboard.press('Escape');

// Os posts não voltam para o Início: ficam no Mural.
await mae.getByRole('button', { name: /^Hoje/ }).first().click();
check((await juntos.getByRole('button', { name: /^Dia a dia de Ana: abrir/ }).count()) === 0, 'o post do humor fica no Mural, não no Início');
await b.close();
finish();
