import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Generate JWT token for a given user payload
 * @param {object} payload - e.g. { id: user.id, email: user.email }
 * @returns {string} Signed JWT token
 */
export const generateToken = (payload) => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN
  });
};

/**
 * Verify and decode JWT token
 * @param {string} token 
 * @returns {object} Decoded payload
 */
export const verifyToken = (token) => {
  return jwt.verify(token, env.JWT_SECRET);
};
