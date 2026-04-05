class ProjectController {
  static async getAllProjects(req, res) {
    try {
      const result = await req.db.query(`
        SELECT p.*, c.name as client_name 
        FROM projects p
        LEFT JOIN clients c ON p.client_id = c.id
        WHERE p.deleted_at IS NULL
        ORDER BY p.created_at DESC
      `);
      res.json(result.rows);
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  static async getProjectById(req, res) {
    try {
      const { id } = req.params;
      const result = await req.db.query(`
        SELECT p.*, c.name as client_name 
        FROM projects p
        LEFT JOIN clients c ON p.client_id = c.id
        WHERE p.id = $1 AND p.deleted_at IS NULL
      `, [id]);
      if (result.rows.length === 0) return res.status(404).json({ message: 'Proyecto no encontrado' });
      res.json(result.rows[0]);
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  static async createProject(req, res) {
    try {
      const { name, description, project_type, status, start_date, end_date, budget, client_id, manager_id } = req.body;
      const result = await req.db.query(
        `INSERT INTO projects (name, description, project_type, status, start_date, end_date, budget, client_id, manager_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
        [name, description, project_type, status, start_date, end_date, budget, client_id, manager_id]
      );
      res.status(201).json({ message: 'Proyecto creado', project: result.rows[0] });
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  static async updateProject(req, res) {
    try {
      const { id } = req.params;
      const { name, description, project_type, status, start_date, end_date, budget, client_id, manager_id } = req.body;
      const result = await req.db.query(
        `UPDATE projects 
         SET name = COALESCE($1, name), description = COALESCE($2, description),
             project_type = COALESCE($3, project_type), status = COALESCE($4, status),
             start_date = COALESCE($5, start_date), end_date = COALESCE($6, end_date),
             budget = COALESCE($7, budget), client_id = COALESCE($8, client_id), manager_id = COALESCE($9, manager_id),
             updated_at = NOW()
         WHERE id = $10 AND deleted_at IS NULL RETURNING *`,
        [name, description, project_type, status, start_date, end_date, budget, client_id, manager_id, id]
      );
      if (result.rows.length === 0) return res.status(404).json({ message: 'Proyecto no encontrado' });
      res.json({ message: 'Proyecto actualizado', project: result.rows[0] });
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  static async deleteProject(req, res) {
    try {
      const { id } = req.params;
      const result = await req.db.query('UPDATE projects SET deleted_at = NOW() WHERE id = $1 RETURNING id', [id]);
      if (result.rows.length === 0) return res.status(404).json({ message: 'Proyecto no encontrado' });
      res.json({ message: 'Proyecto eliminado' });
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }
}

module.exports = ProjectController;
