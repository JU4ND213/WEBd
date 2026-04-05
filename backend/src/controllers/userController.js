// controllers/userController.js
const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const environment = require('../config/environment');

class UserController {
  /**
   * Obtener todos los usuarios (con paginación)
   */
  static async getAllUsers(req, res) {
    try {
      const { page = 1, limit = 10, search = '' } = req.query;
      const offset = (page - 1) * limit;

      let query = 'SELECT id, email, first_name, last_name, department, position, is_active, created_at FROM users WHERE deleted_at IS NULL';
      const params = [];

      if (search) {
        query += ' AND (email ILIKE $1 OR first_name ILIKE $1 OR last_name ILIKE $1)';
        params.push(`%${search}%`);
      }

      query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
      params.push(limit, offset);

      const result = await req.db.query(query, params);
      const countResult = await req.db.query('SELECT COUNT(*) FROM users WHERE deleted_at IS NULL');

      res.json({
        data: result.rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: parseInt(countResult.rows[0].count)
        }
      });
    } catch (error) {
      console.error('Error al obtener usuarios:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  /**
   * Obtener usuario por ID
   */
  static async getUserById(req, res) {
    try {
      const { id } = req.params;

      const result = await req.db.query(
        `SELECT id, email, first_name, last_name, phone, department, position, 
                profile_image_url, is_active, created_at 
         FROM users WHERE id = $1 AND deleted_at IS NULL`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
      }

      const user = result.rows[0];

      // Obtener roles del usuario
      const rolesResult = await req.db.query(
        `SELECT r.id, r.name FROM roles r
         JOIN user_roles ur ON ur.role_id = r.id
         WHERE ur.user_id = $1`,
        [id]
      );

      user.roles = rolesResult.rows;

      res.json(user);
    } catch (error) {
      console.error('Error al obtener usuario:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  /**
   * Crear nuevo usuario (Solo Admin)
   */
  static async createUser(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password, first_name, last_name, department, position, role_id } = req.body;

      // Verificar si el usuario ya existe
      const existingUser = await req.db.query(
        'SELECT id FROM users WHERE email = $1',
        [email]
      );

      if (existingUser.rows.length > 0) {
        return res.status(400).json({ message: 'El correo ya está registrado' });
      }

      // Hash de contraseña
      const hashedPassword = await bcrypt.hash(password, environment.BCRYPT_ROUNDS);

      // Crear usuario
      const result = await req.db.query(
        `INSERT INTO users (email, password_hash, first_name, last_name, department, position)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, email, first_name, last_name, department, position, created_at`,
        [email, hashedPassword, first_name, last_name, department, position]
      );

      const user = result.rows[0];

      // Asignar rol
      if (role_id) {
        await req.db.query(
          'INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)',
          [user.id, role_id]
        );
      }

      res.status(201).json({
        message: 'Usuario creado exitosamente',
        user
      });
    } catch (error) {
      console.error('Error al crear usuario:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  /**
   * Actualizar usuario
   */
  static async updateUser(req, res) {
    try {
      const { id } = req.params;
      const { first_name, last_name, phone, department, position, role_id } = req.body;

      const result = await req.db.query(
        `UPDATE users 
         SET first_name = COALESCE($1, first_name),
             last_name = COALESCE($2, last_name),
             phone = COALESCE($3, phone),
             department = COALESCE($4, department),
             position = COALESCE($5, position),
             updated_at = NOW()
         WHERE id = $6 AND deleted_at IS NULL
         RETURNING id, email, first_name, last_name, phone, department, position, updated_at`,
        [first_name, last_name, phone, department, position, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
      }

      // Actualizar rol si se proporciona y es admin
      if (role_id && req.user.roles.includes('admin')) {
        // Eliminar roles anteriores (se asume un rol por usuario por simplicidad ahora)
        await req.db.query('DELETE FROM user_roles WHERE user_id = $1', [id]);
        await req.db.query(
          'INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)',
          [id, role_id]
        );
      }

      res.json({
        message: 'Usuario actualizado exitosamente',
        user: result.rows[0]
      });
    } catch (error) {
      console.error('Error al actualizar usuario:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  /**
   * Eliminar usuario (soft delete)
   */
  static async deleteUser(req, res) {
    try {
      const { id } = req.params;

      // Evitar eliminar al usuario actual
      if (id === req.user.id.toString()) {
        return res.status(400).json({ message: 'No puedes eliminar tu propia cuenta' });
      }

      const result = await req.db.query(
        'UPDATE users SET deleted_at = NOW() WHERE id = $1 RETURNING id',
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
      }

      res.json({ message: 'Usuario eliminado exitosamente' });
    } catch (error) {
      console.error('Error al eliminar usuario:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  /**
   * Actualizar perfil del usuario actual
   */
  static async updateProfile(req, res) {
    try {
      const id = req.user.id;
      const { first_name, last_name, phone } = req.body;

      const result = await req.db.query(
        `UPDATE users 
         SET first_name = COALESCE($1, first_name),
             last_name = COALESCE($2, last_name),
             phone = COALESCE($3, phone),
             updated_at = NOW()
         WHERE id = $4 AND deleted_at IS NULL
         RETURNING id, email, first_name, last_name, phone, department, position, profile_image_url, updated_at`,
        [first_name, last_name, phone, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
      }

      res.json({
        message: 'Perfil actualizado exitosamente',
        user: result.rows[0]
      });
    } catch (error) {
      console.error('Error al actualizar perfil:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  /**
   * Actualizar contraseña del usuario actual
   */
  static async updatePassword(req, res) {
    try {
      const id = req.user.id;
      const { currentPassword, newPassword } = req.body;

      // Obtener usuario actual
      const userResult = await req.db.query(
        'SELECT password_hash FROM users WHERE id = $1',
        [id]
      );

      if (userResult.rows.length === 0) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
      }

      // Verificar contraseña actual
      const isPasswordValid = await bcrypt.compare(
        currentPassword,
        userResult.rows[0].password_hash
      );

      if (!isPasswordValid) {
        return res.status(400).json({ message: 'Contraseña actual incorrecta' });
      }

      // Hash de nueva contraseña
      const hashedPassword = await bcrypt.hash(newPassword, environment.BCRYPT_ROUNDS);

      await req.db.query(
        'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
        [hashedPassword, id]
      );

      res.json({ message: 'Contraseña actualizada exitosamente' });
    } catch (error) {
      console.error('Error al cambiar contraseña:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }
  /**
   * Cambiar contraseña (General/Admin)
   */
  static async changePassword(req, res) {
    try {
      const { id } = req.params;
      const { currentPassword, newPassword } = req.body;

      // Obtener usuario actual
      const userResult = await req.db.query(
        'SELECT password_hash FROM users WHERE id = $1',
        [id]
      );

      if (userResult.rows.length === 0) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
      }

      // Verificar contraseña actual
      const isPasswordValid = await bcrypt.compare(
        currentPassword,
        userResult.rows[0].password_hash
      );

      if (!isPasswordValid) {
        return res.status(400).json({ message: 'Contraseña actual incorrecta' });
      }

      // Hash de nueva contraseña
      const hashedPassword = await bcrypt.hash(newPassword, environment.BCRYPT_ROUNDS);

      await req.db.query(
        'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
        [hashedPassword, id]
      );

      res.json({ message: 'Contraseña actualizada exitosamente' });
    } catch (error) {
      console.error('Error al cambiar contraseña:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }
}

module.exports = UserController;
