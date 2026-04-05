import pandas as pd
import logging
from sqlalchemy import create_engine, text
import unidecode
import re

# ========================
# ⚙️ CONFIGURACIÓN
# ========================
DB_URL = "postgresql+psycopg2://postgres:1234@localhost:5432/LatitudCero"
FILE = "Plantilla_Catalogos_Activos_Tecnologicos.xlsx"

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s"
)

engine = create_engine(DB_URL, future=True)

# ========================
# 🧼 LIMPIEZA
# ========================
def clean(df: pd.DataFrame) -> pd.DataFrame:
    # 1. Normalizar nombres de columnas
    cols = df.columns
    # Convertir a minúsculas, quitar acentos
    cols = cols.map(lambda x: unidecode.unidecode(x)).str.lower()
    # Espacios a guión bajo
    cols = cols.str.replace(' ', '_')
    # Eliminar asteriscos
    cols = cols.str.replace('*', '', regex=False)
    # Eliminar paréntesis y su contenido (ej: (true/false))
    cols = cols.str.replace(r'\(.*?\)', '', regex=True)
    # Eliminar guiones bajos duplicados
    cols = cols.str.replace('_+', '_', regex=True)
    # Quitar guiones bajos al inicio o final
    cols = cols.str.strip('_')
    df.columns = cols

    # 2. Renombrar columnas específicas para que coincidan con las consultas SQL
    rename_map = {
        'activo': 'activo',                # ya normalizado
        'activo_true_false': 'activo',     # por si quedó así
        'categoria_nombre': 'categoria_nombre',
        'tipo_nombre': 'tipo_nombre',
        'marca_nombre': 'marca_nombre',
        'nombre_modelo': 'nombre_modelo',
        'razon_social': 'razon_social',
        'proveedor_razon_social': 'proveedor_razon_social',
        'estado': 'estado',
        'condicion': 'condicion',
        'ubicacion': 'ubicacion',
        'observación': 'observacion',
        'caracteristicas': 'caracteristicas',
        'numero_serie': 'numero_serie',
        'codigo_interno': 'codigo_interno',
        'descripcion': 'descripcion'
    }
    # Aplicar renombrado solo si la columna existe
    for old, new in rename_map.items():
        if old in df.columns and old != new:
            df.rename(columns={old: new}, inplace=True)

    # 3. Limpiar datos
    df = df.fillna("")
    for c in df.columns:
        if df[c].dtype == "object":
            df[c] = df[c].astype(str).str.strip()
    # Eliminar filas completamente vacías
    df = df.replace(r'^\s*$', '', regex=True)
    df = df.dropna(how='all')
    return df

def read_sheet(name):
    logging.info(f"Leyendo hoja: {name}")
    # Usamos header=1 porque los títulos están en la segunda fila (índice 1)
    df = pd.read_excel(FILE, sheet_name=name, header=1)
    return clean(df)

# ========================
# 📥 LECTURA DE HOJAS
# ========================
categoria = read_sheet("CATEGORIA")
tipo = read_sheet("TIPO")
marca = read_sheet("MARCA")
modelo = read_sheet("MODELO")
proveedor = read_sheet("PROVEEDOR")
condicion = read_sheet("CONDICION")
activo = read_sheet("ACTIVO")

# Debug: mostrar nombres de columnas después de limpieza
print("Columnas en categoria:", categoria.columns.tolist())
print("Columnas en tipo:", tipo.columns.tolist())
print("Columnas en marca:", marca.columns.tolist())
print("Columnas en modelo:", modelo.columns.tolist())
print("Columnas en proveedor:", proveedor.columns.tolist())
print("Columnas en condicion:", condicion.columns.tolist())
print("Columnas en activo:", activo.columns.tolist())

# ========================
# 🚧 SUBIR A STAGING (reemplaza)
# ========================
def to_staging(df, name):
    logging.info(f"Subiendo staging: {name}")
    df.to_sql(name, engine, if_exists="replace", index=False)

