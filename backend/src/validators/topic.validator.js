import Joi from 'joi';

export const createTopicSchema = Joi.object({
  subjectId: Joi.number().integer().positive().required().messages({
    'number.base': 'subjectId must be a valid integer',
    'any.required': 'subjectId is required'
  }),
  name: Joi.string().trim().min(1).max(150).required().messages({
    'string.empty': 'Topic name is required',
    'any.required': 'Topic name is required'
  }),
  description: Joi.string().trim().optional().allow('', null)
});

export const updateTopicSchema = Joi.object({
  name: Joi.string().trim().min(1).max(150).optional(),
  description: Joi.string().trim().optional().allow('', null)
}).min(1).messages({
  'object.min': 'At least one field (name or description) must be provided for update'
});

export const getTopicsQuerySchema = Joi.object({
  subjectId: Joi.number().integer().positive().optional()
});
