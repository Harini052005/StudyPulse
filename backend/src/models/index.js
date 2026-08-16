import { sequelize } from '../config/db.js';
import { User } from './User.js';
import { Subject } from './Subject.js';
import { Topic } from './Topic.js';
import { StudySession } from './StudySession.js';
import { QuizResult } from './QuizResult.js';

// Setup Relationships
User.hasMany(Subject, { foreignKey: 'userId', as: 'subjects', onDelete: 'CASCADE' });
Subject.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Subject.hasMany(Topic, { foreignKey: 'subjectId', as: 'topics', onDelete: 'CASCADE' });
Topic.belongsTo(Subject, { foreignKey: 'subjectId', as: 'subject' });

User.hasMany(StudySession, { foreignKey: 'userId', as: 'studySessions', onDelete: 'CASCADE' });
StudySession.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Subject.hasMany(StudySession, { foreignKey: 'subjectId', as: 'studySessions', onDelete: 'CASCADE' });
StudySession.belongsTo(Subject, { foreignKey: 'subjectId', as: 'subject' });

Topic.hasMany(StudySession, { foreignKey: 'topicId', as: 'studySessions', onDelete: 'CASCADE' });
StudySession.belongsTo(Topic, { foreignKey: 'topicId', as: 'topic' });

User.hasMany(QuizResult, { foreignKey: 'userId', as: 'quizResults', onDelete: 'CASCADE' });
QuizResult.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Subject.hasMany(QuizResult, { foreignKey: 'subjectId', as: 'quizResults', onDelete: 'CASCADE' });
QuizResult.belongsTo(Subject, { foreignKey: 'subjectId', as: 'subject' });

Topic.hasMany(QuizResult, { foreignKey: 'topicId', as: 'quizResults', onDelete: 'CASCADE' });
QuizResult.belongsTo(Topic, { foreignKey: 'topicId', as: 'topic' });

export {
  sequelize,
  User,
  Subject,
  Topic,
  StudySession,
  QuizResult
};
