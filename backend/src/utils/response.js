/**
 * Send a standardized success response
 * @param {import('express').Response} res 
 * @param {any} data 
 * @param {string} [message] 
 * @param {number} [statusCode=200] 
 * @param {object} [meta] 
 */
export const sendSuccess = (res, data = null, message = null, statusCode = 200, meta = undefined) => {
  const response = {
    success: true,
    ...(message && { message }),
    ...(data !== null && { data }),
    ...(meta && { meta })
  };
  return res.status(statusCode).json(response);
};

/**
 * Send a standardized error response
 * @param {import('express').Response} res 
 * @param {string} message 
 * @param {number} [statusCode=500] 
 */
export const sendError = (res, message = 'Internal Server Error', statusCode = 500) => {
  return res.status(statusCode).json({
    success: false,
    message
  });
};
