import Joi from 'joi';

export const registerSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required(),
  phone: Joi.string()
    .pattern(/^[0-9]{10,15}$/)
    .allow('', null)
    .optional(),
  firstName: Joi.string().max(50).allow('', null),
  lastName: Joi.string().max(50).allow('', null),
  dateOfBirth: Joi.date().optional().allow(null),
  country: Joi.string().max(50).allow('', null),
  city: Joi.string().max(50).allow('', null),
});

export const loginSchema = Joi.object({
  // Accept full email or username (seed admin uses username "admin" + email admin@localhost.test)
  email: Joi.string().trim().min(3).max(255).required(),
  password: Joi.string().required(),
  rememberMe: Joi.boolean().optional(),
});

export const depositSchema = Joi.object({
  amount: Joi.number().positive().required(),
  paymentMethod: Joi.string().valid('credit_card', 'bank_transfer', 'e_wallet').required(),
  description: Joi.string().max(255),
});

export const withdrawalSchema = Joi.object({
  amount: Joi.number().positive().required(),
  bankName: Joi.string().required(),
  accountNumber: Joi.string().required(),
  accountHolderName: Joi.string().required(),
  notes: Joi.string().max(255),
});

export const betSchema = Joi.object({
  gameId: Joi.number().required(),
  roundId: Joi.number().required(),
  amount: Joi.number().positive().required(),
  prediction: Joi.string().required(),
});

export const updateProfileSchema = Joi.object({
  firstName: Joi.string().max(50),
  lastName: Joi.string().max(50),
  phone: Joi.string().pattern(/^[0-9]{10,15}$/),
  country: Joi.string().max(50),
  city: Joi.string().max(50),
  dateOfBirth: Joi.date(),
});

export const changePasswordSchema = Joi.object({
  oldPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).required(),
  confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required(),
});

export const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  newPassword: Joi.string().min(8).required(),
  confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required(),
});

export const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors,
      });
    }

    req.validatedData = value;
    next();
  };
};
