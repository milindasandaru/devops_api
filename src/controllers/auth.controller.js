import logger from '#config/logger.js';
import { registerSchema, SignInSchema } from '#validations/auth.validation.js';
import { formatValidationErrors } from '#utils/format.js';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { getUserByEmail, verifyPassword } from '#services/auth.service.js';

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

export const signin = async (req, res, next) => {
  try {
    const ValidationResult = SignInSchema.safeParse({ body: req.body });
    if (!ValidationResult.success) {
      const formattedErrors = formatValidationErrors(ValidationResult.error);
      logger.warn(`Signin Validation Failed: ${formattedErrors}`);
      return res
        .status(400)
        .json({ error: 'Validation failed.', details: formattedErrors });
    }

    const { email, password } = ValidationResult.data.body;

    const user = await getUserByEmail(email);
    if (!user) {
      logger.warn(`Signin failed: user not found ${email}`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const passwordMatches = await verifyPassword(password, user.password_hash);
    if (!passwordMatches) {
      logger.warn(`Signin failed: invalid password for ${email}`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your_jwt_secret',
      { expiresIn: '1h' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 3600000,
    });

    logger.info(`User signed in: ${email}`);
    return res
      .status(200)
      .json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      });
  } catch (error) {
    logger.error('Signin Error: ', error);
    res.status(500).json({ message: 'Internal Server Error' });
    next(error);
  }
};

export const signout = async (req, res) => {
  try {
    // Clear cookie. Match options to cookie set on signin/signup
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
    });
    return res.status(200).json({ message: 'Signed out' });
  } catch (error) {
    logger.error('Signout Error: ', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};
