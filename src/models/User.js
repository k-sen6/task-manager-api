const db = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = {
  create: async (userData) => {
    const { name, email, password } = userData;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO users (name, email, password) VALUES (?, ?, ?)`,
        [name, email, hashedPassword],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve({ id: this.lastID, name, email });
          }
        }
      );
    });
  },

  findByEmail: async (email) => {
    return new Promise((resolve, reject) => {
      db.get(`SELECT * FROM users WHERE email = ?`, [email], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },

  findById: async (id) => {
    return new Promise((resolve, reject) => {
      db.get(`SELECT id, name, email, created_at FROM users WHERE id = ?`, [id], (err, row) => {
        if (err) {
          console.error('Error en findById:', err);
          reject(err);
        } else {
          console.log('Usuario encontrado:', row);
          resolve(row);
        }
      });
    });
  },

  comparePassword: async (plainPassword, hashedPassword) => {
    return await bcrypt.compare(plainPassword, hashedPassword);
  },

  generateToken: (id, email) => {
    const token = jwt.sign(
      { id, email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );
    console.log('Token generado para usuario:', id);
    return token;
  }
};

module.exports = User;
