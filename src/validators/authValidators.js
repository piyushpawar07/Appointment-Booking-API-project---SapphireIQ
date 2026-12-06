import Joi from 'joi';

const registerSchema = {
    body: Joi.object({
        name: Joi.string().trim().min(2).max(50).required(),
        email: Joi.string().trim().lowercase().email().required(),
        password: Joi.string().min(6).max(128).required(),
    }).required(),
};

const loginSchema = {
    body: Joi.object({
        email: Joi.string().trim().lowercase().email().required(),
        password: Joi.string().required(),
    }).required(),
};

export { registerSchema, loginSchema };
