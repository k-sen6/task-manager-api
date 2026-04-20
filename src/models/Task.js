const db = require('../config/database');

const Task = {
  // Crear tarea
  create: async (taskData) => {
    const { title, description, completed, user_id } = taskData;
    
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO tasks (title, description, completed, user_id) 
         VALUES (?, ?, ?, ?)`,
        [title, description, completed || 0, user_id],
        function(err) {
          if (err) {
            reject(err);
          } else {
            db.get(`SELECT * FROM tasks WHERE id = ?`, [this.lastID], (err, row) => {
              if (err) reject(err);
              else resolve(row);
            });
          }
        }
      );
    });
  },

  // Obtener tareas de un usuario
  findByUser: async (userId, options = {}) => {
    const { completed, page = 1, limit = 10 } = options;
    const offset = (page - 1) * limit;
    
    let query = `SELECT * FROM tasks WHERE user_id = ?`;
    const params = [userId];
    
    if (completed !== undefined) {
      query += ` AND completed = ?`;
      params.push(completed === 'true' ? 1 : 0);
    }
    
    query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);
    
    const tasks = await new Promise((resolve, reject) => {
      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
    
    let countQuery = `SELECT COUNT(*) as total FROM tasks WHERE user_id = ?`;
    const countParams = [userId];
    
    if (completed !== undefined) {
      countQuery += ` AND completed = ?`;
      countParams.push(completed === 'true' ? 1 : 0);
    }
    
    const total = await new Promise((resolve, reject) => {
      db.get(countQuery, countParams, (err, row) => {
        if (err) reject(err);
        else resolve(row.total);
      });
    });
    
    return {
      tasks,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total,
        pages: Math.ceil(total / limit)
      }
    };
  },

  // Obtener una tarea por ID
  findByIdAndUser: async (id, userId) => {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM tasks WHERE id = ? AND user_id = ?`,
        [id, userId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  },

  // Actualizar tarea
  update: async (id, userId, updates) => {
    const fields = [];
    const values = [];
    
    if (updates.title !== undefined) {
      fields.push('title = ?');
      values.push(updates.title);
    }
    if (updates.description !== undefined) {
      fields.push('description = ?');
      values.push(updates.description);
    }
    if (updates.completed !== undefined) {
      fields.push('completed = ?');
      values.push(updates.completed ? 1 : 0);
    }
    
    if (fields.length === 0) return null;
    
    values.push(id, userId);
    const query = `UPDATE tasks SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
                   WHERE id = ? AND user_id = ?`;
    
    return new Promise((resolve, reject) => {
      db.run(query, values, function(err) {
        if (err) reject(err);
        else {
          if (this.changes === 0) resolve(null);
          else {
            db.get(`SELECT * FROM tasks WHERE id = ?`, [id], (err, row) => {
              if (err) reject(err);
              else resolve(row);
            });
          }
        }
      });
    });
  },

  // Eliminar tarea
  delete: async (id, userId) => {
    return new Promise((resolve, reject) => {
      db.run(
        `DELETE FROM tasks WHERE id = ? AND user_id = ?`,
        [id, userId],
        function(err) {
          if (err) reject(err);
          else resolve(this.changes > 0);
        }
      );
    });
  }
};

module.exports = Task;
