const { validationResult } = require('express-validator');

class ClientController {
  static async getAllClients(req, res) {
    try {
      const { search = '' } = req.query;
      let query = 'SELECT * FROM clients WHERE deleted_at IS NULL';
      const params = [];

      if (search) {
        query += ' AND (name ILIKE $1 OR email ILIKE $1)';
        params.push(`%${search}%`);
      }

      query += ' ORDER BY created_at DESC';
      const result = await req.db.query(query, params);
      res.json(result.rows);
    } catch (error) {
      console.error('Error al obtener clientes:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  static async getClientById(req, res) {
    try {
      const { id } = req.params;
      const result = await req.db.query('SELECT * FROM clients WHERE id = $1 AND deleted_at IS NULL', [id]);
      if (result.rows.length === 0) return res.status(404).json({ message: 'Cliente no encontrado' });
      res.json(result.rows[0]);
    } catch (error) {
      console.error('Error al obtener cliente:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  static async createClient(req, res) {
    try {
      const { name, email, phone, address, client_type } = req.body;
      const result = await req.db.query(
        `INSERT INTO clients (name, email, phone, address, client_type)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [name, email, phone, address, client_type]
      );
      res.status(201).json({ message: 'Cliente creado exitosamente', client: result.rows[0] });
    } catch (error) {
      console.error('Error al crear cliente:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  static async updateClient(req, res) {
    try {
      const { id } = req.params;
      const { name, email, phone, address, client_type } = req.body;
      const result = await req.db.query(
        `UPDATE clients 
         SET name = COALESCE($1, name), email = COALESCE($2, email), phone = COALESCE($3, phone),
             address = COALESCE($4, address), client_type = COALESCE($5, client_type), updated_at = NOW()
         WHERE id = $6 AND deleted_at IS NULL RETURNING *`,
        [name, email, phone, address, client_type, id]
      );
      if (result.rows.length === 0) return res.status(404).json({ message: 'Cliente no encontrado' });
      res.json({ message: 'Cliente actualizado exitosamente', client: result.rows[0] });
    } catch (error) {
      console.error('Error al actualizar cliente:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  static async deleteClient(req, res) {
    try {
      const { id } = req.params;
      const result = await req.db.query('UPDATE clients SET deleted_at = NOW() WHERE id = $1 RETURNING id', [id]);
      if (result.rows.length === 0) return res.status(404).json({ message: 'Cliente no encontrado' });
      res.json({ message: 'Cliente eliminado exitosamente' });
    } catch (error) {
      console.error('Error al eliminar cliente:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }
}

module.exports = ClientController;
