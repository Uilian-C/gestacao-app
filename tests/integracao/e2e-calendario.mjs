// O calendário fluido: o mês rolando, a folha do dia e os filtros.
import { check, finish, launch, OUT, phone, quickAccount, openAgenda } from './lib.mjs';

const b = await launch();
const p = await phone(b);
const day = n => {
  const d = new Date(Date.now() + n * 86_400_000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
await quickAccount(p, { name: 'Ana', dum: day(-24 * 7 - 1) });
const post = body => p.evaluate(async body => (await fetch('/api/data', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).status, body);
await post({ op: 'createConsultation', scheduledAt: `${day(2)}T13:30:00Z`, specialty: 'obstetra', professional: 'Dra. Marina', location: null });
await post({ op: 'createTask', week: 24, title: 'Montar o berço', assignee: 'pai', priority: 'Média', dueDate: day(2), notes: null });
await post({ op: 'createEntry', date: day(0), body: 'Sentimos o bebê mexer', visibility: 'shared', remindOn: null });
await post({ op: 'createSymptom', week: 24, date: day(0), name: 'Azia', intensity: 2, category: 'Digestivo', notes: null, timeOfDay: 'noite' });
await post({ op: 'checkin', day: day(0), mood: 'otima' });
await p.reload();

// ---- O calendário mora na Agenda (o Início não repete a semana em bolinhas) ----
check((await p.getByRole('region', { name: 'Esta semana no calendário' }).count()) === 0, 'o Início não tem mais a faixa da semana');
const label2 = await p.evaluate(n => { const d = new Date(Date.now() + n * 86_400_000); return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }); }, 2);
await openAgenda(p);
await p.getByRole('button', { name: /^Calendário/ }).first().click();
await p.getByRole('group', { name: 'Filtrar o calendário' }).waitFor();
check((await p.getByRole('dialog').count()) === 0, 'Agenda → Calendário abre o calendário, sem abrir um dia');
await p.screenshot({ path: `${OUT}calendario-inicio.png` });
check(await p.getByRole('button', { name: /^Próximos/ }).isVisible(), 'as abas da Agenda continuam à vista');
check((await p.getByRole('button', { name: /^(Semana|Ano)$/ }).count()) === 0, 'o calendário é só o mês, sem trocar de visão');
// O menu Agenda volta para "Próximos".
await p.getByRole('button', { name: /^Hoje/ }).first().click();
await openAgenda(p);
check((await p.getByRole('button', { name: /^Próximos/ }).getAttribute('aria-pressed')) === 'true' || (await p.getByRole('button', { name: /^Próximos/ }).getAttribute('aria-selected')) === 'true' || (await p.getByRole('group', { name: 'Filtrar o calendário' }).count()) === 0, 'o menu Agenda abre em Próximos');
// Tocar num dia do calendário abre a folha daquele dia.
await p.getByRole('button', { name: /^Calendário/ }).first().click();
await p.getByRole('gridcell', { name: new RegExp(`^${label2},`) }).click();
const folha = p.getByRole('dialog');
await folha.waitFor();
check(await folha.getByRole('region', { name: 'A gestação neste dia' }).isVisible(), 'a folha do dia mostra como estava a gestação');
check(await folha.getByText(/dias para o nascimento/).isVisible(), 'e quantos dias faltam para o nascimento');
check(await folha.getByRole('button', { name: /Obstetra/ }).isVisible() && (await folha.getByText('Montar o berço').isVisible()), 'com a consulta e a tarefa do dia');
await p.screenshot({ path: `${OUT}calendario-folha.png` });
await folha.getByRole('button', { name: 'Fechar' }).click();
await folha.waitFor({ state: 'detached' });

// ---- Mês: rolando, já no mês de hoje, com a faixa da gestação ----
const hojeLabel = await p.evaluate(() => new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }));
const hoje = p.getByRole('gridcell', { name: new RegExp(`^${hojeLabel}, hoje, 24 semanas e 1 dia`) });
await hoje.waitFor();
const box = await hoje.boundingBox();
check(box && box.y > 0 && box.y < 844, `o Mês abre no mês de hoje, já à vista (${Math.round(box?.y ?? -1)})`);
check(await hoje.getAttribute('aria-label').then(l => /humor: Ana ótima/.test(l) && /registro de saúde/.test(l)), 'o dia de hoje traz o humor e a saúde');
const meses = await p.getByRole('grid').count();
check(meses >= 10, `o Mês mostra a gestação inteira, mês a mês (${meses} meses)`);
check(await p.getByRole('gridcell', { name: /data provável do parto/ }).count() === 1, 'a data provável do parto tem o seu coração');
await p.screenshot({ path: `${OUT}calendario-mes.png` });

// Os meses rolam dentro do próprio espaço: a página não se move e as abas ficam.
await p.getByLabel('Meses da gestação').hover();
await p.mouse.wheel(0, 1800);
await p.waitForTimeout(400);
check(await p.getByRole('group', { name: 'Filtrar o calendário' }).isVisible() && (await p.getByRole('button', { name: /^Próximos/ }).isVisible()), 'ao rolar os meses, a barra e as abas da Agenda continuam à vista');
check((await p.evaluate(() => window.scrollY)) < 5, 'e a página não se move');
await p.screenshot({ path: `${OUT}calendario-mes-rolando.png` });

// ---- Filtros: um de cada vez ----
await p.getByRole('main').getByRole('button', { name: 'Hoje', exact: true }).click();
await p.waitForTimeout(500);
await p.getByRole('group', { name: 'Filtrar o calendário' }).getByRole('button', { name: 'Consultas e exames' }).click();
check(!/eventos?/.test((await hoje.getAttribute('aria-label')) ?? '') && !/humor/.test((await hoje.getAttribute('aria-label')) ?? ''), 'no filtro de consultas, o momento e o humor de hoje saem de cena');
await p.screenshot({ path: `${OUT}calendario-filtro.png` });
await p.getByRole('group', { name: 'Filtrar o calendário' }).getByRole('button', { name: 'Tudo' }).click();

// ---- Modo escuro ----
const escuro = await phone(b, { colorScheme: 'dark' });
await escuro.context().addCookies(await p.context().cookies());
await escuro.goto(p.url());
await openAgenda(escuro);
await escuro.getByRole('button', { name: 'Calendário', exact: true }).click();
await escuro.getByRole('gridcell', { name: new RegExp(`^${hojeLabel}, hoje`) }).waitFor();
await escuro.waitForTimeout(400);
await escuro.screenshot({ path: `${OUT}calendario-mes-escuro.png` });
// ---- Celular pequeno (360px): nada passa da largura ----
await p.setViewportSize({ width: 360, height: 740 });
await p.waitForTimeout(400);
const [sw, cw] = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
check(sw <= cw, `360px: nada passa da largura (${sw} ≤ ${cw})`);
await p.screenshot({ path: `${OUT}calendario-360.png` });

await b.close();
finish();
