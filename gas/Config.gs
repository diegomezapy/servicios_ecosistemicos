var SE_CONFIG = {
  APP_NAME: 'Servicios Ecosistemicos',
  APP_VERSION: '0.3.12',
  INSTRUMENT_VERSION: '2026-03',
  SHEET_ID: '1nJjcwAm03VSkK-BDqVHBPyHTfM5vBNbHc7R5jfBp4L4',
  DRIVE_FOLDER_ID: '1faaB3oDY6Q3NTbN-5-0M_hlGOwRWS4Ow',
  SESSION_TTL_HOURS: 12,
  ADMIN_EMAIL: 'monitorimpactosocial@gmail.com',
  ADMIN_FIXED_PASSWORD_HASH: '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'
};

var SE_ADMIN_USERS = [
  'admin',
  'diego.meza',
  'monitorimpactosocial',
  'monitorimpactosocial@gmail.com',
  'osvaldo.gonzalez',
  'latiffi.chelala',
  'noelia.mendoza',
  'rafael.bobadilla'
];

var SE_SHEETS = {
  CONFIG: 'CONFIG',
  USUARIOS: 'USUARIOS',
  SESIONES: 'SESIONES',
  CATALOGOS: 'CATALOGOS',
  INSTRUMENTO: 'INSTRUMENTO',
  REGISTROS: 'REGISTROS',
  REFERENCIA_2025: 'REFERENCIA_2025',
  RESUMEN_REFERENCIA_2025: 'RESUMEN_REFERENCIA_2025',
  RESPUESTAS: 'RESPUESTAS_LARGAS',
  LOG: 'LOG',
  ERRORES: 'ERRORES',
  VERSIONES: 'VERSIONES'
};

var SE_HEADERS = {
  CONFIG: ['parametro', 'valor', 'descripcion', 'activo'],
  USUARIOS: ['usuario', 'password_hash', 'nombre', 'correo', 'rol', 'activo', 'fecha_creacion', 'ultimo_acceso', 'observacion'],
  SESIONES: ['token', 'usuario', 'nombre', 'correo', 'rol', 'fecha_login', 'fecha_expira', 'activo'],
  CATALOGOS: ['catalogo', 'valor', 'etiqueta', 'orden', 'activo'],
  INSTRUMENTO: ['version', 'seccion', 'campo', 'etiqueta', 'tipo', 'obligatorio', 'catalogo', 'orden', 'activo'],
  REGISTROS: [
    'id_registro', 'local_id', 'fecha_creacion', 'fecha_relevamiento', 'usuario_carga',
    'nombre_usuario', 'rol_usuario', 'estado', 'origen', 'sync_status', 'app_version',
    'instrument_version', 'comunidad_indigena', 'comunidad_indigena_otro', 'pueblo',
    'distrito', 'distrito_otro', 'lider_comunitario', 'nombre_representante',
    'reside_desde', 'comunidades_frecuenta', 'latitud', 'longitud', 'precision_gps',
    'foto_ficha_url', 'foto_ficha_file_id', 'payload_json', 'calidad_flags_json'
  ],
  RESPUESTAS: ['id_registro', 'local_id', 'fecha_creacion', 'usuario_carga', 'instrument_version', 'seccion', 'campo', 'etiqueta', 'valor'],
  REFERENCIA_2025: [
    'id_historico', 'source_row_excel', 'object_id', 'fecha_creacion',
    'comunidad_indigena', 'nombre_representante', 'reside_desde',
    'comunidades_frecuenta', 'longitud_x', 'latitud_y',
    'tipo_vivienda_codigo', 'fuente_alimentos', 'lugar_obtencion_alimentos',
    'fuente_agua_hogar_codigo', 'agua_24_horas_codigo',
    'usa_agua_natural_codigo', 'uso_madera_natural_codigo',
    'pesca_codigo', 'caza_codigo', 'recoleccion_alimentos_codigo',
    'artesania_codigo', 'recoleccion_miel_codigo'
  ],
  RESUMEN_REFERENCIA_2025: ['comunidad_indigena', 'registros_historicos'],
  LOG: ['fecha_hora', 'evento', 'usuario', 'rol', 'id_registro', 'modulo', 'detalle', 'app_version'],
  ERRORES: ['fecha_hora', 'usuario', 'modulo', 'accion', 'mensaje_usuario', 'detalle_tecnico', 'payload_json', 'app_version'],
  VERSIONES: ['fecha_hora', 'version', 'instrument_version', 'descripcion', 'usuario']
};
