# D+Ideias

MVP para sistematizar o controle das ideias do programa **D+Ideias**, que hoje é feito em planilha pelo setor de Gestão da Qualidade.

O colaborador continua preenchendo a ficha em papel e depositando na urna. O avaliador, em vez de digitar na planilha, cadastra a ficha no sistema, consulta as ideias e registra a avaliação de cada uma.

## Funcionalidades

**Solicitadas pelo stakeholder**

- **Listagem de ideias:** todas as ideias cadastradas, com número sequencial (Ideia 1, Ideia 2...), data da ficha, RE do autor, resumo e status.
- **Detalhes de uma ideia:** todas as informações da ficha.
- **Nova ideia:** cadastro de todos os campos da ficha, todos obrigatórios e validados.

**Extras para o trabalho do avaliador**

- Busca por número da ideia, RE do autor ou trecho de qualquer texto.
- Filtros por status e por período da data da ficha; ordenação por data de cadastro, data da ficha ou quantidade de comentários. Os filtros ficam na URL, então a consulta pode ser recarregada ou compartilhada.
- **Status da avaliação:** Nova → Em avaliação → Aprovada / Reprovada.
- **Comentários da avaliação:** anotações do avaliador em cada ideia.
- **Edição**, para corrigir erros de transcrição da ficha.
- **Arquivamento em vez de exclusão:** a numeração sequencial nunca tem buracos nem é reaproveitada, e o histórico é preservado.

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Frontend | React 19 + TypeScript, Vite, React Router |
| Backend | Node.js + Express 5 (API REST) + TypeScript |
| ORM | Sequelize 6 |
| Banco de dados | SQLite (relacional) |
| Testes | Test runner nativo do Node (`node --test`), com `tsx` para rodar TypeScript |

TypeScript no front e no back mantém a stack uniforme. O SQLite foi escolhido para que o projeto rode **sem instalar nenhum servidor de banco**. Como o acesso aos dados é feito pelo Sequelize, a troca por MariaDB/PostgreSQL é basicamente mudar o `dialect` da conexão em `backend/src/database/sequelize.ts`.

## Como executar

