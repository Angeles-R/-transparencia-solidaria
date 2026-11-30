
const express = require("express");
const router = express.Router();

const pool = require("../config/database");

// CONSULTAR INDICADORES Y ACTIVIDAD RECIENTE
router.get("/", async (req, res) => {
  try {
    const [
      donantes,
      donaciones,
      productos,
      beneficiarios,
      movimientos,
      actividad,
    ] = await Promise.all([
      pool.query(`
        SELECT COUNT(*) AS total
        FROM donantes
        WHERE activo = TRUE
      `),
      pool.query(`
        SELECT COUNT(*) AS total,
        COALESCE(SUM(monto), 0) AS monto_total
        FROM donaciones
        WHERE estado = 'recibida'
      `),

      pool.query(`
        SELECT COUNT(*) AS total
        FROM productos
        WHERE activo = TRUE
      `),

      pool.query(`
        SELECT COUNT(*) AS total
        FROM beneficiarios
        WHERE activo = TRUE
      `),

      pool.query(`
        SELECT COUNT(*) AS total
        FROM inventario_movimientos
      `),

      pool.query(`
        SELECT *
        FROM (
          SELECT
            'donacion' AS tipo,
            d.id,
            COALESCE(d.descripcion, 'Donación ' || d.tipo) AS descripcion,
            d.creado_en AS fecha,
            u.nombre AS responsable
          FROM donaciones d
          LEFT JOIN usuarios u ON u.id = d.creado_por

          UNION ALL

          SELECT
            'inventario' AS tipo,
            im.id,
            CONCAT(
              INITCAP(im.tipo),
              ' de ',
              im.cantidad,
              ' ',
              COALESCE(p.unidad_medida, ''),
              ' - ',
              COALESCE(p.nombre, 'Producto')
            ) AS descripcion,
            im.creado_en AS fecha,
            u.nombre AS responsable
          FROM inventario_movimientos im
          LEFT JOIN productos p ON p.id = im.producto_id
          LEFT JOIN usuarios u ON u.id = im.creado_por
        ) AS operaciones
         UNION ALL
         SELECT
           'entrega' AS tipo,
           e.id,
        COALESCE(
           e.descripcion,
          'Entrega a ' || COALESCE(b.nombre, 'beneficiario')
       ) AS descripcion,
       COALESCE(e.fecha_entrega, e.creado_en) AS fecha,
         u.nombre AS responsable
       FROM entregas e
       LEFT JOIN beneficiarios b ON b.id = e.beneficiario_id
       LEFT JOIN usuarios u ON u.id = e.creado_por
        ORDER BY fecha DESC
        LIMIT 8
      `),
    ]);

    res.json({
      mensaje: "Estadísticas consultadas correctamente",

      indicadores: {
        donantesActivos: Number(donantes.rows[0].total),
        donacionesRegistradas: Number(donaciones.rows[0].total),
        montoDonaciones: Number(donaciones.rows[0].monto_total),
        productosActivos: Number(productos.rows[0].total),
        beneficiariosActivos: Number(beneficiarios.rows[0].total),
        movimientosInventario: Number(movimientos.rows[0].total),
      },

      actividadReciente: actividad.rows,
    });
  } catch (error) {
    console.error("Error al consultar el Dashboard:", error);

    res.status(500).json({
      mensaje: "Error al obtener las estadísticas del Dashboard",
    });
  }
});

module.exports = router;
