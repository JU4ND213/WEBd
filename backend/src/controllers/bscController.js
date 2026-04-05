class BscController {
  // Perspectivas
  static async getPerspectives(req, res) {
    try {
      const result = await req.db.query('SELECT * FROM perspectives ORDER BY order_index ASC');
      
      // Obtener indicadores anidados (como un Dashboard completo)
      const indicatorsResult = await req.db.query(`
        SELECT i.*, iv.current_value, iv.gap, iv.status, iv.date_recorded 
        FROM indicators i
        LEFT JOIN LATERAL (
          SELECT * FROM indicator_values iv 
          WHERE iv.indicator_id = i.id 
          ORDER BY date_recorded DESC LIMIT 1
        ) iv ON true
      `);

      const perspectives = result.rows.map(p => ({
        ...p,
        indicators: indicatorsResult.rows.filter(i => i.perspective_id === p.id)
      }));

      res.json(perspectives);
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  // Indicadores
  static async createIndicator(req, res) {
    try {
      const { name, description, perspective_id, unit, baseline, target, weight } = req.body;
      const result = await req.db.query(
        `INSERT INTO indicators (name, description, perspective_id, unit, baseline, target, weight)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [name, description, perspective_id, unit, baseline, target, weight]
      );
      res.status(201).json({ message: 'Indicador creado', indicator: result.rows[0] });
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }

  // Registro de valores y lógica de BSC
  static async recordIndicatorValue(req, res) {
    try {
      const { indicator_id, current_value, notes } = req.body;
      const recorded_by = req.user ? req.user.id : null;

      // Evaluar la meta
      const indResult = await req.db.query('SELECT target FROM indicators WHERE id = $1', [indicator_id]);
      if (indResult.rows.length === 0) return res.status(404).json({ message: 'Indicador no encontrado' });
      
      const target = parseFloat(indResult.rows[0].target);
      const value = parseFloat(current_value);
      
      // LOGICA DE BSC: cálculo de brecha y estado
      // Asumimos que más alto es mejor, brecha = target - current_value
      // Si value >= target (status verde)
      // Si value >= target * 0.8 (status amarillo)
      // Si value < target * 0.8 (status rojo)
      const gap = target - value;
      let status = 'rojo';
      if (value >= target) status = 'verde';
      else if (value >= target * 0.8) status = 'amarillo';

      const result = await req.db.query(
        `INSERT INTO indicator_values (indicator_id, current_value, gap, status, notes, recorded_by)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [indicator_id, value, gap, status, notes, recorded_by]
      );
      res.status(201).json({ message: 'Valor registrado', record: result.rows[0] });
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }
}

module.exports = BscController;
