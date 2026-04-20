const Task = require('../models/Task');

const createTask = async (req, res) => {
  try {
    console.log('📝 Creando tarea para usuario:', req.user);
    const { title, description, completed } = req.body;
    
    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'El título es obligatorio'
      });
    }
    
    const task = await Task.create({
      title,
      description,
      completed: completed || false,
      user_id: req.user.id
    });
    
    res.status(201).json({
      success: true,
      data: task
    });
  } catch (error) {
    console.error('Error en createTask:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getTasks = async (req, res) => {
  try {
    console.log('📋 Listando tareas para usuario:', req.user.id);
    const { completed, page, limit } = req.query;
    
    const result = await Task.findByUser(req.user.id, {
      completed,
      page: page || 1,
      limit: limit || 10
    });
    
    res.json({
      success: true,
      count: result.tasks.length,
      pagination: result.pagination,
      data: result.tasks
    });
  } catch (error) {
    console.error('Error en getTasks:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUser(req.params.id, req.user.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarea no encontrada'
      });
    }
    
    res.json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await Task.update(req.params.id, req.user.id, req.body);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarea no encontrada'
      });
    }
    
    res.json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const deleteTask = async (req, res) => {
  try {
    const deleted = await Task.delete(req.params.id, req.user.id);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Tarea no encontrada'
      });
    }
    
    res.json({
      success: true,
      message: 'Tarea eliminada correctamente'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask
};
