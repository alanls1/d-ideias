import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

// Banco em memória: os testes não mexem no banco de verdade.
// Precisa ser definido ANTES de importar o app (por isso o import dinâmico).
process.env.DB_PATH = ':memory:';
const { default: app } = await import('../src/app.js');
const { initDatabase, sequelize } = await import('../src/models/index.js');

let server: Server;
let baseUrl: string;

before(async () => {
  await initDatabase(); // cria as tabelas no banco em memória
  server = app.listen(0); // porta 0 = o sistema escolhe uma livre
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}/api/ideas`;
});

after(async () => {
  server.close();
  await sequelize.close();
});

interface ApiOptions {
  method?: string;
  body?: unknown;
}

// "any" aqui é proposital: o teste lê campos da resposta livremente
async function api(path = '', { method = 'GET', body }: ApiOptions = {}): Promise<{ status: number; data: any }> {
  const res = await fetch(baseUrl + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
}

const validIdea = (overrides: Record<string, unknown> = {}) => ({
  authorRegistration: '12345',
  whatToImprove: 'Organização do almoxarifado',
  currentProcess: 'Peças sem identificação',
  howToImprove: 'Etiquetar prateleiras',
  expectedBenefit: 'Menos tempo procurando peças',
  registeredOn: '2026-11-10',
  ...overrides,
});

const createIdea = (overrides?: Record<string, unknown>) => api('', { method: 'POST', body: validIdea(overrides) });

// ---------- Nova ideia ----------

test('cadastra uma ideia válida com status NEW e retorna 201', async () => {
  const { status, data } = await createIdea();
  assert.equal(status, 201);
  assert.equal(data.authorRegistration, '12345');
  assert.equal(data.status, 'NEW');
  assert.equal(data.archived, false);
  assert.deepEqual(data.comments, []);
});

test('os números das ideias são sequenciais', async () => {
  const first = await createIdea();
  const second = await createIdea();
  assert.equal(second.data.id, first.data.id + 1);
});

test('todos os campos da ficha são obrigatórios e os erros vêm por campo', async () => {
  const { status, data } = await api('', { method: 'POST', body: {} });
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(data.fields).sort(), [
    'authorRegistration', 'currentProcess', 'expectedBenefit', 'howToImprove', 'registeredOn', 'whatToImprove',
  ]);
});

test('o RE deve conter apenas números', async () => {
  const { status, data } = await createIdea({ authorRegistration: '12a45' });
  assert.equal(status, 400);
  assert.ok(data.fields.authorRegistration);
});

test('rejeita data de registro no futuro e data inexistente', async () => {
  const future = await createIdea({ registeredOn: '2999-01-01' });
  assert.equal(future.status, 400);
  assert.ok(future.data.fields.registeredOn);

  const nonexistent = await createIdea({ registeredOn: '2026-02-30' });
  assert.equal(nonexistent.status, 400);
});

// ---------- Detalhes ----------

test('retorna 404 para ideia inexistente e 400 para número inválido', async () => {
  assert.equal((await api('/999999')).status, 404);
  assert.equal((await api('/abc')).status, 400);
});

// ---------- Listagem ----------

test('busca por trecho de texto e por RE', async () => {
  await createIdea({ authorRegistration: '777', whatToImprove: 'Ventilação da pintura' });

  const byText = await api('?search=ventila');
  assert.ok(byText.data.some((idea: { id: number; whatToImprove: string; authorRegistration: string }) => idea.whatToImprove === 'Ventilação da pintura'));

  const byRegistration = await api('?search=777');
  assert.ok(byRegistration.data.every((idea: { id: number; whatToImprove: string; authorRegistration: string }) => idea.authorRegistration === '777' || String(idea.id) === '777'));
});

test('ordena pela data de registro da ficha', async () => {
  await createIdea({ registeredOn: '2020-01-01' });
  const { data } = await api('?sort=registered_asc');
  assert.equal(data[0].registeredOn, '2020-01-01');
});

test('rejeita ordenação e status inválidos com 400', async () => {
  assert.equal((await api('?sort=DROP TABLE ideas')).status, 400);
  assert.equal((await api('?sort=toString')).status, 400);
  assert.equal((await api('?status=ANYTHING')).status, 400);
});

// ---------- Gestão (avaliador) ----------

test('altera o status e filtra por status', async () => {
  const { data: idea } = await createIdea();
  const { status, data } = await api(`/${idea.id}/status`, { method: 'PATCH', body: { status: 'APPROVED' } });
  assert.equal(status, 200);
  assert.equal(data.status, 'APPROVED');

  const filtered = await api('?status=APPROVED');
  assert.ok(filtered.data.some((item: { id: number }) => item.id === idea.id));

  const invalid = await api(`/${idea.id}/status`, { method: 'PATCH', body: { status: 'X' } });
  assert.equal(invalid.status, 400);
});

test('ideia arquivada sai da listagem padrão, mas continua acessível', async () => {
  const { data: idea } = await createIdea();
  await api(`/${idea.id}/archive`, { method: 'PATCH', body: { archived: true } });

  const defaultList = await api('');
  assert.ok(!defaultList.data.some((item: { id: number }) => item.id === idea.id));

  const archivedList = await api('?archived=true');
  assert.ok(archivedList.data.some((item: { id: number }) => item.id === idea.id));

  assert.equal((await api(`/${idea.id}`)).status, 200);
});

test('edita uma ideia para corrigir a transcrição', async () => {
  const { data: idea } = await createIdea();
  const { status, data } = await api(`/${idea.id}`, {
    method: 'PUT',
    body: validIdea({ expectedBenefit: 'Benefício corrigido' }),
  });
  assert.equal(status, 200);
  assert.equal(data.expectedBenefit, 'Benefício corrigido');
  assert.ok(new Date(data.updatedAt) >= new Date(data.createdAt));
});

test('adiciona comentário e ele aparece nos detalhes e na contagem', async () => {
  const { data: idea } = await createIdea();
  const { status } = await api(`/${idea.id}/comments`, {
    method: 'POST',
    body: { author: 'Ana', content: 'Ideia viável' },
  });
  assert.equal(status, 201);

  const details = await api(`/${idea.id}`);
  assert.equal(details.data.comments.length, 1);
  assert.equal(details.data.commentCount, 1);

  const empty = await api(`/${idea.id}/comments`, { method: 'POST', body: { author: '', content: '' } });
  assert.equal(empty.status, 400);
});
