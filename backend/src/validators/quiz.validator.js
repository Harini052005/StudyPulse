import Joi from 'joi';

export const createQuizSchema = Joi.object({
  subjectId: Joi.number().integer().positive().required().messages({
    'number.base': 'subjectId must be a valid integer',
    'any.required': 'subjectId is required'
  }),
  topicId: Joi.number().integer().positive().required().messages({
    'number.base': 'topicId must be a valid integer',
    'any.required': 'topicId is required'
  }),
  score: Joi.number().integer().min(0).required().messages({
    'number.min': 'score cannot be negative',
    'any.required': 'score is required'
  }),
  totalMarks: Joi.number().integer().min(1).required().messages({
    'number.min': 'totalMarks must be greater than 0',
    'any.required': 'totalMarks is required'
  }),
  quizDate: Joi.string().isoDate().required().messages({
    'string.isoDate': 'quizDate must be a valid ISO date string (YYYY-MM-DD)',
    'any.required': 'quizDate is required'
  })
}).custom((value, helpers) => {
  if (value.score > value.totalMarks) {
    return helpers.message('score cannot exceed totalMarks');
  }
  return value;
});

export const updateQuizSchema = Joi.object({
  subjectId: Joi.number().integer().positive().optional(),
  topicId: Joi.number().integer().positive().optional(),
  score: Joi.number().integer().min(0).optional(),
  totalMarks: Joi.number().integer().min(1).optional(),
  quizDate: Joi.string().isoDate().optional()
}).min(1).messages({
  'object.min': 'At least one field must be provided for update'
});

export const queryQuizSchema = Joi.object({
  subjectId: Joi.number().integer().positive().optional(),
  topicId: Joi.number().integer().positive().optional(),
  startDate: Joi.string().isoDate().optional(),
  endDate: Joi.string().isoDate().optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10)
});
