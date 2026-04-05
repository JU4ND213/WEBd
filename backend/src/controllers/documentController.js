// controllers/documentController.js
const fs = require('fs');
const path = require('path');

class DocumentController {
  static async getAllDocuments(req, res) {
    try {
      const result = await req.db.query(
        `SELECT id, title, description, file_name, file_size, file_type, created_at
         FROM documents
         WHERE deleted_at IS NULL
         ORDER BY created_at DESC`
      );
      res.json(result.rows);
    } catch (error) {
      console.error('Error al obtener documentos:', error);
      res.status(500).json({ message: 'Error al obtener documentos' });
    }
  }

  static async getDocumentById(req, res) {
    try {
      const { id } = req.params;
      const result = await req.db.query(
        `SELECT id, title, description, file_name, file_size, file_type, created_at
         FROM documents
         WHERE id = $1 AND deleted_at IS NULL`,
        [id]
      );
      
      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Documento no encontrado' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Error al obtener documento:', error);
      res.status(500).json({ message: 'Error al obtener documento' });
    }
  }

  static async uploadDocument(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No se proporcionó archivo' });
      }

      const { title, description } = req.body;
      const { filename, size, mimetype } = req.file;

      const result = await req.db.query(
        `INSERT INTO documents (title, description, file_name, file_path, file_size, file_type, uploader_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, title, description, file_name, file_size, file_type, created_at`,
        [
          title || filename,
          description || null,
          filename,
          `uploads/${filename}`,
          size,
          mimetype,
          req.user.id
        ]
      );

      res.status(201).json({
        message: 'Documento subido exitosamente',
        document: result.rows[0]
      });
    } catch (error) {
      console.error('Error al subir documento:', error);
      res.status(500).json({ message: 'Error al subir documento' });
    }
  }

  static async deleteDocument(req, res) {
    try {
      const { id } = req.params;

      // Verificar que el documento existe
      const doc = await req.db.query(
        'SELECT file_name, file_path FROM documents WHERE id = $1',
        [id]
      );

      if (doc.rows.length === 0) {
        return res.status(404).json({ message: 'Documento no encontrado' });
      }

      // Eliminar archivo físico si existe
      const filePath = path.join(__dirname, '../../uploads', doc.rows[0].file_name);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      // Soft delete: marcar como deleted_at
      await req.db.query('UPDATE documents SET deleted_at = NOW() WHERE id = $1', [id]);

      res.json({ message: 'Documento eliminado exitosamente' });
    } catch (error) {
      console.error('Error al eliminar documento:', error);
      res.status(500).json({ message: 'Error al eliminar documento' });
    }
  }

  static async downloadDocument(req, res) {
    try {
      const { id } = req.params;

      const result = await req.db.query(
        'SELECT file_name, file_path FROM documents WHERE id = $1 AND deleted_at IS NULL',
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Documento no encontrado' });
      }

      const filePath = path.join(__dirname, '../../uploads', result.rows[0].file_name);

      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'Archivo no encontrado en servidor' });
      }

      // Incrementar contador de descargas
      await req.db.query('UPDATE documents SET download_count = download_count + 1 WHERE id = $1', [id]);

      res.download(filePath);
    } catch (error) {
      console.error('Error al descargar documento:', error);
      res.status(500).json({ message: 'Error al descargar documento' });
    }
  }

  static async shareDocument(req, res) {
    try {
      const { id } = req.params;
      const { user_id, permission } = req.body;

      if (!user_id || !permission) {
        return res.status(400).json({ message: 'user_id y permission son requeridos' });
      }

      // Verificar que el documento existe
      const doc = await req.db.query(
        'SELECT id FROM documents WHERE id = $1',
        [id]
      );

      if (doc.rows.length === 0) {
        return res.status(404).json({ message: 'Documento no encontrado' });
      }

      // Insertar o actualizar compartir
      const result = await req.db.query(
        `INSERT INTO document_shares (document_id, shared_with_user_id, permission_type)
         VALUES ($1, $2, $3)
         ON CONFLICT (document_id, shared_with_user_id) DO UPDATE SET permission_type = $3
         RETURNING id, permission_type`,
        [id, user_id, permission]
      );

      res.json({
        message: 'Documento compartido exitosamente',
        share: result.rows[0]
      });
    } catch (error) {
      console.error('Error al compartir documento:', error);
      res.status(500).json({ message: 'Error al compartir documento' });
    }
  }
}

module.exports = DocumentController;
