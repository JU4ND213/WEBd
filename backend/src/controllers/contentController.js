// controllers/contentController.js
const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')     // Replace spaces with -
    .replace(/[^\w-]+/g, '')     // Remove all non-word chars
    .replace(/--+/g, '-');    // Replace multiple - with single -
};

class ContentController {
  static async getAllContents(req, res) {
    try {
      const result = await req.db.query(
        `SELECT c.id, c.title, c.slug, c.description, c.category, c.is_published, c.created_at, 
                (u.first_name || ' ' || u.last_name) as author_name
         FROM contents c
         LEFT JOIN users u ON c.author_id = u.id
         WHERE c.deleted_at IS NULL
         ORDER BY c.created_at DESC`
      );
      res.json({ message: 'Listar contenidos', data: result.rows });
    } catch (error) {
      console.error('Error al obtener contenidos:', error);
      res.status(500).json({ message: 'Error al obtener contenidos de la base de datos' });
    }
  }

  static async getContentById(req, res) {
    try {
      const { id } = req.params;
      const result = await req.db.query(
        'SELECT * FROM contents WHERE id = $1 AND deleted_at IS NULL',
        [id]
      );
      
      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Contenido no encontrado' });
      }

      res.json({ message: 'Obtener contenido', data: result.rows[0] });
    } catch (error) {
      console.error('Error al obtener contenido:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  static async createContent(req, res) {
    try {
      const { title, description, body, category } = req.body;
      const slug = `${slugify(title)}-${Date.now()}`;
      const author_id = req.user.id;

      const result = await req.db.query(
        `INSERT INTO contents (title, slug, description, body, category, author_id)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, title, slug, category, created_at`,
        [title, slug, description || '', body, category, author_id]
      );

      res.status(201).json({
        message: 'Contenido creado exitosamente',
        data: result.rows[0]
      });
    } catch (error) {
      console.error('Error al crear contenido:', error);
      res.status(500).json({ message: 'Error al guardar el contenido en la base de datos' });
    }
  }

  static async updateContent(req, res) {
    try {
      const { id } = req.params;
      const { title, description, body, category } = req.body;
      const slug = `${slugify(title)}-${Date.now()}`;

      const result = await req.db.query(
        `UPDATE contents 
         SET title = $1, slug = $2, description = $3, body = $4, category = $5, updated_at = NOW()
         WHERE id = $6 AND deleted_at IS NULL
         RETURNING id, title, slug, category, updated_at`,
        [title, slug, description || '', body, category, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Contenido no encontrado' });
      }

      res.json({
        message: 'Contenido actualizado exitosamente',
        data: result.rows[0]
      });
    } catch (error) {
      console.error('Error al actualizar contenido:', error);
      res.status(500).json({ message: 'Error al actualizar el contenido en la base de datos' });
    }
  }

  static async deleteContent(req, res) {
    try {
      const { id } = req.params;

      const result = await req.db.query(
        `UPDATE contents 
         SET deleted_at = NOW()
         WHERE id = $1 AND deleted_at IS NULL
         RETURNING id`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Contenido no encontrado' });
      }

      res.json({ message: 'Contenido eliminado exitosamente' });
    } catch (error) {
      console.error('Error al eliminar contenido:', error);
      res.status(500).json({ message: 'Error al eliminar el contenido de la base de datos' });
    }
  }
}

module.exports = ContentController;
