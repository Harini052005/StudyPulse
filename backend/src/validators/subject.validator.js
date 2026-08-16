import Joi from 'joi';

export const createSubjectSchema = Joi.object({
  name: Joi.string().trim().min(1).max(150).required().messages({
    'string.empty': 'Subject name is required',
    'any.required': 'Subject name is required'
  }),
  description: Joi.string().trim().optional().allow('', null)
});

export const updateSubjectSchema = Joi.object({
  name: Joi.string().trim().min(1).max(150).optional(),
  description: Joi.string().trim().optional().allow('', null)
}).min(1).messages({
  'object.min': 'At least one field (name or description) must be provided for update'
});
