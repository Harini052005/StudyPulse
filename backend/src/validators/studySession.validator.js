import Joi from 'joi';

export const createStudySessionSchema = Joi.object({
  subjectId: Joi.number().integer().positive().required().messages({
    'number.base': 'subjectId must be a valid integer',
    'any.required': 'subjectId is required'
  }),
  topicId: Joi.number().integer().positive().required().messages({
    'number.base': 'topicId must be a valid integer',
    'any.required': 'topicId is required'
  }),
  durationMinutes: Joi.number().integer().min(1).required().messages({
    'number.min': 'durationMinutes must be greater than 0',
    'any.required': 'durationMinutes is required'
  }),
  focusRating: Joi.number().integer().min(1).max(5).required().messages({
    'number.min': 'focusRating must be between 1 and 5',
    'number.max': 'focusRating must be between 1 and 5',
    'any.required': 'focusRating is required'
  }),
  notes: Joi.string().trim().optional().allow('', null),
  sessionDate: Joi.string().isoDate().required().messages({
    'string.isoDate': 'sessionDate must be a valid ISO date string (YYYY-MM-DD)',
    'any.required': 'sessionDate is required'
  })
});

export const updateStudySessionSchema = Joi.object({
  subjectId: Joi.number().integer().positive().optional(),
  topicId: Joi.number().integer().positive().optional(),
  durationMinutes: Joi.number().integer().min(1).optional().messages({
    'number.min': 'durationMinutes must be greater than 0'
  }),
  focusRating: Joi.number().integer().min(1).max(5).optional().messages({
    'number.min': 'focusRating must be between 1 and 5',
    'number.max': 'focusRating must be between 1 and 5'
  }),
  notes: Joi.string().trim().optional().allow('', null),
  sessionDate: Joi.string().isoDate().optional()
}).min(1).messages({
  'object.min': 'At least one field must be provided for update'
});

export const queryStudySessionsSchema = Joi.object({
  subjectId: Joi.number().integer().positive().optional(),
  topicId: Joi.number().integer().positive().optional(),
  startDate: Joi.string().isoDate().optional(),
  endDate: Joi.string().isoDate().optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10)
});
