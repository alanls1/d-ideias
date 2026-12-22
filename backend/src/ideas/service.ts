import { Op, literal, type FindAttributeOptions, type Order, type WhereOptions } from 'sequelize';
import { AppError } from '../errors/AppError.js';
import { Comment, Idea } from '../models/index.js';
import { IDEA_STATUSES, type CommentInput, type IdeaInput, type IdeaStatus } from './types.js';

// O usuário escolhe uma chave desta lista, nunca o SQL da ordenação.
// Assim ninguém consegue injetar SQL pela ordenação.
const SORT_OPTIONS: Record<string, Order> = {
  newest: [['id', 'DESC']],
  oldest: [['id', 'ASC']],
  registered_desc: [['registeredOn', 'DESC'], ['id', 'DESC']],
  registered_asc: [['registeredOn', 'ASC'], ['id', 'ASC']],
  most_commented: [[literal('commentCount'), 'DESC'], ['id', 'DESC']],
};

const ARCHIVED_FILTERS: Record<string, WhereOptions<Idea> | null> = {
  false: { archived: false },
  true: { archived: true },
  all: null,
};

const MAX_TEXT_LENGTH = 2000;

// Quantidade de comentários calculada pelo banco, numa subconsulta.
// É um texto fixo (nada digitado pelo usuário entra aqui), então não há risco de SQL Injection.
const WITH_COMMENT_COUNT: FindAttributeOptions = {
  include: [[literal('(SELECT COUNT(*) FROM comments WHERE comments.idea_id = Idea.id)'), 'commentCount']],
};

const COMMENT_FIELDS = ['id', 'author', 'content', 'createdAt'];

// ---------- Helpers ----------

const cleanText = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

// Lê um filtro da URL, vazio ou repetido (array) vira undefined = "sem filtro"
const queryParam = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : undefined);

const isStatus = (value: unknown): value is IdeaStatus =>
  typeof value === 'string' && (IDEA_STATUSES as readonly string[]).includes(value);

// Data de hoje no fuso do servidor, no formato AAAA-MM-DD
const today = () => new Date().toLocaleDateString('sv-SE');

// Valida o formato e se a data existe (rejeita 2026-02-30, por exemplo)
function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function parseId(value: unknown) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'Número da ideia inválido');
  }

  return id;
}

type TextField = 'whatToImprove' | 'currentProcess' | 'howToImprove' | 'expectedBenefit';

const REQUIRED_TEXTS: Record<TextField, string> = {
  whatToImprove: 'o que pode ser melhorado',
  currentProcess: 'como é feito hoje',
  howToImprove: 'como pode ser melhorado',
  expectedBenefit: 'qual é o benefício',
};

// Valida todos os campos da ficha e devolve TODOS os erros de uma vez,
// para o formulário mostrar cada mensagem embaixo do campo certo.
function validateIdea(data: unknown): IdeaInput {
  const input = (data ?? {}) as Partial<Record<keyof IdeaInput, unknown>>;
  const idea: IdeaInput = {
    authorRegistration: cleanText(String(input.authorRegistration ?? '')), // aceita número ou texto
    whatToImprove: cleanText(input.whatToImprove),
    currentProcess: cleanText(input.currentProcess),
    howToImprove: cleanText(input.howToImprove),
    expectedBenefit: cleanText(input.expectedBenefit),
    registeredOn: cleanText(input.registeredOn),
  };

  const fields: Partial<Record<keyof IdeaInput, string>> = {};

  if (!idea.authorRegistration) {
    fields.authorRegistration = 'Informe o RE do autor';
  } else if (!/^\d{1,10}$/.test(idea.authorRegistration)) {
    fields.authorRegistration = 'O RE deve conter apenas números (até 10 dígitos)';
  }

  for (const [field, description] of Object.entries(REQUIRED_TEXTS) as [TextField, string][]) {
    if (!idea[field]) {
      fields[field] = `Informe ${description}`;
    } else if (idea[field].length > MAX_TEXT_LENGTH) {
      fields[field] = `Máximo de ${MAX_TEXT_LENGTH} caracteres`;
    }
  }

  if (!idea.registeredOn) {
    fields.registeredOn = 'Informe a data em que a ficha foi preenchida';
  } else if (!isValidDate(idea.registeredOn)) {
    fields.registeredOn = 'Data inválida';
  } else if (idea.registeredOn > today()) {
    fields.registeredOn = 'A data de registro não pode estar no futuro';
  }

  if (Object.keys(fields).length > 0) {
    throw new AppError(400, 'Verifique os campos destacados', fields);
  }

  return idea;
}

function validateComment(data: unknown): CommentInput {
  const input = (data ?? {}) as Partial<Record<keyof CommentInput, unknown>>;
  const author = cleanText(input.author);
  const content = cleanText(input.content);

  const fields: Partial<Record<keyof CommentInput, string>> = {};
  if (!author) fields.author = 'Informe quem está comentando';
  else if (author.length > 100) fields.author = 'Máximo de 100 caracteres';
  if (!content) fields.content = 'Escreva o comentário';
  else if (content.length > MAX_TEXT_LENGTH) fields.content = `Máximo de ${MAX_TEXT_LENGTH} caracteres`;

  if (Object.keys(fields).length > 0) {
    throw new AppError(400, 'Verifique os campos destacados', fields);
  }

  return { author, content };
}

