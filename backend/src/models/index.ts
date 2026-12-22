import { sequelize } from '../database/sequelize.js';
import { Comment } from './comment.js';
import { Idea } from './idea.js';

// Relacionamento 1:N: uma ideia tem zero ou muitos comentários.
// Cria a coluna comments.idea_id (FK -> ideas.id).
Idea.hasMany(Comment, { as: 'comments', foreignKey: { name: 'ideaId', allowNull: false }, onDelete: 'RESTRICT' });
Comment.belongsTo(Idea, { as: 'idea', foreignKey: { name: 'ideaId', allowNull: false } });

// Cria as tabelas que ainda não existem, a partir dos models
export async function initDatabase() {
  await sequelize.sync();
}

export { sequelize, Idea, Comment };
