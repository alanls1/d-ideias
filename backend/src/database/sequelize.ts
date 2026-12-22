import { Sequelize } from 'sequelize';
import { fileURLToPath } from 'node:url';

// DB_PATH permite trocar o arquivo do banco (nos testes usamos ':memory:')
const storage = process.env.DB_PATH ?? fileURLToPath(new URL('../../dmais-ideias.db', import.meta.url));

export const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage,
  // DB_LOG=true mostra no terminal o SQL que o Sequelize gera
  logging: process.env.DB_LOG === 'true' ? console.log : false,
});