with engine.begin() as conn:
    # Staging
    to_staging(categoria, "stg_categoria")
    to_staging(tipo, "stg_tipo")
    to_staging(marca, "stg_marca")
    to_staging(modelo, "stg_modelo")
    to_staging(proveedor, "stg_proveedor")
    to_staging(condicion, "stg_condicion")
    to_staging(activo, "stg_activo")

    # ========================
    # 📦 CARGA DE DIMENSIONES (idempotente)
    # ========================

    # 1. Categoría
    logging.info("Cargando activos.at_categoria_activo...")
    conn.execute(text("""
        INSERT INTO activos.at_categoria_activo (id, nombre, descripcion, activo, created_at)
        SELECT gen_random_uuid(), nombre, descripcion, activo::boolean, now()
        FROM stg_categoria
        WHERE nombre <> ''
        ON CONFLICT (lower(nombre)) DO NOTHING;
    """))

    # 2. Marca
    logging.info("Cargando activos.at_marca...")
    conn.execute(text("""
        INSERT INTO activos.at_marca (id, nombre, activo, created_at)
        SELECT gen_random_uuid(), nombre, activo::boolean, now()
        FROM stg_marca
        WHERE nombre <> ''
        ON CONFLICT (lower(nombre)) DO NOTHING;
    """))

    # 3. Proveedor
    logging.info("Cargando activos.at_proveedor...")
    conn.execute(text("""
        INSERT INTO activos.at_proveedor (id, ruc, razon_social, contacto, email, telefono, activo, created_at)
        SELECT gen_random_uuid(), 
               NULLIF(ruc, '') AS ruc,
               razon_social,
               NULLIF(contacto, '') AS contacto,
               NULLIF(email, '') AS email,
               NULLIF(telefono, '') AS telefono,
               activo::boolean,
               now()
        FROM stg_proveedor
        WHERE razon_social <> ''
        ON CONFLICT (ruc) WHERE ruc IS NOT NULL DO NOTHING;
    """))

    # 4. Tipo (depende de categoría)
    logging.info("Cargando activos.at_tipo_activo...")
    conn.execute(text("""
        INSERT INTO activos.at_tipo_activo (id, categoria_id, nombre, activo, created_at)
        SELECT gen_random_uuid(), c.id, t.tipo_nombre, t.activo::boolean, now()
        FROM stg_tipo t
        JOIN activos.at_categoria_activo c ON t.categoria_nombre = c.nombre
        WHERE t.tipo_nombre <> ''
        ON CONFLICT (categoria_id, lower(tipo_nombre)) DO NOTHING;
    """))

    # 5. Modelo (depende de marca, opcional categoría/tipo)
    logging.info("Cargando activos.at_modelo...")
    conn.execute(text("""
        INSERT INTO activos.at_modelo (id, marca_id, categoria_id, tipo_id, nombre, descripcion, activo, created_at)
        SELECT gen_random_uuid(), 
               m.id,
               c.id,
               t.id,
               m2.nombre_modelo,
               NULLIF(m2.descripcion, ''),
               m2.activo::boolean,
               now()
        FROM stg_modelo m2
        JOIN activos.at_marca m ON m2.marca_nombre = m.nombre
        LEFT JOIN activos.at_categoria_activo c ON m2.categoria_nombre = c.nombre
        LEFT JOIN activos.at_tipo_activo t ON t.categoria_id = c.id AND m2.tipo_nombre = t.nombre
        WHERE m2.nombre_modelo <> ''
        ON CONFLICT (marca_id, lower(nombre_modelo)) DO NOTHING;
    """))

    # 6. Estados (extraer únicos de ACTIVO)
    logging.info("Cargando activos.at_estado_activo desde stg_activo...")
    conn.execute(text("""
        INSERT INTO activos.at_estado_activo (id, codigo, nombre, descripcion, activo)
        SELECT gen_random_uuid(), estado, estado, NULL, true
        FROM (SELECT DISTINCT estado FROM stg_activo WHERE estado <> '') tmp
        WHERE NOT EXISTS (SELECT 1 FROM activos.at_estado_activo e WHERE e.codigo = tmp.estado);
    """))

    # 7. Ubicaciones (extraer únicos de ACTIVO)
    logging.info("Cargando activos.at_ubicacion desde stg_activo...")
    conn.execute(text("""
        INSERT INTO activos.at_ubicacion (id, nombre, codigo, descripcion, activo, created_at)
        SELECT gen_random_uuid(), ubicacion, ubicacion, NULL, true, now()
        FROM (SELECT DISTINCT ubicacion FROM stg_activo WHERE ubicacion <> '') tmp
        WHERE NOT EXISTS (SELECT 1 FROM activos.at_ubicacion u WHERE u.nombre = tmp.ubicacion);
    """))

    # ========================
    # 🔍 VALIDACIÓN DE REFERENCIAS (opcional)
    # ========================
    def check_missing(conn):
        q = """
        SELECT 'categoria' as dim, a.categoria_nombre as valor
        FROM stg_activo a
        LEFT JOIN activos.at_categoria_activo c ON a.categoria_nombre = c.nombre
        WHERE c.id IS NULL AND a.categoria_nombre <> ''
        UNION ALL
        SELECT 'tipo', a.tipo_nombre
        FROM stg_activo a
        LEFT JOIN activos.at_tipo_activo t ON a.tipo_nombre = t.nombre
        WHERE t.id IS NULL AND a.tipo_nombre <> ''
        UNION ALL
        SELECT 'marca', a.marca_nombre
        FROM stg_activo a
        LEFT JOIN activos.at_marca m ON a.marca_nombre = m.nombre
        WHERE m.id IS NULL AND a.marca_nombre <> ''
        UNION ALL
        SELECT 'modelo', a.modelo_nombre
        FROM stg_activo a
        LEFT JOIN activos.at_modelo mo ON a.modelo_nombre = mo.nombre
        WHERE mo.id IS NULL AND a.modelo_nombre <> ''
        UNION ALL
        SELECT 'estado', a.estado
        FROM stg_activo a
        LEFT JOIN activos.at_estado_activo e ON a.estado = e.codigo
        WHERE e.id IS NULL AND a.estado <> ''
        UNION ALL
        SELECT 'ubicacion', a.ubicacion
        FROM stg_activo a
        LEFT JOIN activos.at_ubicacion u ON a.ubicacion = u.nombre
        WHERE u.id IS NULL AND a.ubicacion <> ''
        UNION ALL
        SELECT 'proveedor', a.proveedor_razon_social
        FROM stg_activo a
        LEFT JOIN activos.at_proveedor p ON a.proveedor_razon_social = p.razon_social
        WHERE p.id IS NULL AND a.proveedor_razon_social <> ''
        LIMIT 20;
        """
        rows = conn.execute(text(q)).fetchall()
        if rows:
            logging.warning("Existen valores sin match en las dimensiones (muestra):")
            for r in rows:
                logging.warning(f"  {r[0]}: '{r[1]}'")

    logging.info("Verificando integridad referencial antes de cargar hecho...")
    check_missing(conn)

    # ========================
    # 🚀 CARGA DE HECHOS (at_activo)
    # ========================
    logging.info("Cargando activos.at_activo...")
    conn.execute(text("TRUNCATE TABLE activos.at_activo;"))  # Carga completa

    # Se asume que existe un proveedor por defecto 'PROVEEDOR VARIOS' para los que falten
    conn.execute(text("""
        INSERT INTO activos.at_activo (
            id, codigo_interno, numero_serie,
            categoria_id, tipo_id, marca_id, modelo_id,
            estado_id, ubicacion_actual_id,
            proveedor_id,
            observacion,
            activo_logico, created_at
        )
        SELECT gen_random_uuid(),
               a.codigo_interno,
               NULLIF(a.numero_serie, ''),
               c.id,
               t.id,
               m.id,
               mo.id,
               e.id,
               u.id,
               COALESCE(p.id, (SELECT id FROM activos.at_proveedor WHERE razon_social = 'PROVEEDOR VARIOS' LIMIT 1)),
               CONCAT_WS(' - ', NULLIF(a.caracteristicas, ''), NULLIF(a.observacion, '')),
               true,
               now()
        FROM stg_activo a
        LEFT JOIN activos.at_categoria_activo c ON a.categoria_nombre = c.nombre
        LEFT JOIN activos.at_tipo_activo t ON t.categoria_id = c.id AND a.tipo_nombre = t.nombre
        LEFT JOIN activos.at_marca m ON a.marca_nombre = m.nombre
        LEFT JOIN activos.at_modelo mo ON mo.marca_id = m.id AND a.modelo_nombre = mo.nombre
        LEFT JOIN activos.at_estado_activo e ON a.estado = e.codigo
        LEFT JOIN activos.at_ubicacion u ON a.ubicacion = u.nombre
        LEFT JOIN activos.at_proveedor p ON a.proveedor_razon_social = p.razon_social
        WHERE a.codigo_interno <> '';
    """))

    logging.info("✅ ETL completado correctamente")