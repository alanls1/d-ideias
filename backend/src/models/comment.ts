import {
  DataTypes,
  Model,
  type CreationOptional,
  type ForeignKey,
  type InferAttributes,
  type InferCreationAttributes,
} from 'sequelize';
import { sequelize } from '../database/sequelize.js';
import type { Idea } from './idea.js';

// Comentário do avaliador sobre uma ideia
export class Comment extends Model<InferAttributes<Comment>, InferCreationAttributes<Comment>> {
  declare id: CreationOptional<number>;
  declare ideaId: ForeignKey<Idea['id']>;
  declare author: string;
  declare content: string;
  declare createdAt: CreationOptional<Date>;
}

Comment.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    author: { type: DataTypes.STRING(100), allowNull: false },
    content: { type: DataTypes.TEXT, allowNull: false },
    createdAt: { type: DataTypes.DATE, allowNull: false },
  },
  {
    sequelize,
    tableName: 'comments',
    underscored: true,
    updatedAt: false, // comentário não é editado
    indexes: [{ fields: ['idea_id'] }],
  },
);
