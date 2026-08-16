import { BadRequestError } from '../utils/errors.js';

/**
 * Middleware factory for validating incoming request payloads against a Joi schema
 * @param {import('joi').ObjectSchema} schema 
 * @param {'body'|'query'|'params'} source 
 */
export const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source] || {}, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errorMessage = error.details.map((detail) => detail.message).join(', ');
      return next(new BadRequestError(errorMessage));
    }

    if (source === 'query' || source === 'params') {
      if (req[source]) {
        Object.keys(req[source]).forEach((key) => delete req[source][key]);
        Object.assign(req[source], value);
      }
    } else {
      req[source] = value;
    }

    next();
  };
};
