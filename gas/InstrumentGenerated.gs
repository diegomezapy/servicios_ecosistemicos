// Generado automaticamente por scripts/generate_instrument_from_excel.py.
// Fuente: Excel operativo de servicios ecosistemicos, hoja Encuesta general.
var SE_GENERATED_INSTRUMENT_VERSION = '2026-04';
var SE_GENERATED_INSTRUMENT_FIELDS = [
  [
    "1. Datos generales y elegibilidad / 1.1 Datos mínimos",
    "fecha_relevamiento",
    "1.1.1 Fecha del relevamiento",
    "date",
    "SI",
    "",
    1
  ],
  [
    "1. Datos generales y elegibilidad / 1.1 Datos mínimos",
    "encuestador",
    "1.1.2 Persona encuestadora",
    "text",
    "SI",
    "",
    2
  ],
  [
    "1. Datos generales y elegibilidad / 1.1 Datos mínimos",
    "comunidad_indigena",
    "1.1.3 Comunidad indígena",
    "radio",
    "SI",
    "comunidad_indigena",
    3
  ],
  [
    "1. Datos generales y elegibilidad / 1.1 Datos de ficha",
    "comunidad_indigena_otro",
    "1.2.1 Otra comunidad indígena (especificar)",
    "text",
    "NO",
    "",
    4
  ],
  [
    "1. Datos generales y elegibilidad / 1.1 Datos mínimos",
    "nombre_representante",
    "1.1.4 Nombre de la persona que responde",
    "text",
    "SI",
    "",
    5
  ],
  [
    "1. Datos generales y elegibilidad / 1.1 Datos mínimos",
    "reside_desde",
    "1.1.5 ¿La persona que responde vive en esta vivienda desde hace 12 meses o más?",
    "radio",
    "SI",
    "tiempo_residencia_hogar",
    6
  ],
  [
    "1. Datos generales y elegibilidad / 1.2 Mapa de ubicación de la ficha",
    "latitud",
    "1.3.1 Latitud de la ficha",
    "number",
    "NO",
    "",
    7
  ],
  [
    "1. Datos generales y elegibilidad / 1.2 Mapa de ubicación de la ficha",
    "longitud",
    "1.3.2 Longitud de la ficha",
    "number",
    "NO",
    "",
    8
  ],
  [
    "1. Datos generales y elegibilidad / 1.2 Mapa de ubicación de la ficha",
    "foto_ficha",
    "1.3.3 Foto de la finca o vivienda",
    "photo",
    "NO",
    "",
    9
  ],
  [
    "2. Datos generales del hogar / 2.1 Vivienda y servicios básicos",
    "tipo_vivienda",
    "2.1.1 Tipo de vivienda",
    "radio",
    "NO",
    "tipo_vivienda",
    10
  ],
  [
    "2. Datos generales del hogar / 2.1 Vivienda y servicios básicos",
    "tipo_vivienda_otro",
    "2.1.2 Otro tipo de vivienda (especificar)",
    "text",
    "NO",
    "",
    11
  ],
  [
    "2. Datos generales del hogar / 2.1 Vivienda y servicios básicos",
    "cantidad_piezas_hogar",
    "2.1.3 Cantidad de piezas de uso exclusivo del hogar",
    "number",
    "NO",
    "",
    12
  ],
  [
    "2. Datos generales del hogar / 2.1 Vivienda y servicios básicos",
    "cantidad_dormitorios",
    "2.1.4 Cantidad de piezas usadas como dormitorio",
    "number",
    "NO",
    "",
    13
  ],
  [
    "2. Datos generales del hogar / 2.1 Vivienda y servicios básicos",
    "material_pared",
    "2.1.5 Material principal de las paredes",
    "radio",
    "NO",
    "material_pared",
    14
  ],
  [
    "2. Datos generales del hogar / 2.1 Vivienda y servicios básicos",
    "material_pared_otro",
    "2.1.6 Otro material principal de paredes (especificar)",
    "text",
    "NO",
    "",
    15
  ],
  [
    "2. Datos generales del hogar / 2.1 Vivienda y servicios básicos",
    "material_piso",
    "2.1.7 Material principal del piso",
    "radio",
    "NO",
    "material_piso",
    16
  ],
  [
    "2. Datos generales del hogar / 2.1 Vivienda y servicios básicos",
    "material_piso_otro",
    "2.1.8 Otro material principal del piso (especificar)",
    "text",
    "NO",
    "",
    17
  ],
  [
    "2. Datos generales del hogar / 2.1 Vivienda y servicios básicos",
    "material_techo",
    "2.1.9 Material principal del techo",
    "radio",
    "NO",
    "material_techo",
    18
  ],
  [
    "2. Datos generales del hogar / 2.1 Vivienda y servicios básicos",
    "material_techo_otro",
    "2.1.10 Otro material principal del techo (especificar)",
    "text",
    "NO",
    "",
    19
  ],
  [
    "2. Datos generales del hogar / 2.1 Vivienda y servicios básicos",
    "disponibilidad_luz_electrica",
    "2.1.11 Disponibilidad de luz eléctrica",
    "radio",
    "NO",
    "disponibilidad_luz_electrica",
    20
  ],
  [
    "2. Datos generales del hogar / 2.1 Vivienda y servicios básicos",
    "disponibilidad_luz_electrica_otro",
    "2.1.12 Otro sistema de luz eléctrica (especificar)",
    "text",
    "NO",
    "",
    21
  ],
  [
    "2. Datos generales del hogar / 2.1 Vivienda y servicios básicos",
    "cuenta_bano",
    "2.1.13 Cuenta con baño",
    "radio",
    "NO",
    "si_no",
    22
  ],
  [
    "2. Datos generales del hogar / 2.1 Vivienda y servicios básicos",
    "tipo_desague",
    "2.1.14 Tipo de desagüe sanitario",
    "radio",
    "NO",
    "tipo_desague",
    23
  ],
  [
    "2. Datos generales del hogar / 2.1 Vivienda y servicios básicos",
    "tipo_desague_otro",
    "2.1.15 Otro tipo de desagüe sanitario (especificar)",
    "text",
    "NO",
    "",
    24
  ],
  [
    "3. Alimentos, cocción y medicina / 3.1 Alimentos diarios",
    "fuente_alimentos",
    "3.1.1 ¿De qué forma consigue sus alimentos diarios?",
    "ranked_multiselect",
    "SI",
    "fuente_alimentos",
    25
  ],
  [
    "3. Alimentos, cocción y medicina / 3.1 Alimentos diarios",
    "fuente_alimentos_otro",
    "3.1.2 Otro origen de alimentos (especificar)",
    "text",
    "NO",
    "",
    26
  ],
  [
    "3. Alimentos, cocción y medicina / 3.1 Alimentos diarios",
    "lugar_obtencion_alimentos",
    "3.1.3 ¿Dónde consigue los alimentos que no produce en su hogar?",
    "ranked_multiselect",
    "NO",
    "lugar_recursos",
    27
  ],
  [
    "3. Alimentos, cocción y medicina / 3.1 Alimentos diarios",
    "lugar_obtencion_alimentos_otro",
    "3.1.4 Otro lugar de obtención de alimentos (especificar)",
    "text",
    "NO",
    "",
    28
  ],
  [
    "3. Alimentos, cocción y medicina / 3.1 Alimentos diarios",
    "alimentos_entorno_detalle",
    "3.1.5 ¿Qué alimentos obtiene del entorno?",
    "textarea",
    "NO",
    "",
    29
  ],
  [
    "3. Alimentos, cocción y medicina / 3.1 Alimentos diarios",
    "frecuencia_alimentos_entorno",
    "3.1.6 ¿Cada cuánto obtiene esos alimentos del entorno?",
    "radio",
    "NO",
    "frecuencia_simple",
    30
  ],
  [
    "3. Alimentos, cocción y medicina / 3.1 Alimentos diarios",
    "cambio_alimentos_entorno",
    "3.1.7 En el último año, ¿cambió la disponibilidad de esos alimentos?",
    "radio",
    "NO",
    "cambio_disponibilidad",
    31
  ],
  [
    "3. Alimentos, cocción y medicina / 3.2 Cocción de alimentos",
    "metodo_coccion",
    "3.2.1 Métodos de cocción de alimentos en orden de uso",
    "ranked_multiselect",
    "NO",
    "metodo_coccion",
    32
  ],
  [
    "3. Alimentos, cocción y medicina / 3.2 Cocción de alimentos",
    "metodo_coccion_otro",
    "3.2.2 Otro método de cocción (especificar)",
    "text",
    "NO",
    "",
    33
  ],
  [
    "3. Alimentos, cocción y medicina / 3.2 Cocción de alimentos",
    "lugar_obtencion_madera_coccion",
    "3.2.3 ¿Dónde consigue la leña o el carbón para cocinar?",
    "ranked_multiselect",
    "NO",
    "lugar_recursos",
    34
  ],
  [
    "3. Alimentos, cocción y medicina / 3.2 Cocción de alimentos",
    "frecuencia_madera_coccion",
    "3.2.4 ¿Cada cuánto consigue leña o carbón?",
    "radio",
    "NO",
    "frecuencia_simple",
    35
  ],
  [
    "3. Alimentos, cocción y medicina / 3.2 Cocción de alimentos",
    "cambio_madera_coccion",
    "3.2.5 En el último año, ¿cambió la disponibilidad de leña o carbón?",
    "radio",
    "NO",
    "cambio_disponibilidad",
    36
  ],
  [
    "3. Alimentos, cocción y medicina / 3.3 Medicamentos y medicina natural",
    "medio_obtencion_medicina",
    "3.3.1 Medios de obtención de medicamentos o medicina",
    "multiselect",
    "NO",
    "medicina_medicamentos",
    37
  ],
  [
    "3. Alimentos, cocción y medicina / 3.3 Medicamentos y medicina natural",
    "medio_obtencion_medicina_otro",
    "3.3.2 Otro medio de obtención de medicamentos o medicina (especificar)",
    "text",
    "NO",
    "",
    38
  ],
  [
    "3. Alimentos, cocción y medicina / 3.3 Medicamentos y medicina natural",
    "medicina_natural_detalle",
    "3.3.3 ¿Qué medicina natural recolecta?",
    "textarea",
    "NO",
    "",
    39
  ],
  [
    "3. Alimentos, cocción y medicina / 3.3 Medicamentos y medicina natural",
    "lugar_medicina_natural",
    "3.3.4 ¿Dónde recolecta la medicina natural?",
    "ranked_multiselect",
    "NO",
    "lugar_recursos",
    40
  ],
  [
    "3. Alimentos, cocción y medicina / 3.3 Medicamentos y medicina natural",
    "frecuencia_medicina_natural",
    "3.3.5 ¿Cada cuánto recolecta medicina natural?",
    "radio",
    "NO",
    "frecuencia_simple",
    41
  ],
  [
    "3. Alimentos, cocción y medicina / 3.3 Medicamentos y medicina natural",
    "cambio_medicina_natural",
    "3.3.6 En el último año, ¿cambió la disponibilidad de medicina natural?",
    "radio",
    "NO",
    "cambio_disponibilidad",
    42
  ],
  [
    "4. Recursos del entorno / 4.1 Agua natural",
    "usa_agua_natural",
    "4.1.1 ¿Usa agua de fuentes naturales?",
    "radio",
    "NO",
    "si_no",
    43
  ],
  [
    "4. Recursos del entorno / 4.1 Agua natural",
    "fuente_agua_natural",
    "4.1.2 Tipo de fuente natural de agua utilizada",
    "multiselect",
    "NO",
    "fuente_agua_natural",
    44
  ],
  [
    "4. Recursos del entorno / 4.1 Agua natural",
    "fuente_agua_natural_otro",
    "4.1.3 Otro tipo de fuente natural de agua (especificar)",
    "text",
    "NO",
    "",
    45
  ],
  [
    "4. Recursos del entorno / 4.1 Agua natural",
    "uso_agua_natural",
    "4.1.4 ¿Para qué utiliza el agua de la fuente natural?",
    "multiselect",
    "NO",
    "uso_agua_natural",
    46
  ],
  [
    "4. Recursos del entorno / 4.1 Agua natural",
    "frecuencia_agua",
    "4.1.5 Frecuencia de acceso al agua natural",
    "radio",
    "NO",
    "frecuencia_simple",
    47
  ],
  [
    "4. Recursos del entorno / 4.1 Agua natural",
    "tiempo_agua_natural",
    "4.1.6 Tiempo diario dedicado a obtener agua natural",
    "text",
    "NO",
    "",
    48
  ],
  [
    "4. Recursos del entorno / 4.1 Agua natural",
    "cantidad_agua_natural_litros",
    "4.1.7 Cantidad diaria de agua natural utilizada (litros)",
    "number",
    "NO",
    "",
    49
  ],
  [
    "4. Recursos del entorno / 4.1 Agua natural",
    "meses_acceso_agua_natural",
    "4.1.8 Meses de acceso a la fuente de agua natural",
    "multiselect",
    "NO",
    "meses",
    50
  ],
  [
    "4. Recursos del entorno / 4.1 Agua natural",
    "agua_natural_suficiente",
    "4.1.9 La cantidad disponible es suficiente",
    "radio",
    "NO",
    "si_no",
    51
  ],
  [
    "4. Recursos del entorno / 4.1 Agua natural",
    "cambios_agua",
    "4.1.10 En el último año, ¿cambió la disponibilidad de agua natural?",
    "radio",
    "NO",
    "cambio_disponibilidad",
    52
  ],
  [
    "4. Recursos del entorno / 4.2 Materiales naturales de vivienda",
    "origen_material_vivienda",
    "4.2.1 ¿Dónde consiguió los materiales naturales o reutilizados de pared o techo?",
    "ranked_multiselect",
    "NO",
    "lugar_recursos",
    53
  ],
  [
    "4. Recursos del entorno / 4.2 Materiales naturales de vivienda",
    "detalle_material_vivienda",
    "4.2.2 ¿Qué material natural o reutilizado consiguió?",
    "textarea",
    "NO",
    "",
    54
  ],
  [
    "4. Recursos del entorno / 4.2 Materiales naturales de vivienda",
    "cambio_material_vivienda",
    "4.2.3 En el último año, ¿cambió la disponibilidad de esos materiales?",
    "radio",
    "NO",
    "cambio_disponibilidad",
    55
  ],
  [
    "4. Recursos del entorno / 4.3 Otros recursos y productos para trabajar",
    "usa_recursos_fuera_comunidad",
    "4.3.1 ¿Obtiene recursos naturales en otra comunidad o en estancias cercanas?",
    "radio",
    "NO",
    "si_no",
    56
  ],
  [
    "4. Recursos del entorno / 4.3 Otros recursos y productos para trabajar",
    "lugares_recursos_fuera_comunidad",
    "4.3.2 ¿En qué lugares obtiene esos recursos?",
    "ranked_multiselect",
    "NO",
    "lugar_recursos",
    57
  ],
  [
    "4. Recursos del entorno / 4.3 Otros recursos y productos para trabajar",
    "detalle_recursos_fuera_comunidad",
    "4.3.3 ¿Qué recursos obtiene fuera de su comunidad o en estancias?",
    "textarea",
    "NO",
    "",
    58
  ],
  [
    "4. Recursos del entorno / 4.3 Otros recursos y productos para trabajar",
    "productos_para_trabajar",
    "4.3.4 ¿Obtiene del entorno algún material o producto para trabajar o producir?",
    "multiselect",
    "NO",
    "productos_trabajo",
    59
  ],
  [
    "4. Recursos del entorno / 4.3 Otros recursos y productos para trabajar",
    "productos_para_trabajar_otro",
    "4.3.5 Otro producto o material para trabajar (especificar)",
    "text",
    "NO",
    "",
    60
  ],
  [
    "4. Recursos del entorno / 4.3 Otros recursos y productos para trabajar",
    "lugar_productos_para_trabajar",
    "4.3.6 ¿Dónde obtiene esos productos o materiales?",
    "ranked_multiselect",
    "NO",
    "lugar_recursos",
    61
  ],
  [
    "4. Recursos del entorno / 4.3 Otros recursos y productos para trabajar",
    "frecuencia_productos_para_trabajar",
    "4.3.7 ¿Cada cuánto obtiene esos productos o materiales?",
    "radio",
    "NO",
    "frecuencia_simple",
    62
  ],
  [
    "4. Recursos del entorno / 4.3 Otros recursos y productos para trabajar",
    "cambio_productos_para_trabajar",
    "4.3.8 En el último año, ¿cambió la disponibilidad de esos productos o materiales?",
    "radio",
    "NO",
    "cambio_disponibilidad",
    63
  ]
];
