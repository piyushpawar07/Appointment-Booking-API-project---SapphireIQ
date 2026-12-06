const validate = (schemas) => (req, res, next) => {
    const errors = [];

    for (const key of ['params', 'body']) {
        if (!schemas[key]) continue;

        const { error, value } = schemas[key].validate(req[key] ?? {}, {
            abortEarly: false,
            stripUnknown: true,
            convert: true,
        });

        if (error) {
            errors.push(
                ...error.details.map((detail) => ({
                    location: key,
                    field: detail.path.join('.'),
                    message: detail.message.replace(/"/g, ''),
                }))
            );
        } else if (key === 'body') {
            req.body = value;
        } else {
            Object.assign(req.params, value);
        }
    }

    if (errors.length) {
        return res.status(400).json({ message: 'Validation failed', errors });
    }

    next();
};

export default validate;