// Busca só a ideia (sem comentários), para as operações de alteração
async function findIdeaOrFail(rawId: unknown) {
  const idea = await Idea.findByPk(parseId(rawId));
  if (!idea) throw new AppError(404, 'Ideia não encontrada');

  return idea;
}

// ---------- Operações ----------

async function list(query: Record<string, unknown> = {}) {
  const search = queryParam(query.search);
  const status = queryParam(query.status);
  const from = queryParam(query.from);
  const to = queryParam(query.to);
  const archived = queryParam(query.archived) ?? 'false';
  const sort = queryParam(query.sort) ?? 'newest';

  const conditions: WhereOptions<Idea>[] = [];

  if (search) {
    // Busca pelo número da ideia, pelo RE exato ou por trecho de qualquer texto.
    // O Sequelize escapa os valores (aspas e caracteres especiais), então o texto digitado nunca vira comando SQL.
    const partial = { [Op.like]: `%${search}%` };
    const alternatives: WhereOptions<Idea>[] = [
      { authorRegistration: search },
      { whatToImprove: partial },
      { currentProcess: partial },
      { howToImprove: partial },
      { expectedBenefit: partial },
    ];
    // Verifica se a busca tem apenas dígito para incluir a busca pelo número da ideia (id)
    if (/^\d+$/.test(search)) alternatives.push({ id: Number(search) });
    conditions.push({ [Op.or]: alternatives });
  }

  if (status) {
    if (!isStatus(status)) throw new AppError(400, 'Status inválido');
    conditions.push({ status });
  }

  if (from) {
    if (!isValidDate(from)) throw new AppError(400, 'Data inicial inválida');
    conditions.push({ registeredOn: { [Op.gte]: from } });
  }

  if (to) {
    if (!isValidDate(to)) throw new AppError(400, 'Data final inválida');
    conditions.push({ registeredOn: { [Op.lte]: to } });
  }

  if (!Object.hasOwn(ARCHIVED_FILTERS, archived)) {
    throw new AppError(400, "Filtro de arquivadas inválido. Use 'false', 'true' ou 'all'");
  }
  const archivedFilter = ARCHIVED_FILTERS[archived];
  if (archivedFilter) conditions.push(archivedFilter);

  if (!Object.hasOwn(SORT_OPTIONS, sort)) {
    throw new AppError(400, 'Ordenação inválida');
  }

  return Idea.findAll({
    attributes: WITH_COMMENT_COUNT,
    where: conditions.length ? { [Op.and]: conditions } : undefined,
    order: SORT_OPTIONS[sort],
  });
}

async function findById(rawId: unknown) {
  const idea = await Idea.findByPk(parseId(rawId), {
    attributes: WITH_COMMENT_COUNT,
    include: [{ model: Comment, as: 'comments', attributes: COMMENT_FIELDS }],
    order: [[{ model: Comment, as: 'comments' }, 'id', 'ASC']],
  });
  if (!idea) throw new AppError(404, 'Ideia não encontrada');

  return idea;
}

async function create(data: unknown) {
  const idea = await Idea.create(validateIdea(data));

  return findById(idea.id);
}

// Edição: serve para corrigir erros de digitação na transcrição da ficha
async function update(rawId: unknown, data: unknown) {
  const idea = await findIdeaOrFail(rawId); // 400 / 404 se for o caso
  await idea.update(validateIdea(data)); // o Sequelize atualiza o updatedAt sozinho

  return findById(idea.id);
}

async function updateStatus(rawId: unknown, data: unknown) {
  const idea = await findIdeaOrFail(rawId);
  const status = (data as { status?: unknown } | undefined)?.status;
  if (!isStatus(status)) {
    throw new AppError(400, `Status inválido. Use: ${IDEA_STATUSES.join(', ')}`);
  }
  await idea.update({ status });

  return findById(idea.id);
}

// Ideias não são excluídas: arquivar preserva a numeração sequencial e o histórico
async function setArchived(rawId: unknown, data: unknown) {
  const idea = await findIdeaOrFail(rawId);
  const archived = (data as { archived?: unknown } | undefined)?.archived;
  if (typeof archived !== 'boolean') {
    throw new AppError(400, "Informe 'archived' como true ou false");
  }
  await idea.update({ archived });

  return findById(idea.id);
}

async function addComment(rawId: unknown, data: unknown) {
  const idea = await findIdeaOrFail(rawId);
  const { author, content } = validateComment(data);
  const comment = await Comment.create({ ideaId: idea.id, author, content });
  
  return { id: comment.id, author: comment.author, content: comment.content, createdAt: comment.createdAt };
}

export default { list, findById, create, update, updateStatus, setArchived, addComment };
