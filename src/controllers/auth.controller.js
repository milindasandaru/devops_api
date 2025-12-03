import logger from '#config/logger.js';
import { registerSchema } from '#validations/auth.validation.js';
import { formatValidationErrors } from '#utils/format.js';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

export const signup = async (req, res, next) => {
  try {
    const ValidationResult = registerSchema.safeParse({ body: req.body });

    if (!ValidationResult.success) {
      const formattedErrors = formatValidationErrors(ValidationResult.error);
      logger.warn(`Signup Validation Failed: ${formattedErrors}`);
      return res
        .status(400)
        .json({ error: 'Validation failed.', details: formattedErrors });
    }

    // Proceed with user creation logic here
    const { name, email, role = 'user' } = ValidationResult.data.body;
    // Generate user ID automatically (simple UUID)
    const userId = crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).substring(2, 10);

    // Generate JWT token (replace 'your_jwt_secret' with your actual secret)
    const token = jwt.sign(
      { id: userId, email, role },
      process.env.JWT_SECRET || 'your_jwt_secret',
      { expiresIn: '1h' }
    );

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 3600000, // 1 hour in milliseconds
    });

    logger.info(`User signed up: ${email}`);
    return res.status(201).json({
      message: 'User created successfully',
      user: { id: userId, name, email, role },
      token,
    });
  } catch (error) {
    logger.error('Signup Error: ', error);
    if (error.message === 'User already exists') {
      return res.status(409).json({ message: 'User already exists' });
    }
    res.status(500).json({ message: 'Internal Server Error' });
    next(error);
  }
};
