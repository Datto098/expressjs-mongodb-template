const { BadRequestError } = require('../cores/error.repsone.js');

/**
 * Returns an Express middleware that validates req[source] against a Joi schema.
 * source: 'body' (default) | 'query'
 * Writes coerced + defaulted values back to req[source] on success.
 */
const validate =
	(schema, source = 'body') =>
	(req, res, next) => {
		// abortEarly: false → collect ALL errors, not just the first one
		// convert: true → coerce strings to numbers, apply defaults
		const { error, value } = schema.validate(req[source], {
			abortEarly: false,
			convert: true,
		});

		if (error) {
			const messages = error.details.map((d) => d.message);
			return next(new BadRequestError(messages.join(', ')));
		}

		req[source] = value; // write back coerced + defaulted values
		next();
	};

module.exports = { validate };
