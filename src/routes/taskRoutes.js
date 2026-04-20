const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect } = require('../middlewares/authMiddleware');
const {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask
} = require('../controllers/taskController');

// Validaciones
const taskValidation = [
  body('title').notEmpty().withMessage('El título es obligatorio')
];

const updateValidation = [
  body('title').optional().notEmpty().withMessage('El título no puede estar vacío'),
  body('completed').optional().isBoolean().withMessage('completed debe ser true/false')
];

// Rutas (todas requieren autenticación)
router.route('/')
  .post(protect, taskValidation, createTask)
  .get(protect, getTasks);

router.route('/:id')
  .get(protect, getTask)
  .put(protect, updateValidation, updateTask)
  .delete(protect, deleteTask);

module.exports = router;
