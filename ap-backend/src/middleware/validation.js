import { badRequest } from '../utils/errors.js';

// Validates and replaces req[source] with the sanitized value (unknown keys are dropped).
export const validate =
  (schema, source = 'body') =>
  (req, res, next) => {
    let input = req[source] ?? {};
    if (source === 'query') {
      // Browsers and axios send cleared filters as empty strings: treat them as "not provided"
      input = Object.fromEntries(Object.entries(input).filter(([, value]) => value !== ''));
    }
    const { error, value } = schema.validate(input, {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });
    if (error) {
      return next(
        badRequest(
          'Validation failed',
          error.details.map((detail) => ({
            field: detail.path.join('.'),
            message: detail.message.replace(/"/g, ''),
          }))
        )
      );
    }
    if (source === 'query') {
      Object.defineProperty(req, 'validatedQuery', { value, configurable: true });
    } else {
      req[source] = value;
    }
    return next();
  };

export const validateQuery = (schema) => validate(schema, 'query');
export const validateParams = (schema) => validate(schema, 'params');

// For router.param(): converts the path parameter to a positive integer
export function positiveIntParam(req, res, next, value, name) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return next(
      badRequest('Validation failed', [
        { field: name, message: `${name} must be a positive integer` },
      ])
    );
  }
  req.params[name] = parsed;
  return next();
}
