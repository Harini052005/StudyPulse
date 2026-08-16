import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

export const StudySession = sequelize.define('StudySession', {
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
  durationMinutes: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  },
  focusRating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    }
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  sessionDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  }
}, {
  tableName: 'study_sessions',
  timestamps: true,
  indexes: [
    {
      fields: ['userId', 'sessionDate']
    },
    {
      fields: ['subjectId']
    },
    {
      fields: ['topicId']
    }
  ]
});
