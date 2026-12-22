import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ValidationError } from 'sequelize';
import { AppError } from '../errors/AppError.js';

// Rotas da API que não existem
export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
};

// Ponto único de tratamento de erros: services e controllers só lançam o erro,
// e aqui decidimos o status HTTP e o formato da resposta.
// (O Express 5 encaminha para cá inclusive erros de funções async.)
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: err.message, fields: err.fields });
    return;
  }

  // Segunda camada de proteção: validações declaradas nos models do Sequelize
  if (err instanceof ValidationError) {
    const fields = Object.fromEntries(err.errors.map((item) => [item.path, item.message]));
    res.status(400).json({ error: 'Verifique os campos destacados', fields });
    return;
  }

  if (err.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'JSON inválido no corpo da requisição' });
    return;
  }

  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor' });
};
