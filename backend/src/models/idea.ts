import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type NonAttribute,
} from 'sequelize';
import { sequelize } from '../database/sequelize.js';
import { IDEA_STATUSES, type IdeaStatus } from '../ideas/types.js';
import type { Comment } from './comment.js';

// Uma ideia = uma ficha transcrita. O id é o número da ideia (Ideia 1, Ideia 2...).
export class Idea extends Model<InferAttributes<Idea>, InferCreationAttributes<Idea>> {
  declare id: CreationOptional<number>;
  declare authorRegistration: string;
  declare whatToImprove: string;
  declare currentProcess: string;
  declare howToImprove: string;
  declare expectedBenefit: string;
  declare registeredOn: string; 
  declare status: CreationOptional<IdeaStatus>;
  declare archived: CreationOptional<boolean>;
  declare createdAt: CreationOptional<Date>; 
  declare updatedAt: CreationOptional<Date>;

  // Preenchidos só em algumas consultas: não são colunas da tabela
  declare comments?: NonAttribute<Comment[]>;
  declare commentCount?: NonAttribute<number>;
}

Idea.init(
  {
    // autoIncrement no SQLite gera AUTOINCREMENT: um número nunca é reutilizado
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    // Texto, e não número: o RE é um identificador e pode ter zeros à esquerda
    authorRegistration: { type: DataTypes.STRING(10), allowNull: false },
    whatToImprove: { type: DataTypes.TEXT, allowNull: false },
    currentProcess: { type: DataTypes.TEXT, allowNull: false },
    howToImprove: { type: DataTypes.TEXT, allowNull: false },
    expectedBenefit: { type: DataTypes.TEXT, allowNull: false },
    registeredOn: { type: DataTypes.DATEONLY, allowNull: false },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'NEW',
      validate: { isIn: [[...IDEA_STATUSES]] },
    },

    archived: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    createdAt: { type: DataTypes.DATE, allowNull: false },
    updatedAt: { type: DataTypes.DATE, allowNull: false },
  },
  {
    sequelize,
    tableName: 'ideas',
    underscored: true, // camelCase no código, snake_case no banco (authorRegistration -> author_registration)
    indexes: [{ fields: ['author_registration'] }, { fields: ['registered_on'] }, { fields: ['status'] }],
  },
);
