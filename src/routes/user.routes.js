import express from 'express';
import {
  listUsers,
  getUser,
  updateUser,
  removeUser,
} from '#controllers/user.controller.js';

const router = express.Router();

// Public user CRUD endpoints (consider protecting these in production)
router.get('/', listUsers);
router.get('/:id', getUser);
router.put('/:id', updateUser);
router.delete('/:id', removeUser);

export default router;
