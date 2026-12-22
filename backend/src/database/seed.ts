// Popula o banco com ideias de exemplo para demonstração.
// Uso: npm run seed  (só insere se o banco estiver vazio)
import { Comment, Idea, initDatabase, sequelize } from '../models/index.js';
import type { IdeaInput, IdeaStatus } from '../ideas/types.js';

interface SampleIdea extends IdeaInput {
  status: IdeaStatus;
  comments: [author: string, content: string][];
}

const sampleIdeas: SampleIdea[] = [
  {
    authorRegistration: '10234', registeredOn: '2026-11-03', status: 'APPROVED',
    whatToImprove: 'Tempo de troca de ferramentas na prensa 3',
    currentProcess: 'O operador busca as ferramentas no almoxarifado a cada troca de lote, o que leva cerca de 20 minutos.',
    howToImprove: 'Criar um carrinho de ferramentas fixo ao lado da prensa, organizado com etiquetas (5S).',
    expectedBenefit: 'Redução de aproximadamente 15 minutos por troca e menos máquina parada.',
    comments: [
      ['Ana (Qualidade)', 'Validado com o supervisor do turno. Custo baixo do carrinho.'],
      ['Ana (Qualidade)', 'Aprovada para implantação em dezembro.'],
    ],
  },
  {
    authorRegistration: '20871', registeredOn: '2026-11-07', status: 'UNDER_REVIEW',
    whatToImprove: 'Controle de EPIs entregues',
    currentProcess: 'A entrega de EPIs é anotada em um caderno, que às vezes se perde.',
    howToImprove: 'Registrar a entrega em uma planilha compartilhada ou no sistema de RH.',
    expectedBenefit: 'Rastreabilidade das entregas e facilidade em auditorias.',
    comments: [['Carlos (Qualidade)', 'Verificar com o RH se o sistema atual já tem esse módulo.']],
  },
  {
    authorRegistration: '10234', registeredOn: '2026-11-12', status: 'NEW',
    whatToImprove: 'Iluminação do corredor do estoque',
    currentProcess: 'Várias lâmpadas queimadas; a separação de peças é feita com lanterna à noite.',
    howToImprove: 'Substituir por luminárias LED com sensor de presença.',
    expectedBenefit: 'Mais segurança, menos erros de separação e economia de energia.',
    comments: [],
  },
  {
    authorRegistration: '33012', registeredOn: '2026-11-18', status: 'REJECTED',
    whatToImprove: 'Horário do café da manhã',
    currentProcess: 'O café é servido das 6h às 6h30.',
    howToImprove: 'Estender o horário até as 7h.',
    expectedBenefit: 'Atender o pessoal que chega no segundo ônibus.',
    comments: [['Ana (Qualidade)', 'Fora do escopo do programa: não é melhoria de processo produtivo. Encaminhado ao RH.']],
  },
  {
    authorRegistration: '45590', registeredOn: '2026-12-01', status: 'NEW',
    whatToImprove: 'Retrabalho por falta de padrão na montagem dos chicotes elétricos',
    currentProcess: 'Cada montador segue o próprio jeito; o retrabalho só é descoberto no teste final.',
    howToImprove: 'Criar uma instrução de trabalho com fotos em cada bancada e um checklist rápido.',
    expectedBenefit: 'Menos retrabalho e treinamento mais rápido de novos montadores.',
    comments: [],
  },
];

await initDatabase();

const total = await Idea.count();

if (total > 0) {
  console.log(`O banco já tem ${total} ideia(s). Nada foi inserido.`);
} else {
  // Transação: ou insere tudo, ou não insere nada
  await sequelize.transaction(async (transaction) => {
    for (const { comments, ...ideaData } of sampleIdeas) {
      const idea = await Idea.create(ideaData, { transaction });
      for (const [author, content] of comments) {
        await Comment.create({ ideaId: idea.id, author, content }, { transaction });
      }
    }
  });
  console.log(`${sampleIdeas.length} ideias de exemplo inseridas.`);
}

await sequelize.close();
