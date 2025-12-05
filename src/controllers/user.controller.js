import logger from '#config/logger.js';
import {
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
} from '#services/auth.service.js';

export const listUsers = async (req, res) => {
  try {
    const users = await getAllUsers();
    // Return a plain array instead of wrapping in an object
    return res.status(200).json(users);
  } catch (error) {
    logger.error('List Users Error: ', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const getUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await getUserById(Number(id));
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.status(200).json({ user });
  } catch (error) {
    logger.error('Get User Error: ', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body || {};
    const updated = await updateUserById(Number(id), updates);
    if (!updated) return res.status(404).json({ message: 'User not found' });
    return res.status(200).json({ user: updated });
  } catch (error) {
    logger.error('Update User Error: ', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const removeUser = async (req, res) => {
  try {
    const { id } = req.params;
    await deleteUserById(Number(id));
    return res.status(204).send();
  } catch (error) {
    logger.error('Delete User Error: ', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};