**Pré-requisito:** [Node.js](https://nodejs.org/) **22.13 ou superior**.

```bash
# 1. Instala as dependências da raiz, do backend e do frontend
npm install

# 2. (Opcional) Popula o banco com algumas ideias de exemplo
npm run seed

# 3. Sobe a API e o frontend juntos
npm run dev
```

Acesse **http://localhost:5173**.

- A API roda em `http://localhost:3000`, e o Vite repassa as chamadas `/api` para ela.
- O banco (`backend/dmais-ideias.db`) é criado automaticamente na primeira execução: o Sequelize cria as tabelas a partir dos models (`sequelize.sync()`).

**Testes**

```bash
npm test   # testes automatizados da API (usam um banco em memória)
```

## Banco de dados

![DER](database/der.svg)

- **DER:** [`database/der.svg`](database/der.svg)
- **SQL de criação:** [`database/schema.sql`](database/schema.sql), que é o SQL que o Sequelize gera a partir dos models, para criar o banco manualmente se necessário.
- **Models:** [`backend/src/models/`](backend/src/models/)

> Para ver no terminal o SQL que o Sequelize executa, rode o backend com `DB_LOG=true`.

| Tabela | Descrição |
|---|---|
| `ideas` | Uma linha por ficha. O `id` é o número da ideia. |
| `comments` | Comentários do avaliador. Uma ideia tem zero ou muitos comentários (1:N). |

Decisões de modelagem:

- **`id` com `AUTOINCREMENT`:** garante que o número de uma ideia nunca seja reutilizado, como na planilha.
- **`registered_on` × `created_at`:** a data de registro é a data em que a **ficha** foi preenchida (informada pelo avaliador). `created_at` é quando ela foi digitada no sistema (automática). Como as fichas são recolhidas mensalmente, essas datas podem ser bem diferentes.
- **`author_registration` como texto:** o RE é um identificador, não um valor para cálculos, e pode ter zeros à esquerda.
- **`underscored: true`:** os models usam camelCase no código (`authorRegistration`) e snake_case no banco (`author_registration`).
- **Status validado em duas camadas:** pelo service (mensagem amigável) e pelo model do Sequelize (`validate: { isIn }`).
- **`ON DELETE RESTRICT`** na chave estrangeira: o banco impede apagar uma ideia que tenha comentários.
- **Índices** nas colunas usadas em filtros e ordenação.

## API

Base: `/api/ideas`. Erros sempre retornam `{ "error": "mensagem", "fields": { "campo": "mensagem" } }`.

| Método | Rota | Descrição | Respostas |
|---|---|---|---|
| GET | `/api/ideas` | Lista as ideias | 200, 400 |
| GET | `/api/ideas/:id` | Detalhes da ideia, com comentários | 200, 400, 404 |
| POST | `/api/ideas` | Cadastra uma ideia | 201, 400 |
| PUT | `/api/ideas/:id` | Corrige os dados da ficha | 200, 400, 404 |
| PATCH | `/api/ideas/:id/status` | Altera o status | 200, 400, 404 |
| PATCH | `/api/ideas/:id/archive` | Arquiva / desarquiva | 200, 400, 404 |
| POST | `/api/ideas/:id/comments` | Adiciona um comentário | 201, 400, 404 |

Parâmetros da listagem (todos opcionais):

| Parâmetro | Valores |
|---|---|
| `search` | número da ideia, RE exato ou trecho de texto |
| `status` | `NEW`, `UNDER_REVIEW`, `APPROVED`, `REJECTED` |
| `from`, `to` | período da data da ficha (`AAAA-MM-DD`) |
| `archived` | `false` (padrão), `true`, `all` |
| `sort` | `newest` (padrão), `oldest`, `registered_desc`, `registered_asc`, `most_commented` |

Exemplo de cadastro:

```bash
curl -X POST http://localhost:3000/api/ideas \
  -H "Content-Type: application/json" \
  -d '{
    "authorRegistration": "10234",
    "whatToImprove": "Tempo de troca de ferramentas na prensa 3",
    "currentProcess": "O operador busca as ferramentas no almoxarifado a cada troca",
    "howToImprove": "Carrinho de ferramentas fixo ao lado da prensa",
    "expectedBenefit": "Menos tempo de máquina parada",
    "registeredOn": "2026-11-03"
  }'
```

## Estrutura do projeto

```
├── database/
│   ├── schema.sql            SQL de criação do banco
│   └── der.svg               Diagrama entidade-relacionamento
├── backend/
│   ├── src/
│   │   ├── app.ts            Configuração do Express (rotas e middlewares)
│   │   ├── server.ts         Cria as tabelas e sobe o servidor
│   │   ├── database/         Conexão do Sequelize e dados de exemplo
│   │   ├── models/           Models Idea e Comment + relacionamento
│   │   ├── ideas/            routes → controller → service + tipos
│   │   ├── middlewares/      Tratamento centralizado de erros
│   │   └── errors/           AppError (erro com status HTTP)
│   ├── test/                 Testes de integração da API
│   ├── tsconfig.json         Checagem de tipos (src + test)
│   └── tsconfig.build.json   Build de produção (src → dist)
└── frontend/
    └── src/
        ├── api/              Única camada que chama a API (fetch)
        ├── components/       Layout, formulário, comentários, badge de status
        ├── pages/            Listagem, detalhes, nova ideia, edição
        ├── types/            Tipos TypeScript dos dados da API
        └── utils/            Formatação de datas e textos da interface
```

## Decisões técnicas

- **Camadas no backend (routes → controller → service):** a rota só mapeia a URL; o controller traduz HTTP; o service concentra as regras de negócio e usa os models do Sequelize.
- **Validação no servidor**, que é a fonte da verdade, com os erros devolvidos **por campo**, para o formulário mostrar cada mensagem no lugar certo.
- **Tratamento de erros centralizado:** o service lança `AppError(status, mensagem)` e um único middleware monta a resposta (400, 404, 500).
- **ORM (Sequelize):** models tipados com `InferAttributes`, relacionamento `hasMany` / `belongsTo`, transação no script de dados de exemplo. A contagem de comentários é uma subconsulta calculada pelo próprio banco.
- **Segurança:** o Sequelize escapa todos os valores das consultas, o que protege contra SQL Injection; a ordenação usa uma lista fechada de opções. O React escapa o conteúdo exibido, o que protege contra XSS.
- **TypeScript nas duas pontas:** no back, os models e os tipos de entrada; no front, os tipos em `types/idea.ts` espelham a API. O compilador aponta qualquer uso incorreto.

## Próximos passos (fora do escopo deste MVP)

- **Portal do colaborador:** o próprio colaborador cadastra a ideia, acompanha o status e pode apoiar ("curtir") e comentar ideias de colegas. O modelo atual já comporta essa evolução: bastaria uma tabela de votos e a identificação do usuário.
- Autenticação e perfis de acesso (colaborador × avaliador).
- Paginação da listagem e painel com indicadores (ideias por status e por mês).
- Exportação para planilha, para facilitar a transição.
- Banco MariaDB/PostgreSQL com Docker para o ambiente de produção.
- Migrations do Sequelize (`sequelize-cli`) no lugar do `sync()`, para versionar as mudanças no banco.
