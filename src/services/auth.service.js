import logger from '#config/logger.js';
import { db } from '#config/database.js';
import { users } from '#models/user.model.js';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcrypt';

export const hashPassword = async password => {
  try {
    return await bcrypt.hash(password, 10);
  } catch (error) {
    logger.error('Password Hashing Error: ', error);
    throw error;
  }
  // Placeholder for password hashing logic
};

export const createUser = async (name, email, password, role) => {
  try {
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    if (existingUser.length > 0) {
      throw new Error('User with this email already exists');
    }

    const password_hash = await hashPassword(password);
    const [newUser] = await db
      .insert(users)
      .values({
        name,
        email,
        password_hash,
        role,
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        created_at: users.created_at,
      });

    logger.info(`User created with email: ${newUser.email}`);
    return newUser;
  } catch (error) {
    logger.error('Error creating the user: ', error);
    throw error;
  }
};

export const getUserByEmail = async email => {
  try {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return result.length ? result[0] : null;
  } catch (error) {
    logger.error('Error fetching user by email: ', error);
    throw error;
  }
};

export const verifyPassword = async (plainPassword, passwordHash) => {
  try {
    return await bcrypt.compare(plainPassword, passwordHash);
  } catch (error) {
    logger.error('Password verify error: ', error);
    throw error;
  }
};
