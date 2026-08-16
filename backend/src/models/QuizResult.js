import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

export const QuizResult = sequelize.define('QuizResult', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  subjectId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'subjects',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  topicId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'topics',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  score: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 0
    }
  },
  totalMarks: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  },
  percentage: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    validate: {
      min: 0,
      max: 100
    }
  },
  quizDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  }
}, {
  tableName: 'quiz_results',
  timestamps: true,
  indexes: [
    {
      fields: ['userId', 'quizDate']
    },
    {
      fields: ['subjectId']
    },
    {
      fields: ['topicId']
    }
  ]
});
