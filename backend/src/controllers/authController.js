// controllers/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const environment = require('../config/environment');

class AuthController {
  /**
   * Registrar nuevo usuario
   */
  static async register(req, res) {
    try {
      console.log('=== REGISTER REQUEST ===');
      console.log('Body:', req.body);

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.log('Validation errors:', errors.array());
        return res.status(400).json({ 
          message: 'Validación fallida',
          errors: errors.array().map(e => ({ field: e.param, msg: e.msg }))
        });
      }

      const { email, password, first_name, last_name } = req.body;

      // Verificar si el usuario ya existe
      const existingUser = await req.db.query(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );

      if (existingUser.rows.length > 0) {
        console.log('User already exists:', email);
        return res.status(400).json({ message: 'El usuario ya existe' });
      }

      // Hash de contraseña
      const hashedPassword = await bcrypt.hash(password, environment.BCRYPT_ROUNDS);

      // Crear usuario
      const result = await req.db.query(
        `INSERT INTO users (email, password_hash, first_name, last_name)
         VALUES ($1, $2, $3, $4)
         RETURNING id, email, first_name, last_name, created_at`,
        [email, hashedPassword, first_name, last_name]
      );

      const user = result.rows[0];
      console.log('User created:', user);

      // Asignar rol de empleado por defecto
      try {
        await req.db.query(
          'INSERT INTO user_roles (user_id, role_id) VALUES ($1, 3)',
          [user.id]
        );
        console.log('Role assigned to user:', user.id);
      } catch (roleError) {
        console.error('Error assigning role:', roleError.message);
        // No fallar si el rol no se asigna (continuar con el registro)
      }

      res.status(201).json({
        message: 'Usuario registrado exitosamente',
        user
      });
    } catch (error) {
      console.error('Error en registro:', error.message);
      console.error('Error details:', error);
      res.status(500).json({ message: `Error en el servidor: ${error.message}` });
    }
  }

  /**
   * Login de usuario
   */
  static async login(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;

      // Buscar usuario
      const userResult = await req.db.query(
        'SELECT * FROM users WHERE email = $1 AND is_active = true',
        [email]
      );

      if (userResult.rows.length === 0) {
        return res.status(401).json({ message: 'Credenciales inválidas' });
      }

      const user = userResult.rows[0];

      // Verificar contraseña
      const isPasswordValid = await bcrypt.compare(password, user.password_hash);

      if (!isPasswordValid) {
        return res.status(401).json({ message: 'Credenciales inválidas' });
      }

      // Obtener roles del usuario
      const rolesResult = await req.db.query(
        `SELECT r.name FROM roles r
         JOIN user_roles ur ON ur.role_id = r.id
         WHERE ur.user_id = $1`,
        [user.id]
      );

      const roles = rolesResult.rows.map(row => row.name);

      // Generar JWT
      const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
          roles: roles
        },
        environment.JWT_SECRET,
        { expiresIn: environment.JWT_EXPIRE }
      );

      // Registrar sesión
      await req.db.query(
        `INSERT INTO sessions (user_id, token, ip_address, user_agent, expires_at)
         VALUES ($1, $2, $3, $4, NOW() + INTERVAL '24 hours')`,
        [user.id, token, req.ip, req.get('user-agent')]
      );

      // Actualizar último login
      await req.db.query(
        'UPDATE users SET last_login = NOW() WHERE id = $1',
        [user.id]
      );

      res.json({
        message: 'Login exitoso',
        token,
        user: {
          id: user.id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          roles
        }
      });
    } catch (error) {
      console.error('Error en login:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  /**
   * Logout de usuario
   */
  static async logout(req, res) {
    try {
      const token = req.headers.authorization?.split(' ')[1];

      if (token) {
        await req.db.query(
          'DELETE FROM sessions WHERE token = $1',
          [token]
        );
      }

      res.json({ message: 'Logout exitoso' });
    } catch (error) {
      console.error('Error en logout:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  /**
   * Obtener perfil del usuario actual
   */
  static async getCurrentUser(req, res) {
    try {
      const result = await req.db.query(
        'SELECT id, email, first_name, last_name, phone, department, position, profile_image_url FROM users WHERE id = $1',
        [req.user.id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
      }

      const user = result.rows[0];

      // Obtener roles
      const rolesResult = await req.db.query(
        `SELECT r.name FROM roles r
         JOIN user_roles ur ON ur.role_id = r.id
         WHERE ur.user_id = $1`,
        [user.id]
      );

      user.roles = rolesResult.rows.map(row => row.name);

      res.json(user);
    } catch (error) {
      console.error('Error al obtener usuario:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }
}

module.exports = AuthController;
