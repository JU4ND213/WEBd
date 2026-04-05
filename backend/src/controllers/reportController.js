// controllers/reportController.js
class ReportController {
  /**
   * Obtener estadísticas generales del sistema
   */
  static async getDashboardStats(req, res) {
    try {
      const stats = {};

      // Total de usuarios
      const usersResult = await req.db.query(
        'SELECT COUNT(*) as total FROM users WHERE deleted_at IS NULL'
      );
      stats.totalUsers = parseInt(usersResult.rows[0].total, 10);

      // Total de documentos
      const docsResult = await req.db.query(
        'SELECT COUNT(*) as total FROM documents WHERE deleted_at IS NULL'
      );
      stats.totalDocuments = parseInt(docsResult.rows[0].total, 10);

      // Total de contenidos publicados
      const contentsResult = await req.db.query(
        'SELECT COUNT(*) as total FROM contents WHERE is_published = true AND deleted_at IS NULL'
      );
      stats.totalContents = parseInt(contentsResult.rows[0].total, 10);

      // Usuarios activos últimos 30 días
      const activeResult = await req.db.query(
        "SELECT COUNT(DISTINCT user_id) as total FROM audit_logs WHERE created_at > NOW() - INTERVAL '30 days'"
      );
      stats.activeUsersLast30Days = parseInt(activeResult.rows[0].total, 10);

      res.json(stats);
    } catch (error) {
      console.error('Error en estadísticas:', error);
      res.status(500).json({ message: 'Error al obtener estadísticas' });
    }
  }

  /**
   * Reporte de usuarios por rol
   */
  static async getUsersByRole(req, res) {
    try {
      const result = await req.db.query(
        `SELECT r.name as role, COUNT(DISTINCT ur.user_id) as count
         FROM roles r
         LEFT JOIN user_roles ur ON r.id = ur.role_id
         GROUP BY r.name
         ORDER BY count DESC`
      );

      res.json(result.rows);
    } catch (error) {
      console.error('Error en reporte de roles:', error);
      res.status(500).json({ message: 'Error al obtener reporte de roles' });
    }
  }

  /**
   * Reporte de documentos más descargados
   */
  static async getTopDocuments(req, res) {
    try {
      const limit = req.query.limit || 10;

      const result = await req.db.query(
        `SELECT id, title, file_name, download_count, created_at
         FROM documents
         WHERE deleted_at IS NULL
         ORDER BY download_count DESC
         LIMIT $1`,
        [limit]
      );

      res.json(result.rows);
    } catch (error) {
      console.error('Error en reporte de documentos:', error);
      res.status(500).json({ message: 'Error al obtener reporte de documentos' });
    }
  }

  /**
   * Reporte de actividad por usuario
   */
  static async getUserActivity(req, res) {
    try {
      const result = await req.db.query(
        `SELECT u.id, u.email, u.first_name, u.last_name,
                COUNT(al.id) as actions_count,
                MAX(al.created_at) as last_action
         FROM users u
         LEFT JOIN audit_logs al ON u.id = al.user_id
         WHERE u.deleted_at IS NULL
         GROUP BY u.id, u.email, u.first_name, u.last_name
         ORDER BY actions_count DESC`
      );

      res.json(result.rows);
    } catch (error) {
      console.error('Error en reporte de actividad:', error);
      res.status(500).json({ message: 'Error al obtener reporte de actividad' });
    }
  }

  /**
   * Reporte de contenidos publicados
   */
  static async getContentsReport(req, res) {
    try {
      const result = await req.db.query(
        `SELECT c.id, c.title, c.category, u.first_name, u.last_name,
                c.published_at, c.created_at
         FROM contents c
         LEFT JOIN users u ON c.author_id = u.id
         WHERE c.deleted_at IS NULL
         ORDER BY c.published_at DESC`
      );

      res.json(result.rows);
    } catch (error) {
      console.error('Error en reporte de contenidos:', error);
      res.status(500).json({ message: 'Error al obtener reporte de contenidos' });
    }
  }

  /**
   * Reporte de auditoría
   */
  static async getAuditLog(req, res) {
    try {
      const page = parseInt(req.query.page || 1, 10);
      const limit = parseInt(req.query.limit || 20, 10);
      const offset = (page - 1) * limit;

      const result = await req.db.query(
        `SELECT al.id, al.action, al.entity_type, al.entity_id,
                u.email, al.ip_address, al.created_at
         FROM audit_logs al
         LEFT JOIN users u ON al.user_id = u.id
         ORDER BY al.created_at DESC
         LIMIT $1 OFFSET $2`,
        [limit, offset]
      );

      const countResult = await req.db.query('SELECT COUNT(*) as total FROM audit_logs');
      const total = parseInt(countResult.rows[0].total, 10);

      res.json({
        data: result.rows,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Error en reporte de auditoría:', error);
      res.status(500).json({ message: 'Error al obtener reporte de auditoría' });
    }
  }

  /**
   * Reporte de tamaño de almacenamiento
   */
  static async getStorageReport(req, res) {
    try {
      const result = await req.db.query(
        `SELECT 
          SUM(file_size) as total_size,
          COUNT(*) as total_documents,
          AVG(file_size) as avg_size,
          MAX(file_size) as max_size
         FROM documents
         WHERE deleted_at IS NULL`
      );

      const row = result.rows[0];
      const data = {
        totalSizeBytes: row.total_size ? parseInt(row.total_size, 10) : 0,
        totalSizeMB: row.total_size ? (parseInt(row.total_size, 10) / (1024 * 1024)).toFixed(2) : 0,
        totalDocuments: parseInt(row.total_documents, 10),
        avgSizeBytes: row.avg_size ? parseInt(row.avg_size, 10) : 0,
        maxSizeBytes: row.max_size ? parseInt(row.max_size, 10) : 0
      };

      res.json(data);
    } catch (error) {
      console.error('Error en reporte de almacenamiento:', error);
      res.status(500).json({ message: 'Error al obtener reporte de almacenamiento' });
    }
  }
}

module.exports = ReportController;
