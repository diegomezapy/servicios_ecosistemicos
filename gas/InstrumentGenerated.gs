// Generado automaticamente por scripts/generate_instrument_from_excel.py.
// Fuente: Excel operativo de servicios ecosistemicos, hoja Encuesta general.
var SE_GENERATED_INSTRUMENT_VERSION = '2026-03';
var SE_GENERATED_INSTRUMENT_FIELDS = [
  [
    "1. Identificación de la ficha / 1.1 Datos de ficha",
    "fecha_relevamiento",
    "1.1.1 Fecha del relevamiento",
    "date",
    "SI",
    "",
    1
  ],
  [
    "1. Identificación de la ficha / 1.1 Datos de ficha",
    "encuestador",
    "1.1.2 Persona encuestadora",
    "text",
    "SI",
    "",
    2
  ],
  [
    "1. Identificación de la ficha / 1.1 Datos de ficha",
    "comunidad_indigena",
    "1.1.3 Comunidad indígena",
    "radio",
    "SI",
    "comunidad_indigena",
    3
  ],
  [
    "1. Identificación de la ficha / 1.1 Datos de ficha",
    "comunidad_indigena_otro",
    "1.1.4 Otra comunidad indígena (especificar)",
    "text",
    "NO",
    "",
    4
  ],
  [
    "1. Identificación de la ficha / 1.1 Datos de ficha",
    "nombre_representante",
    "1.1.5 Nombre del representante de la familia",
    "text",
    "SI",
    "",
    5
  ],
  [
    "1. Identificación de la ficha / 1.1 Datos de ficha",
    "reside_desde",
    "1.1.6 Reside en el asentamiento de la comunidad desde",
    "text",
    "NO",
    "",
    6
  ],
  [
    "1. Identificación de la ficha / 1.1 Datos de ficha",
    "comunidades_frecuenta",
    "1.1.7 Otra comunidad que frecuenta",
    "multiselect",
    "NO",
    "comunidad_indigena",
    7
  ],
  [
    "1. Identificación de la ficha / 1.1 Datos de ficha",
    "comunidades_frecuenta_otro",
    "1.1.8 Otra comunidad que frecuenta (especificar)",
    "text",
    "NO",
    "",
    8
  ],
  [
    "1. Identificación de la ficha / 1.2 Mapa de ubicación de la ficha",
    "latitud",
    "1.2.1 Latitud de la ficha",
    "number",
    "NO",
    "",
    9
  ],
  [
    "1. Identificación de la ficha / 1.2 Mapa de ubicación de la ficha",
    "longitud",
    "1.2.2 Longitud de la ficha",
    "number",
    "NO",
    "",
    10
  ],
  [
    "1. Identificación de la ficha / 1.2 Mapa de ubicación de la ficha",
    "foto_ficha",
    "1.2.3 Foto de la ficha",
    "photo",
    "NO",
    "",
    11
  ],
  [
    "2. Alimentación, cocción y medicamentos / 2.1 Fuentes y prioridad de alimentos",
    "fuente_alimentos",
    "2.1.1 Fuentes de alimentos en orden de importancia",
    "ranked_multiselect",
    "SI",
    "fuente_alimentos",
    12
  ],
  [
    "2. Alimentación, cocción y medicamentos / 2.1 Fuentes y prioridad de alimentos",
    "fuente_alimentos_otro",
    "2.1.2 Otro - fuente de alimento",
    "text",
    "NO",
    "",
    13
  ],
  [
    "2. Alimentación, cocción y medicamentos / 2.2 Lugar y prioridad de obtención de alimentos",
    "lugar_obtencion_alimentos",
    "2.2.1 Lugar de obtención de alimentos en orden de importancia",
    "ranked_multiselect",
    "NO",
    "lugar_obtencion_alimentos",
    14
  ],
  [
    "2. Alimentación, cocción y medicamentos / 2.2 Lugar y prioridad de obtención de alimentos",
    "lugar_obtencion_alimentos_otro",
    "2.2.2 Otro - lugar de obtención de alimentos",
    "text",
    "NO",
    "",
    15
  ],
  [
    "2. Alimentación, cocción y medicamentos / 2.3 Método y prioridad de cocción",
    "metodo_coccion",
    "2.3.1 Métodos de cocción de alimentos en orden de uso",
    "ranked_multiselect",
    "NO",
    "metodo_coccion",
    16
  ],
  [
    "2. Alimentación, cocción y medicamentos / 2.3 Método y prioridad de cocción",
    "metodo_coccion_otro",
    "2.3.2 Otro - método de cocción de alimentos",
    "text",
    "NO",
    "",
    17
  ],
  [
    "2. Alimentación, cocción y medicamentos / 2.4 Medicamentos y medicina",
    "medio_obtencion_medicina",
    "2.4.1 Medios de obtención de medicamentos o medicina",
    "multiselect",
    "NO",
    "medicina_medicamentos",
    18
  ],
  [
    "2. Alimentación, cocción y medicamentos / 2.4 Medicamentos y medicina",
    "medio_obtencion_medicina_otro",
    "2.4.2 Otros - medio de obtención de medicamentos o medicina",
    "text",
    "NO",
    "",
    19
  ],
  [
    "3. Conectividad y bienes del hogar / 3.1 Comunicación",
    "miembro_hogar_celular",
    "3.1.1 Miembro del hogar con celular",
    "radio",
    "NO",
    "si_no",
    20
  ],
  [
    "3. Conectividad y bienes del hogar / 3.1 Comunicación",
    "buena_senal",
    "3.1.2 Buena señal",
    "radio",
    "NO",
    "si_no",
    21
  ],
  [
    "3. Conectividad y bienes del hogar / 3.1 Comunicación",
    "compania_telefonica",
    "3.1.3 Compañía telefónica",
    "radio",
    "NO",
    "compania_telefonica",
    22
  ],
  [
    "3. Conectividad y bienes del hogar / 3.2 Bienes del hogar",
    "electrodomesticos_hogar",
    "3.2.1 Electrodomésticos con los que cuenta el hogar",
    "multiselect",
    "NO",
    "electrodomesticos",
    23
  ],
  [
    "3. Conectividad y bienes del hogar / 3.2 Bienes del hogar",
    "electrodomesticos_otro",
    "3.2.2 Otros - electrodomésticos",
    "text",
    "NO",
    "",
    24
  ],
  [
    "4. Vivienda y saneamiento / 4.1 Características de la vivienda",
    "tipo_vivienda",
    "4.1.1 Tipo de vivienda",
    "radio",
    "NO",
    "tipo_vivienda",
    25
  ],
  [
    "4. Vivienda y saneamiento / 4.1 Características de la vivienda",
    "material_pared",
    "4.1.2 Material principal de las paredes",
    "multiselect",
    "NO",
    "material_pared",
    26
  ],
  [
    "4. Vivienda y saneamiento / 4.1 Características de la vivienda",
    "material_piso",
    "4.1.3 Material principal del piso",
    "radio",
    "NO",
    "material_piso",
    27
  ],
  [
    "4. Vivienda y saneamiento / 4.1 Características de la vivienda",
    "material_techo",
    "4.1.4 Material principal del techo",
    "radio",
    "NO",
    "material_techo",
    28
  ],
  [
    "4. Vivienda y saneamiento / 4.1 Características de la vivienda",
    "disponibilidad_luz_electrica",
    "4.1.5 Disponibilidad de luz eléctrica",
    "radio",
    "NO",
    "disponibilidad_luz_electrica",
    29
  ],
  [
    "4. Vivienda y saneamiento / 4.1 Características de la vivienda",
    "tipo_desague",
    "4.1.6 Tipo de desagüe sanitario",
    "radio",
    "NO",
    "tipo_desague",
    30
  ],
  [
    "4. Vivienda y saneamiento / 4.1 Características de la vivienda",
    "tipo_vivienda_otro",
    "4.1.7 Otro - tipo de vivienda",
    "text",
    "NO",
    "",
    31
  ],
  [
    "4. Vivienda y saneamiento / 4.1 Características de la vivienda",
    "cantidad_piezas_hogar",
    "4.1.8 Cantidad de piezas de uso exclusivo del hogar",
    "number",
    "NO",
    "",
    32
  ],
  [
    "4. Vivienda y saneamiento / 4.1 Características de la vivienda",
    "cantidad_dormitorios",
    "4.1.9 Cantidad de piezas usadas como dormitorio",
    "number",
    "NO",
    "",
    33
  ],
  [
    "4. Vivienda y saneamiento / 4.1 Características de la vivienda",
    "material_pared_otro",
    "4.1.10 Otro - material principal de las paredes",
    "text",
    "NO",
    "",
    34
  ],
  [
    "4. Vivienda y saneamiento / 4.1 Características de la vivienda",
    "material_piso_otro",
    "4.1.11 Otro - material principal del piso",
    "text",
    "NO",
    "",
    35
  ],
  [
    "4. Vivienda y saneamiento / 4.1 Características de la vivienda",
    "material_techo_otro",
    "4.1.12 Otro - material principal del techo",
    "text",
    "NO",
    "",
    36
  ],
  [
    "4. Vivienda y saneamiento / 4.1 Características de la vivienda",
    "disponibilidad_luz_electrica_otro",
    "4.1.13 Otro - disponibilidad de luz eléctrica",
    "text",
    "NO",
    "",
    37
  ],
  [
    "4. Vivienda y saneamiento / 4.2 Saneamiento",
    "cuenta_bano",
    "4.2.1 Cuenta con baño",
    "radio",
    "NO",
    "si_no",
    38
  ],
  [
    "4. Vivienda y saneamiento / 4.2 Saneamiento",
    "tipo_desague_otro",
    "4.2.2 Otro - tipo de desagüe sanitario",
    "text",
    "NO",
    "",
    39
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.1 Agua del hogar y para beber",
    "fuente_agua_hogar",
    "5.1.1 Fuente principal de agua del hogar",
    "radio",
    "NO",
    "fuente_agua_hogar",
    40
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.1 Agua del hogar y para beber",
    "sistema_abastecimiento_agua_hogar",
    "5.1.2 Sistema de abastecimiento de agua del hogar",
    "radio",
    "NO",
    "sistema_abastecimiento_agua_hogar",
    41
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.1 Agua del hogar y para beber",
    "fuente_agua_beber",
    "5.1.3 Fuente principal de agua para beber",
    "radio",
    "NO",
    "fuente_agua_beber",
    42
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.1 Agua del hogar y para beber",
    "tipo_acceso_agua",
    "5.1.4 El agua que beben llega a través de",
    "radio",
    "NO",
    "tipo_acceso_agua",
    43
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.1 Agua del hogar y para beber",
    "agua_obtenida_de",
    "5.1.5 Agua obtenida de",
    "radio",
    "NO",
    "agua_obtenida_de",
    44
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.1 Agua del hogar y para beber",
    "fuente_agua_hogar_otro",
    "5.1.6 Otro - fuente principal de agua del hogar",
    "text",
    "NO",
    "",
    45
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.1 Agua del hogar y para beber",
    "agua_24_horas",
    "5.1.7 Disponibilidad de agua las 24 horas",
    "radio",
    "NO",
    "si_no",
    46
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.1 Agua del hogar y para beber",
    "sistema_abastecimiento_agua_hogar_otro",
    "5.1.8 Otro - sistema de abastecimiento de agua del hogar",
    "text",
    "NO",
    "",
    47
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.1 Agua del hogar y para beber",
    "fuente_agua_beber_otro",
    "5.1.9 Otro - fuente principal de agua para beber",
    "text",
    "NO",
    "",
    48
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.1 Agua del hogar y para beber",
    "tipo_acceso_agua_otro",
    "5.1.10 Otro - el agua que beben llega a través de",
    "text",
    "NO",
    "",
    49
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.1 Agua del hogar y para beber",
    "agua_obtenida_de_otro",
    "5.1.11 Otros - agua obtenida de",
    "text",
    "NO",
    "",
    50
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.2 Transporte y almacenamiento",
    "transporte_almacenamiento_agua",
    "5.2.1 Métodos de transporte y almacenamiento de agua",
    "multiselect",
    "NO",
    "transporte_almacenamiento_agua",
    51
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.2 Transporte y almacenamiento",
    "transporte_almacenamiento_agua_otro",
    "5.2.2 Otro - transporte y almacenamiento de agua",
    "text",
    "NO",
    "",
    52
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.2 Transporte y almacenamiento",
    "medio_transporte_agua",
    "5.2.3 Medio de transporte del agua",
    "radio",
    "NO",
    "medio_transporte_agua",
    53
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.3 Fuentes naturales de agua",
    "usa_agua_natural",
    "5.3.1 Uso de agua de fuentes naturales",
    "radio",
    "NO",
    "si_no",
    54
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.3 Fuentes naturales de agua",
    "fuente_agua_natural",
    "5.3.2 Tipo de fuente natural de agua utilizada",
    "multiselect",
    "NO",
    "fuente_agua_natural",
    55
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.3 Fuentes naturales de agua",
    "fuente_agua_natural_otro",
    "5.3.3 Otro - fuente natural de agua",
    "text",
    "NO",
    "",
    56
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.3 Fuentes naturales de agua",
    "uso_agua_natural",
    "5.3.4 Para qué utiliza el agua de la fuente natural",
    "multiselect",
    "NO",
    "uso_agua_natural",
    57
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.3 Fuentes naturales de agua",
    "frecuencia_agua",
    "5.3.5 Frecuencia de acceso al agua natural",
    "radio",
    "NO",
    "frecuencia_agua_natural",
    58
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.3 Fuentes naturales de agua",
    "tiempo_agua_natural",
    "5.3.6 Tiempo diario dedicado a obtener agua natural",
    "radio",
    "NO",
    "tiempo_agua_natural",
    59
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.3 Fuentes naturales de agua",
    "cantidad_agua_natural_litros",
    "5.3.7 Cantidad diaria de agua natural utilizada (litros)",
    "number",
    "NO",
    "",
    60
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.3 Fuentes naturales de agua",
    "meses_acceso_agua_natural",
    "5.3.8 Meses de acceso a la fuente de agua natural",
    "multiselect",
    "NO",
    "meses",
    61
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.3 Fuentes naturales de agua",
    "frecuencia_semanal_agua_natural",
    "5.3.9 Frecuencia semanal de acceso al recurso agua",
    "number",
    "NO",
    "",
    62
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.3 Fuentes naturales de agua",
    "agua_natural_suficiente",
    "5.3.10 La cantidad disponible es suficiente",
    "radio",
    "NO",
    "si_no",
    63
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.4 Cambios, riesgos y acceso externo",
    "cambios_agua",
    "5.4.1 Cambios percibidos en acceso/disponibilidad de agua",
    "radio",
    "NO",
    "cambio_agua",
    64
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.4 Cambios, riesgos y acceso externo",
    "atribucion_cambio_agua",
    "5.4.2 A qué atribuye el cambio en la disponibilidad de agua",
    "radio",
    "NO",
    "atribucion_cambio_agua",
    65
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.4 Cambios, riesgos y acceso externo",
    "atribucion_cambio_agua_otro",
    "5.4.3 Otro - atribución del cambio en la disponibilidad de agua",
    "text",
    "NO",
    "",
    66
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.1 Agua",
    "excel_88_acciones_en_caso_de_necesidad_de_agua",
    "5.5.1 Acciones en caso de necesidad de agua",
    "radio",
    "NO",
    "excel_col_88_opciones",
    67
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.1 Agua",
    "excel_89_riesgos_identificados_durante_el_acceso_al_ag",
    "5.5.2 Riesgos identificados durante el acceso al agua",
    "radio",
    "NO",
    "excel_col_89_opciones",
    68
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.1 Agua",
    "excel_90_descripcion_de_riesgos_si_respondio_si",
    "5.5.3 Descripción de riesgos (sí respondió \"Sí\")",
    "textarea",
    "NO",
    "",
    69
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.1 Agua",
    "excel_91_fuente_principal_del_recurso_utilizado",
    "5.5.4 Fuente principal del recurso utilizado",
    "radio",
    "NO",
    "excel_col_91_opciones",
    70
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.1 Agua",
    "excel_92_propiedades_vecinas_especificar",
    "5.5.5 Propiedades vecinas (especificar):",
    "text",
    "NO",
    "",
    71
  ],
  [
    "5. Agua del hogar y fuentes naturales / 5.1 Agua",
    "excel_93_motivo_del_acceso_a_lugares_fuera_de_su_comun",
    "5.5.6 Motivo del acceso a lugares fuera de su comunidad",
    "radio",
    "NO",
    "excel_col_93_opciones",
    72
  ],
  [
    "6. Madera de origen natural / 6.1 Uso y obtención",
    "usa_madera",
    "6.1.1 Uso de madera de origen natural",
    "radio",
    "NO",
    "si_no",
    73
  ],
  [
    "6. Madera de origen natural / 6.1 Uso y obtención",
    "metodo_madera",
    "6.1.2 Métodos que utiliza para obtener madera",
    "multiselect",
    "NO",
    "metodo_obtencion_madera",
    74
  ],
  [
    "6. Madera de origen natural / 6.1 Uso y obtención",
    "metodo_madera_otro",
    "6.1.3 Otro - métodos que utiliza para obtener la madera",
    "text",
    "NO",
    "",
    75
  ],
  [
    "6. Madera de origen natural / 6.1 Madera",
    "excel_95_lugar_de_obtencion_de_la_madera_de_origen_nat",
    "6.2.1 Lugar de obtención de la madera de origen natural",
    "radio",
    "NO",
    "excel_col_95_opciones",
    76
  ],
  [
    "6. Madera de origen natural / 6.1 Madera",
    "excel_96_otro_lugar_de_obtencion_de_la_madera_de_orige",
    "6.2.2 Otro - Lugar de obtención de la madera de origen natural",
    "text",
    "NO",
    "",
    77
  ],
  [
    "6. Madera de origen natural / 6.1 Madera",
    "excel_97_uso_que_le_da_a_la_madera_de_origen_natural",
    "6.2.3 Uso que le da a la madera de origen natural",
    "radio",
    "NO",
    "excel_col_97_opciones",
    78
  ],
  [
    "6. Madera de origen natural / 6.1 Madera",
    "excel_98_otro_uso_que_le_da_a_la_madera_de_origen_natu",
    "6.2.4 Otro - Uso que le da a la madera de origen natural",
    "text",
    "NO",
    "",
    79
  ],
  [
    "6. Madera de origen natural / 6.1 Madera",
    "excel_99_frecuencia_con_la_que_recolecta_o_compra_made",
    "6.2.5 Frecuencia con la que recolecta o compra madera",
    "radio",
    "NO",
    "excel_col_99_opciones",
    80
  ],
  [
    "6. Madera de origen natural / 6.1 Madera",
    "excel_100_tiempo_que_dedica_a_la_recoleccion_o_compra_",
    "6.2.6 Tiempo que dedica a la recolección o compra de madera",
    "radio",
    "NO",
    "excel_col_100_opciones",
    81
  ],
  [
    "6. Madera de origen natural / 6.1 Madera",
    "excel_105_cantidad_de_madera_que_utiliza",
    "6.2.7 Cantidad de madera que utiliza",
    "number",
    "NO",
    "",
    82
  ],
  [
    "6. Madera de origen natural / 6.1 Madera",
    "excel_106_meses_del_ano_en_que_accede_a_esta_fuente",
    "6.2.8 Meses del año en que accede a esta fuente",
    "multiselect",
    "NO",
    "meses",
    83
  ],
  [
    "6. Madera de origen natural / 6.1 Madera",
    "excel_107_dias_a_la_semana_que_accede_al_recurso",
    "6.2.9 Días a la semana que accede al recurso",
    "number",
    "NO",
    "",
    84
  ],
  [
    "6. Madera de origen natural / 6.1 Madera",
    "excel_108_considera_suficiente_la_cantidad_disponible_",
    "6.2.10 Considera suficiente la cantidad disponible del recurso",
    "radio",
    "NO",
    "excel_col_108_opciones",
    85
  ],
  [
    "6. Madera de origen natural / 6.1 Madera",
    "excel_109_cambios_percibidos_en_el_acceso_o_disponibil",
    "6.2.11 Cambios percibidos en el acceso o disponibilidad del recurso",
    "radio",
    "NO",
    "excel_col_109_opciones",
    86
  ],
  [
    "6. Madera de origen natural / 6.1 Madera",
    "excel_110_alternativas_disponibles_si_necesita_mas_del",
    "6.2.12 Alternativas disponibles sí necesita más del recurso",
    "radio",
    "NO",
    "excel_col_110_opciones",
    87
  ],
  [
    "6. Madera de origen natural / 6.1 Madera",
    "excel_111_riesgos_percibidos_durante_el_acceso_a_la_ma",
    "6.2.13 Riesgos percibidos durante el acceso a la madera",
    "radio",
    "NO",
    "excel_col_111_opciones",
    88
  ],
  [
    "6. Madera de origen natural / 6.1 Madera",
    "excel_112_riesgos_identificados_en_el_acceso_a_la_made",
    "6.2.14 Riesgos identificados en el acceso a la madera (sí respondió 'Sí')",
    "textarea",
    "NO",
    "",
    89
  ],
  [
    "6. Madera de origen natural / 6.1 Madera",
    "excel_113_origen_principal_del_recurso_que_utiliza",
    "6.2.15 Origen principal del recurso que utiliza",
    "radio",
    "NO",
    "excel_col_113_opciones",
    90
  ],
  [
    "6. Madera de origen natural / 6.1 Madera",
    "excel_114_propiedades_vecinas_especificar",
    "6.2.16 Propiedades vecinas (especificar):",
    "text",
    "NO",
    "",
    91
  ],
  [
    "6. Madera de origen natural / 6.1 Madera",
    "excel_115_motivo_por_el_que_accede_a_lugares_fuera_de_",
    "6.2.17 Motivo por el que accede a lugares fuera de su comunidad",
    "radio",
    "NO",
    "excel_col_115_opciones",
    92
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recolección del entorno",
    "recolecta_recursos_entorno",
    "7.1.1 Recolecta frutos, semillas o plantas del entorno natural",
    "radio",
    "NO",
    "si_no",
    93
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recursos no maderables",
    "excel_117_recursos_que_recolecta_si_respondio_si",
    "7.2.1 Recursos que recolecta sí respondió 'Sí'",
    "text",
    "NO",
    "",
    94
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recursos no maderables",
    "excel_118_lugar_de_obtencion_de_los_recursos_recolecta",
    "7.2.2 Lugar de obtención de los recursos recolectados",
    "radio",
    "NO",
    "excel_col_118_opciones",
    95
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recursos no maderables",
    "excel_119_otro_lugar_de_obtencion_de_los_recursos_reco",
    "7.2.3 Otro - Lugar de obtención de los recursos recolectados",
    "text",
    "NO",
    "",
    96
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recursos no maderables",
    "excel_120_frecuencia_con_la_que_recolecta_recursos_del",
    "7.2.4 Frecuencia con la que recolecta recursos del entorno natural",
    "radio",
    "NO",
    "excel_col_120_opciones",
    97
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recursos no maderables",
    "excel_121_uso_principal_de_los_recursos_recolectados",
    "7.2.5 Uso principal de los recursos recolectados",
    "radio",
    "NO",
    "excel_col_121_opciones",
    98
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recursos no maderables",
    "excel_122_otro_uso_principal_de_los_recursos_recolecta",
    "7.2.6 Otro - Uso principal de los recursos recolectados",
    "text",
    "NO",
    "",
    99
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recursos no maderables",
    "excel_123_cantidad_de_recursos_del_entorno_natural_que",
    "7.2.7 Cantidad de recursos del entorno natural que utiliza",
    "number",
    "NO",
    "",
    100
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recursos no maderables",
    "excel_124_meses_del_ano_en_que_accede_a_esta_fuente_de",
    "7.2.8 Meses del año en que accede a esta fuente de recursos naturales",
    "multiselect",
    "NO",
    "meses",
    101
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recursos no maderables",
    "excel_125_dias_a_la_semana_que_accede_al_recurso",
    "7.2.9 Días a la semana que accede al recurso",
    "number",
    "NO",
    "",
    102
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recursos no maderables",
    "excel_126_considera_suficiente_la_cantidad_disponible_",
    "7.2.10 Considera suficiente la cantidad disponible del recurso recolectado",
    "radio",
    "NO",
    "excel_col_126_opciones",
    103
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recursos no maderables",
    "excel_127_cambios_percibidos_en_disponibilidad_o_acces",
    "7.2.11 Cambios percibidos en disponibilidad o acceso a los recursos recolectados",
    "radio",
    "NO",
    "excel_col_127_opciones",
    104
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recursos no maderables",
    "excel_128_que_hace_en_caso_de_menor_disponibilidad_del",
    "7.2.12 Qué hace en caso de menor disponibilidad del recurso recolectado",
    "radio",
    "NO",
    "excel_col_128_opciones",
    105
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recursos no maderables",
    "excel_129_riesgos_percibidos_durante_la_recoleccion_de",
    "7.2.13 Riesgos percibidos durante la recolección del recurso",
    "radio",
    "NO",
    "excel_col_129_opciones",
    106
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recursos no maderables",
    "excel_130_riesgos_percibidos_en_la_recoleccion_si_resp",
    "7.2.14 Riesgos percibidos en la recolección (sí respondió 'Sí')",
    "textarea",
    "NO",
    "",
    107
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recursos no maderables",
    "excel_131_origen_principal_del_recurso_que_utiliza",
    "7.2.15 Origen principal del recurso que utiliza",
    "radio",
    "NO",
    "excel_col_131_opciones",
    108
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recursos no maderables",
    "excel_132_propiedades_vecinas_especificar",
    "7.2.16 Propiedades vecinas (especificar):",
    "text",
    "NO",
    "",
    109
  ],
  [
    "7. Recursos naturales no maderables / 7.1 Recursos no maderables",
    "excel_133_motivo_por_el_que_accede_a_lugares_fuera_de_",
    "7.2.17 Motivo por el que accede a lugares fuera de su comunidad para recolectar recursos",
    "radio",
    "NO",
    "excel_col_133_opciones",
    110
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Pesca",
    "realiza_pesca",
    "8.1.1 Pesca",
    "radio",
    "NO",
    "realiza_no_realiza",
    111
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.2 Caza",
    "realiza_caza",
    "8.2.1 Caza",
    "radio",
    "NO",
    "realiza_no_realiza",
    112
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.3 Recolección de alimentos",
    "realiza_recoleccion_alimentos",
    "8.3.1 Recolección de alimentos",
    "radio",
    "NO",
    "realiza_no_realiza",
    113
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.4 Artesanía",
    "realiza_artesania",
    "8.4.1 Artesanía",
    "radio",
    "NO",
    "realiza_no_realiza",
    114
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.5 Recolección de miel",
    "recolecta_miel",
    "8.5.1 Recolección de miel",
    "radio",
    "NO",
    "realiza_no_realiza",
    115
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_135_consume_pesca",
    "8.6.1 Consume \"Pesca\"",
    "radio",
    "NO",
    "excel_col_135_opciones",
    116
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_136_cantidad_kg_l_pesca",
    "8.6.2 Cantidad (kg/l) \"Pesca\"",
    "number",
    "NO",
    "",
    117
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_137_cambios_percibidos_en_disponibilidad_o_acces",
    "8.6.3 Cambios percibidos en disponibilidad o acceso a pesca",
    "radio",
    "NO",
    "excel_col_137_opciones",
    118
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_138_vende_pesca",
    "8.6.4 Vende \"Pesca\"",
    "radio",
    "NO",
    "excel_col_138_opciones",
    119
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_139_frecuencia_pesca",
    "8.6.5 Frecuencia \"Pesca\"",
    "radio",
    "NO",
    "excel_col_139_opciones",
    120
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_140_distancia_a_la_redonda_zona_de_recorrido_pes",
    "8.6.6 Distancia a la redonda, zona de recorrido. \"Pesca\"",
    "radio",
    "NO",
    "excel_col_140_opciones",
    121
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_141_tiempo_que_dedica_en_cada_ocasion_a_la_pesca",
    "8.6.7 Tiempo que dedica en cada ocasión a la pesca",
    "radio",
    "NO",
    "excel_col_141_opciones",
    122
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_142_lugar_de_recorrido_pesca",
    "8.6.8 Lugar de recorrido \"Pesca\"",
    "radio",
    "NO",
    "excel_col_142_opciones",
    123
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_143_nombre_de_la_estancia_si_aplica_pesca",
    "8.6.9 Nombre de la estancia (sí aplica) \"Pesca\"",
    "text",
    "NO",
    "",
    124
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_144_zona_de_actividad_ejemplo_zona_noroeste_pesc",
    "8.6.10 Zona de actividad (ejemplo zona noroeste) \"Pesca\"",
    "textarea",
    "NO",
    "",
    125
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_145_cantidad_de_dias_que_le_lleva_realizar_la_ac",
    "8.6.11 Cantidad de días que le lleva realizar la actividad de pesca",
    "number",
    "NO",
    "",
    126
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_146_observaciones_y_detalles_sobre_la_actividad_",
    "8.6.12 Observaciones y detalles sobre la actividad de pesca",
    "textarea",
    "NO",
    "",
    127
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_148_consume_caza",
    "8.6.13 Consume \"Caza\"",
    "radio",
    "NO",
    "excel_col_148_opciones",
    128
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_149_cantidad_kg_l_caza",
    "8.6.14 Cantidad (kg/l) \"Caza\"",
    "number",
    "NO",
    "",
    129
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_150_cambios_percibidos_en_disponibilidad_o_acces",
    "8.6.15 Cambios percibidos en disponibilidad o acceso a caza",
    "radio",
    "NO",
    "excel_col_150_opciones",
    130
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_151_vende_caza",
    "8.6.16 Vende \"Caza\"",
    "radio",
    "NO",
    "excel_col_151_opciones",
    131
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_152_distancia_a_la_redonda_zona_de_recorrido_caz",
    "8.6.17 Distancia a la redonda, zona de recorrido. \"Caza\"",
    "radio",
    "NO",
    "excel_col_152_opciones",
    132
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_153_frecuencia_caza",
    "8.6.18 Frecuencia \"Caza\"",
    "radio",
    "NO",
    "excel_col_153_opciones",
    133
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_154_tiempo_que_dedica_en_cada_ocasion_a_la_caza",
    "8.6.19 Tiempo que dedica en cada ocasión a la caza",
    "radio",
    "NO",
    "excel_col_154_opciones",
    134
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_155_lugar_de_recorrido_caza",
    "8.6.20 Lugar de recorrido\"Caza\"",
    "radio",
    "NO",
    "excel_col_155_opciones",
    135
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_156_nombre_de_la_estancia_si_aplica_caza",
    "8.6.21 Nombre de la estancia (sí aplica)\"Caza\"",
    "text",
    "NO",
    "",
    136
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_157_zona_de_actividad_ejemplo_zona_noroeste_caza",
    "8.6.22 Zona de actividad (ejemplo zona noroeste)\"Caza\"",
    "textarea",
    "NO",
    "",
    137
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_158_cantidad_de_dias_que_le_lleva_realizar_la_ac",
    "8.6.23 Cantidad de días que le lleva realizar la actividad de Caza",
    "number",
    "NO",
    "",
    138
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_159_observaciones_y_detalles_sobre_la_actividad_",
    "8.6.24 Observaciones y detalles sobre la actividad de Caza",
    "textarea",
    "NO",
    "",
    139
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_161_consume_recoleccion_de_alimentos",
    "8.6.25 Consume \"Recolección de alimentos\"",
    "radio",
    "NO",
    "excel_col_161_opciones",
    140
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_162_cantidad_kg_l_recoleccion_de_alimentos",
    "8.6.26 Cantidad (kg/l) \"Recolección de alimentos\"",
    "number",
    "NO",
    "",
    141
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_163_cambios_percibidos_en_disponibilidad_o_acces",
    "8.6.27 Cambios percibidos en disponibilidad o acceso a alimentos",
    "radio",
    "NO",
    "excel_col_163_opciones",
    142
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_164_vende_recoleccion_de_alimentos",
    "8.6.28 Vende \"Recolección de alimentos\"",
    "radio",
    "NO",
    "excel_col_164_opciones",
    143
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_165_frecuencia_recoleccion_de_alimentos",
    "8.6.29 Frecuencia \"Recolección de alimentos\"",
    "radio",
    "NO",
    "excel_col_165_opciones",
    144
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_166_distancia_a_la_redonda_zona_de_recorrido_rec",
    "8.6.30 Distancia a la redonda, zona de recorrido. \"Recolección de alimentos\"",
    "radio",
    "NO",
    "excel_col_166_opciones",
    145
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_167_tiempo_que_dedica_en_cada_ocasion_a_la_recol",
    "8.6.31 Tiempo que dedica en cada ocasión a la Recolección de alimentos",
    "radio",
    "NO",
    "excel_col_167_opciones",
    146
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_168_lugar_de_recorrido_recoleccion_de_alimentos",
    "8.6.32 Lugar de recorrido \"Recolección de alimentos\"",
    "radio",
    "NO",
    "excel_col_168_opciones",
    147
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_169_nombre_de_la_estancia_si_aplica_recoleccion_",
    "8.6.33 Nombre de la estancia (sí aplica) \"Recolección de alimentos\"",
    "text",
    "NO",
    "",
    148
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_170_zona_de_actividad_ejemplo_zona_noroeste_reco",
    "8.6.34 Zona de actividad (ejemplo zona noroeste) \"Recolección de alimentos\"",
    "textarea",
    "NO",
    "",
    149
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_171_cantidad_de_dias_que_le_lleva_realizar_la_ac",
    "8.6.35 Cantidad de días que le lleva realizar la actividad de Recolección de alimentos",
    "number",
    "NO",
    "",
    150
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_172_observaciones_y_detalles_sobre_la_actividad_",
    "8.6.36 Observaciones y detalles sobre la actividad de Recolección de alimentos",
    "textarea",
    "NO",
    "",
    151
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_174_consume_artesania",
    "8.6.37 Consume \"Artesania\"",
    "radio",
    "NO",
    "excel_col_174_opciones",
    152
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_175_cantidad_kg_l_artesania",
    "8.6.38 Cantidad (kg/l) \"Artesania\"",
    "number",
    "NO",
    "",
    153
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_176_vende_artesania",
    "8.6.39 Vende \"Artesania\"",
    "radio",
    "NO",
    "excel_col_176_opciones",
    154
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_177_frecuencia_artesania",
    "8.6.40 Frecuencia \"Artesania\"",
    "radio",
    "NO",
    "excel_col_177_opciones",
    155
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_178_distancia_a_la_redonda_zona_de_recorrido_art",
    "8.6.41 Distancia a la redonda, zona de recorrido. \"Artesania\"",
    "radio",
    "NO",
    "excel_col_178_opciones",
    156
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_179_cuanto_tiempo_dedica_en_cada_ocasion_artesan",
    "8.6.42 Cuánto tiempo dedica en cada ocasión \"Artesania\"",
    "radio",
    "NO",
    "excel_col_179_opciones",
    157
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_180_lugar_de_recorrido_artesania",
    "8.6.43 Lugar de recorrido \"Artesania\"",
    "radio",
    "NO",
    "excel_col_180_opciones",
    158
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_181_nombre_de_la_estancia_si_aplica_artesania",
    "8.6.44 Nombre de la estancia (sí aplica) \"Artesania\"",
    "text",
    "NO",
    "",
    159
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_182_zona_de_actividad_ejemplo_zona_noroeste_arte",
    "8.6.45 Zona de actividad (ejemplo zona noroeste) \"Artesania\"",
    "textarea",
    "NO",
    "",
    160
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_183_cantidad_de_dias_que_le_lleva_realizar_la_ac",
    "8.6.46 Cantidad de días que le lleva realizar la actividad de Recolección de Artesania",
    "number",
    "NO",
    "",
    161
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_184_observaciones_y_detalles_sobre_la_actividad_",
    "8.6.47 Observaciones y detalles sobre la actividad de Artesania",
    "textarea",
    "NO",
    "",
    162
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_186_consume_recoleccion_de_miel",
    "8.6.48 Consume \"Recolección de miel\"",
    "radio",
    "NO",
    "excel_col_186_opciones",
    163
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_187_cantidad_kg_l_recoleccion_de_miel",
    "8.6.49 Cantidad (kg/l) \"Recolección de miel\"",
    "number",
    "NO",
    "",
    164
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_188_cambios_percibidos_en_disponibilidad_o_acces",
    "8.6.50 Cambios percibidos en disponibilidad o acceso a miel",
    "radio",
    "NO",
    "excel_col_188_opciones",
    165
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_189_vende_recoleccion_de_miel",
    "8.6.51 Vende \"Recolección de miel\"",
    "radio",
    "NO",
    "excel_col_189_opciones",
    166
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_190_frecuencia_recoleccion_de_miel",
    "8.6.52 Frecuencia \"Recolección de miel\"",
    "radio",
    "NO",
    "excel_col_190_opciones",
    167
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_191_distancia_a_la_redonda_zona_de_recorrido_rec",
    "8.6.53 Distancia a la redonda, zona de recorrido. \"Recolección de miel\"",
    "radio",
    "NO",
    "excel_col_191_opciones",
    168
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_192_cuanto_tiempo_dedica_en_cada_ocasion_recolec",
    "8.6.54 Cuánto tiempo dedica en cada ocasión \"Recolección de miel\"",
    "radio",
    "NO",
    "excel_col_192_opciones",
    169
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_193_lugar_de_recorrido_recoleccion_de_miel",
    "8.6.55 Lugar de recorrido \"Recolección de miel\"",
    "radio",
    "NO",
    "excel_col_193_opciones",
    170
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_194_nombre_de_la_estancia_si_aplica_recoleccion_",
    "8.6.56 Nombre de la estancia (sí aplica) \"Recolección de miel\"",
    "text",
    "NO",
    "",
    171
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_195_zona_de_actividad_ejemplo_zona_noroeste_reco",
    "8.6.57 Zona de actividad (ejemplo zona noroeste) \"Recolección de miel\"",
    "textarea",
    "NO",
    "",
    172
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_196_cuantos_dias_le_lleva_realizar_esa_actividad",
    "8.6.58 ¿Cuántos Días le lleva realizar esa actividad? \"Recolección de miel\"",
    "number",
    "NO",
    "",
    173
  ],
  [
    "8. Pesca, caza, artesanía y miel / 8.1 Actividades de aprovechamiento",
    "excel_197_observaciones_y_detalles_sobre_la_actividad_",
    "8.6.59 Observaciones y detalles sobre la actividad de Recolección de miel",
    "textarea",
    "NO",
    "",
    174
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_198_ha_recibido_alguna_vez_entrenamiento_basico_",
    "9.1.1 Ha recibido alguna vez entrenamiento básico u orientación de género",
    "radio",
    "NO",
    "excel_col_198_opciones",
    175
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_199_participan_las_mujeres_en_el_aty_guasu",
    "9.1.2 Participan las mujeres en el Aty Guasu",
    "radio",
    "NO",
    "excel_col_199_opciones",
    176
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_200_castigan_a_los_ninos_y_ninas",
    "9.1.3 Castigan a los niños y niñas",
    "radio",
    "NO",
    "excel_col_200_opciones",
    177
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_201_forma_en_que_castigan_a_ninos_y_ninas_especi",
    "9.1.4 Forma en que castigan a niños y niñas (especificar por género)",
    "textarea",
    "NO",
    "",
    178
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_202_participacion_de_las_mujeres_en_la_toma_de_d",
    "9.1.5 Participación de las mujeres en la toma de decisiones dentro del hogar",
    "radio",
    "NO",
    "excel_col_202_opciones",
    179
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_203_persona_responsable_de_lavar_la_ropa_en_el_h",
    "9.1.6 Persona responsable de lavar la ropa en el hogar",
    "radio",
    "NO",
    "excel_col_203_opciones",
    180
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_204_persona_responsable_de_cocinar_en_el_hogar",
    "9.1.7 Persona responsable de cocinar en el hogar",
    "radio",
    "NO",
    "excel_col_204_opciones",
    181
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_205_persona_responsable_de_limpiar_la_casa",
    "9.1.8 Persona responsable de limpiar la casa",
    "radio",
    "NO",
    "excel_col_205_opciones",
    182
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_206_recibe_visitas_de_personas_de_otras_comunida",
    "9.1.9 Recibe visitas de personas de otras comunidades",
    "radio",
    "NO",
    "excel_col_206_opciones",
    183
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_207_comunidad_de_origen_del_visitante",
    "9.1.10 Comunidad de origen del visitante",
    "text",
    "NO",
    "",
    184
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_208_frecuencia_de_visita",
    "9.1.11 Frecuencia de visita",
    "radio",
    "NO",
    "excel_col_208_opciones",
    185
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_209_parentesco",
    "9.1.12 Parentesco",
    "radio",
    "NO",
    "excel_col_209_opciones",
    186
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_210_8_si_respondio_si_que_especies_recolecta",
    "9.1.13 8. Si respondió \"Sí\"¿Qué especies recolecta?",
    "textarea",
    "NO",
    "",
    187
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_211_caza_especies",
    "9.1.14 caza_especies",
    "textarea",
    "NO",
    "",
    188
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_212_guavira_uso",
    "9.1.15 Guavira_uso",
    "text",
    "NO",
    "",
    189
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_213_recoleccion_especies",
    "9.1.16 recoleccion_especies",
    "textarea",
    "NO",
    "",
    190
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_214_otro_recoleccion_especies",
    "9.1.17 Otro - recoleccion_especies",
    "textarea",
    "NO",
    "",
    191
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_215_alimentos_especies_obs",
    "9.1.18 alimentos_especies_obs",
    "textarea",
    "NO",
    "",
    192
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_216_artesania_especies",
    "9.1.19 artesania_especies",
    "textarea",
    "NO",
    "",
    193
  ],
  [
    "9. Género, cuidados y visitas / 9.1 Género y visitas",
    "excel_217_miel_especies",
    "9.1.20 miel_especies",
    "textarea",
    "NO",
    "",
    194
  ],
  [
    "10. Uso de tierra e ingresos / 10.1 Tierra e ingresos",
    "excel_218_cultivos_agricolas",
    "10.1.1 Cultivos agrícolas",
    "number",
    "NO",
    "",
    195
  ],
  [
    "10. Uso de tierra e ingresos / 10.1 Tierra e ingresos",
    "excel_219_pasturas_naturales_y_artificiales",
    "10.1.2 Pasturas naturales y artificiales",
    "number",
    "NO",
    "",
    196
  ],
  [
    "10. Uso de tierra e ingresos / 10.1 Tierra e ingresos",
    "excel_220_montes_naturales",
    "10.1.3 Montes naturales",
    "number",
    "NO",
    "",
    197
  ],
  [
    "10. Uso de tierra e ingresos / 10.1 Tierra e ingresos",
    "excel_221_barbecho_y_descanso",
    "10.1.4 Barbecho y descanso",
    "number",
    "NO",
    "",
    198
  ],
  [
    "10. Uso de tierra e ingresos / 10.1 Tierra e ingresos",
    "excel_222_horticultura",
    "10.1.5 Horticultura",
    "number",
    "NO",
    "",
    199
  ],
  [
    "10. Uso de tierra e ingresos / 10.1 Tierra e ingresos",
    "excel_223_otros_usos",
    "10.1.6 Otros usos",
    "number",
    "NO",
    "",
    200
  ],
  [
    "10. Uso de tierra e ingresos / 10.1 Tierra e ingresos",
    "excel_224_no_conoce_o_no_realiza_uso",
    "10.1.7 No conoce o no realiza uso",
    "text",
    "NO",
    "",
    201
  ],
  [
    "10. Uso de tierra e ingresos / 10.1 Tierra e ingresos",
    "excel_225_superficie_total",
    "10.1.8 Superficie total",
    "number",
    "NO",
    "",
    202
  ],
  [
    "10. Uso de tierra e ingresos / 10.1 Tierra e ingresos",
    "excel_226_fuente_de_ingreso_forestal",
    "10.1.9 Fuente de ingreso: Forestal",
    "number",
    "NO",
    "",
    203
  ],
  [
    "10. Uso de tierra e ingresos / 10.1 Tierra e ingresos",
    "excel_227_fuente_de_ingreso_produccion_ganadera",
    "10.1.10 Fuente de ingreso: Producción ganadera",
    "number",
    "NO",
    "",
    204
  ],
  [
    "10. Uso de tierra e ingresos / 10.1 Tierra e ingresos",
    "excel_228_fuente_de_ingreso_productos_elaborados",
    "10.1.11 Fuente de ingreso: Productos elaborados",
    "number",
    "NO",
    "",
    205
  ],
  [
    "10. Uso de tierra e ingresos / 10.1 Tierra e ingresos",
    "excel_229_fuente_de_ingreso_extra_predial",
    "10.1.12 Fuente de ingreso: Extra predial",
    "number",
    "NO",
    "",
    206
  ],
  [
    "10. Uso de tierra e ingresos / 10.1 Tierra e ingresos",
    "excel_230_fuente_de_ingreso_artesanias",
    "10.1.13 Fuente de ingreso: Artesanías",
    "number",
    "NO",
    "",
    207
  ],
  [
    "10. Uso de tierra e ingresos / 10.1 Tierra e ingresos",
    "excel_231_fuente_de_ingreso_remesas",
    "10.1.14 Fuente de ingreso: Remesas",
    "number",
    "NO",
    "",
    208
  ],
  [
    "10. Uso de tierra e ingresos / 10.1 Tierra e ingresos",
    "excel_232_fuente_de_ingreso_alquiler",
    "10.1.15 Fuente de ingreso: Alquiler",
    "number",
    "NO",
    "",
    209
  ],
  [
    "10. Uso de tierra e ingresos / 10.1 Tierra e ingresos",
    "excel_233_otros_especificar",
    "10.1.16 Otros (especificar)",
    "text",
    "NO",
    "",
    210
  ],
  [
    "10. Uso de tierra e ingresos / 10.1 Tierra e ingresos",
    "excel_234_no_conoce_o_no_posee_ingresos",
    "10.1.17 No conoce o No posee ingresos",
    "number",
    "NO",
    "",
    211
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Cultivos agrícolas",
    "tiene_cultivos_agricolas",
    "11.1.1 Tiene cultivos agrícolas temporales, permanentes y/o forestales",
    "radio",
    "NO",
    "si_no",
    212
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Cultivos agrícolas",
    "cultivos_agricolas",
    "11.1.2 Cultivos agrícolas",
    "multiselect",
    "NO",
    "cultivos_agricolas",
    213
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.2 Asistencia técnica",
    "recibio_asistencia_tecnica",
    "11.2.1 Recibió asistencia técnica",
    "radio",
    "NO",
    "si_no",
    214
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.2 Asistencia técnica",
    "entidades_asistencia_tecnica",
    "11.2.2 Entidades de las que recibió asistencia técnica",
    "multiselect",
    "NO",
    "asistencia_tecnica_entidades",
    215
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.2 Asistencia técnica",
    "entidades_asistencia_tecnica_otro",
    "11.2.3 Otros - entidades de las que recibió asistencia técnica",
    "text",
    "NO",
    "",
    216
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_243_involucrados_en_las_labores_de_cultivo",
    "11.3.1 Involucrados en las labores de cultivo",
    "radio",
    "NO",
    "excel_col_243_opciones",
    217
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_244_tipo_de_siembra",
    "11.3.2 Tipo de siembra",
    "radio",
    "NO",
    "excel_col_244_opciones",
    218
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_245_superficie_sembrada",
    "11.3.3 Superficie sembrada",
    "number",
    "NO",
    "",
    219
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_246_produccion_obtenida",
    "11.3.4 Produccion obtenida",
    "number",
    "NO",
    "",
    220
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_247_destino_de_la_produccion",
    "11.3.5 Destino de la producción",
    "radio",
    "NO",
    "excel_col_247_opciones",
    221
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_248_gastos_de_produccion_gs",
    "11.3.6 Gastos de producción (Gs.)",
    "number",
    "NO",
    "",
    222
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_249_lugar_de_venta",
    "11.3.7 Lugar de venta:",
    "radio",
    "NO",
    "excel_col_249_opciones",
    223
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_250_otro_lugar_de_venta",
    "11.3.8 Otro - Lugar de venta:",
    "text",
    "NO",
    "",
    224
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_251_volumen_de_venta_en_feria_local",
    "11.3.9 Volumen de venta en Feria Local",
    "number",
    "NO",
    "",
    225
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_252_precio_de_venta_gs_feria_local",
    "11.3.10 Precio de venta (Gs.) Feria Local",
    "number",
    "NO",
    "",
    226
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_253_ingreso_obtenido_gs_feria_local",
    "11.3.11 Ingreso obtenido (Gs.) Feria Local",
    "number",
    "NO",
    "",
    227
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_254_volumen_de_venta_en_acopiador",
    "11.3.12 Volumen de venta en Acopiador",
    "number",
    "NO",
    "",
    228
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_255_precio_de_venta_gs_acopiador",
    "11.3.13 Precio de venta (Gs.) Acopiador",
    "number",
    "NO",
    "",
    229
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_256_ingreso_obtenido_gs_acopiador",
    "11.3.14 Ingreso obtenido (Gs.) Acopiador",
    "number",
    "NO",
    "",
    230
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_257_volumen_de_venta_en_abasto",
    "11.3.15 Volumen de venta en Abasto",
    "number",
    "NO",
    "",
    231
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_258_precio_de_venta_gs_abasto",
    "11.3.16 Precio de venta (Gs.) Abasto",
    "number",
    "NO",
    "",
    232
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_259_ingreso_obtenido_gs_abasto",
    "11.3.17 Ingreso obtenido (Gs.) Abasto",
    "number",
    "NO",
    "",
    233
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_260_volumen_de_venta_en_almacen",
    "11.3.18 Volumen de venta en Almacen",
    "number",
    "NO",
    "",
    234
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_261_precio_de_venta_gs_almacen",
    "11.3.19 Precio de venta (Gs.) Almacén",
    "number",
    "NO",
    "",
    235
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_262_ingreso_obtenido_gs_almacen",
    "11.3.20 Ingreso obtenido (Gs.) Almacén",
    "number",
    "NO",
    "",
    236
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_263_volumen_de_venta_en_feria_artesanal",
    "11.3.21 Volumen de Venta en Feria artesanal",
    "number",
    "NO",
    "",
    237
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_264_precio_de_venta_gs_feria_artesanal",
    "11.3.22 Precio de venta (Gs.) Feria artesanal",
    "number",
    "NO",
    "",
    238
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_265_ingreso_obtenido_gs_feria_artesanal",
    "11.3.23 Ingreso obtenido (Gs.) Feria artesanal",
    "number",
    "NO",
    "",
    239
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_266_volumen_de_venta_en_mercosur",
    "11.3.24 Volumen de venta en Mercosur",
    "number",
    "NO",
    "",
    240
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_267_precio_de_venta_gs_mercosur",
    "11.3.25 Precio de venta (Gs.) Mercosur",
    "number",
    "NO",
    "",
    241
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_268_ingreso_obtenido_gs_mercosur",
    "11.3.26 Ingreso obtenido (Gs.) Mercosur",
    "number",
    "NO",
    "",
    242
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_277_miembros_que_reciben_asistencia_de_1_deag",
    "11.3.27 Miembros que reciben asistencia de: 1. Deag",
    "radio",
    "NO",
    "excel_col_277_opciones",
    243
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_278_cuantos_anos",
    "11.3.28 ¿Cuántos años?",
    "number",
    "NO",
    "",
    244
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_279_miembros_que_reciben_asistencia_de_2_indert",
    "11.3.29 Miembros que reciben asistencia de: 2. INDERT",
    "radio",
    "NO",
    "excel_col_279_opciones",
    245
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_280_cuantos_anos",
    "11.3.30 ¿Cuántos años?",
    "number",
    "NO",
    "",
    246
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_281_miembros_que_reciben_asistencia_de_3_goberna",
    "11.3.31 Miembros que reciben asistencia de: 3. Gobernación",
    "radio",
    "NO",
    "excel_col_281_opciones",
    247
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_282_cuantos_anos",
    "11.3.32 ¿Cuántos años?",
    "number",
    "NO",
    "",
    248
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_283_miembros_que_reciben_asistencia_de_4_municip",
    "11.3.33 Miembros que reciben asistencia de: 4. Municipalidad",
    "radio",
    "NO",
    "excel_col_283_opciones",
    249
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_284_cuantos_anos",
    "11.3.34 ¿Cuántos años?",
    "number",
    "NO",
    "",
    250
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_285_miembros_que_reciben_asistencia_de_5_coopera",
    "11.3.35 Miembros que reciben asistencia de: 5. Cooperativa",
    "radio",
    "NO",
    "excel_col_285_opciones",
    251
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_286_cuantos_anos",
    "11.3.36 ¿Cuántos años?",
    "number",
    "NO",
    "",
    252
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_287_miembros_que_reciben_asistencia_de_6_mds_tek",
    "11.3.37 Miembros que reciben asistencia de: 6. MDS- Tekopora",
    "radio",
    "NO",
    "excel_col_287_opciones",
    253
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_288_cuantos_anos",
    "11.3.38 ¿Cuántos años?",
    "number",
    "NO",
    "",
    254
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_289_miembros_que_reciben_asistencia_de_otro",
    "11.3.39 Miembros que reciben asistencia de: Otro",
    "radio",
    "NO",
    "excel_col_289_opciones",
    255
  ],
  [
    "11. Producción agrícola y asistencia técnica / 11.1 Agricultura y asistencia",
    "excel_290_cuantos_anos",
    "11.3.40 ¿Cuántos años?",
    "number",
    "NO",
    "",
    256
  ],
  [
    "12. Producción ganadera / 12.1 Producción ganadera",
    "produccion_ganadera",
    "12.1.1 Producción ganadera",
    "radio",
    "NO",
    "si_no",
    257
  ],
  [
    "12. Producción ganadera / 12.1 Producción ganadera",
    "tipos_ganado",
    "12.1.2 Tipos de ganado con los que cuenta",
    "multiselect",
    "NO",
    "tipos_ganado",
    258
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_298_animal_de_mayor_prioridad_en_la_produccion",
    "12.2.1 Animal de mayor prioridad en la producción",
    "radio",
    "NO",
    "excel_col_298_opciones",
    259
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_299_bovinos_miembros_que_participan_en_la_produc",
    "12.2.2 Bovinos - Miembros que participan en la producción",
    "radio",
    "NO",
    "excel_col_299_opciones",
    260
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_300_bovinos_destino_de_produccion",
    "12.2.3 Bovinos - Destino de producción",
    "radio",
    "NO",
    "excel_col_300_opciones",
    261
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_301_bovinos_cuanto_vendio",
    "12.2.4 Bovinos- Cuánto vendió",
    "number",
    "NO",
    "",
    262
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_302_bovinos_precio_de_cada_uno_gs",
    "12.2.5 Bovinos - Precio de cada uno (Gs.)",
    "number",
    "NO",
    "",
    263
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_303_bovinos_ingreso_total_gs",
    "12.2.6 Bovinos - Ingreso total (Gs.)",
    "number",
    "NO",
    "",
    264
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_304_bovinos_gastos_de_produccion_gs",
    "12.2.7 Bovinos - Gastos de producción (Gs.)",
    "number",
    "NO",
    "",
    265
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_305_porcinos_miembros_que_participan_en_la_produ",
    "12.2.8 Porcinos - Miembros que participan en la producción",
    "radio",
    "NO",
    "excel_col_305_opciones",
    266
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_306_porcinos_destino_de_produccion",
    "12.2.9 Porcinos - Destino de producción",
    "radio",
    "NO",
    "excel_col_306_opciones",
    267
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_307_porcinos_cuanto_vendio",
    "12.2.10 Porcinos - Cuánto vendió",
    "number",
    "NO",
    "",
    268
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_308_porcinos_precio_de_cada_uno_gs",
    "12.2.11 Porcinos - Precio de cada uno (Gs.)",
    "number",
    "NO",
    "",
    269
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_309_porcinos_ingreso_total_gs",
    "12.2.12 Porcinos - Ingreso total (Gs.)",
    "number",
    "NO",
    "",
    270
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_310_porcinos_gastos_de_produccion_gs",
    "12.2.13 Porcinos - Gastos de producción (Gs.)",
    "number",
    "NO",
    "",
    271
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_311_aves_miembros_que_participan_en_la_produccio",
    "12.2.14 Aves - Miembros que participan en la producción",
    "radio",
    "NO",
    "excel_col_311_opciones",
    272
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_312_aves_destino_de_produccion",
    "12.2.15 Aves - Destino de producción",
    "radio",
    "NO",
    "excel_col_312_opciones",
    273
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_313_aves_cuanto_vendio",
    "12.2.16 Aves - Cuánto vendió",
    "number",
    "NO",
    "",
    274
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_314_aves_precio_de_cada_uno_gs",
    "12.2.17 Aves - Precio de cada uno (Gs.)",
    "number",
    "NO",
    "",
    275
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_315_aves_ingreso_total_gs",
    "12.2.18 Aves - Ingreso total (Gs.)",
    "number",
    "NO",
    "",
    276
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_316_aves_gastos_de_produccion_gs",
    "12.2.19 Aves - Gastos de producción (Gs.)",
    "number",
    "NO",
    "",
    277
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_317_ovinos_miembros_que_participan_en_la_producc",
    "12.2.20 Ovinos - Miembros que participan en la producción",
    "radio",
    "NO",
    "excel_col_317_opciones",
    278
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_318_ovinos_destino_de_produccion",
    "12.2.21 Ovinos - Destino de producción",
    "radio",
    "NO",
    "excel_col_318_opciones",
    279
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_319_ovinos_cuanto_vendio",
    "12.2.22 Ovinos - Cuánto vendió",
    "number",
    "NO",
    "",
    280
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_320_ovinos_precio_de_cada_uno_gs",
    "12.2.23 Ovinos - Precio de cada uno (Gs.)",
    "number",
    "NO",
    "",
    281
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_321_ovinos_ingreso_total_gs",
    "12.2.24 Ovinos - Ingreso total (Gs.)",
    "number",
    "NO",
    "",
    282
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_322_ovinos_gastos_de_produccion_gs",
    "12.2.25 Ovinos - Gastos de producción (Gs.)",
    "number",
    "NO",
    "",
    283
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_323_caprinos_miembros_que_participan_en_la_produ",
    "12.2.26 Caprinos - Miembros que participan en la producción",
    "radio",
    "NO",
    "excel_col_323_opciones",
    284
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_324_caprinos_destino_de_produccion",
    "12.2.27 Caprinos - Destino de producción",
    "radio",
    "NO",
    "excel_col_324_opciones",
    285
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_325_caprinos_cuanto_vendio",
    "12.2.28 Caprinos - Cuánto vendió",
    "number",
    "NO",
    "",
    286
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_326_caprinos_precio_de_cada_uno_gs",
    "12.2.29 Caprinos - Precio de cada uno (Gs.)",
    "number",
    "NO",
    "",
    287
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_327_caprinos_ingreso_total_gs_5",
    "12.2.30 Caprinos - Ingreso total (Gs.) 5",
    "number",
    "NO",
    "",
    288
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_328_caprinos_gastos_de_produccion_gs",
    "12.2.31 Caprinos - Gastos de producción (Gs.)",
    "number",
    "NO",
    "",
    289
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_329_equinos_miembros_que_participan_en_la_produc",
    "12.2.32 Equinos - Miembros que participan en la producción",
    "radio",
    "NO",
    "excel_col_329_opciones",
    290
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_330_equinos_destino_de_produccion",
    "12.2.33 Equinos - Destino de producción",
    "radio",
    "NO",
    "excel_col_330_opciones",
    291
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_331_equinos_cuanto_vendio",
    "12.2.34 Equinos - Cuánto vendió",
    "number",
    "NO",
    "",
    292
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_332_equinos_precio_de_cada_uno_gs",
    "12.2.35 Equinos - Precio de cada uno (Gs.)",
    "number",
    "NO",
    "",
    293
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_333_equinos_ingreso_total_gs",
    "12.2.36 Equinos - Ingreso total (Gs.)",
    "number",
    "NO",
    "",
    294
  ],
  [
    "12. Producción ganadera / 12.1 Ganadería",
    "excel_334_equinos_gastos_de_produccion_gs",
    "12.2.37 Equinos - Gastos de producción (Gs.)",
    "number",
    "NO",
    "",
    295
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito agropecuario",
    "accedio_credito_agropecuario",
    "13.1.1 Accedió a un crédito con fines agropecuarios",
    "radio",
    "NO",
    "si_no",
    296
  ],
  [
    "13. Crédito e implementos productivos / 13.2 Implementos manuales",
    "implementos_manual_seleccion",
    "13.2.1 Implementos e infraestructura manual con los que cuenta",
    "multiselect",
    "NO",
    "implementos_manual",
    297
  ],
  [
    "13. Crédito e implementos productivos / 13.3 Implementos de tracción animal",
    "implementos_traccion_animal_seleccion",
    "13.3.1 Implementos e infraestructura de tracción animal con los que cuenta",
    "multiselect",
    "NO",
    "implementos_traccion_animal",
    298
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_336_fuentes_de_credito",
    "13.4.1 Fuentes de crédito",
    "text",
    "NO",
    "",
    299
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_337_otros_fuentes_de_credito",
    "13.4.2 Otros - Fuentes de crédito",
    "text",
    "NO",
    "",
    300
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_338_credito_agricola",
    "13.4.3 Crédito agrícola",
    "number",
    "NO",
    "",
    301
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_339_bnf",
    "13.4.4 BNF",
    "number",
    "NO",
    "",
    302
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_340_fondo_ganadero",
    "13.4.5 Fondo Ganadero",
    "number",
    "NO",
    "",
    303
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_341_cooperativa",
    "13.4.6 Cooperativa",
    "number",
    "NO",
    "",
    304
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_342_financiera",
    "13.4.7 Financiera",
    "number",
    "NO",
    "",
    305
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_343_acopiador",
    "13.4.8 Acopiador",
    "number",
    "NO",
    "",
    306
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_344_otros_fuente_de_credito",
    "13.4.9 Otros - Fuente de Crédito",
    "number",
    "NO",
    "",
    307
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_345_sembradora",
    "13.4.10 Sembradora",
    "number",
    "NO",
    "",
    308
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_346_sembradora_para_siembra_directa",
    "13.4.11 Sembradora para siembra directa",
    "number",
    "NO",
    "",
    309
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_347_pulverizador_a_mochila",
    "13.4.12 Pulverizador a mochila",
    "number",
    "NO",
    "",
    310
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_348_desgranadora",
    "13.4.13 Desgranadora",
    "number",
    "NO",
    "",
    311
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_349_pala",
    "13.4.14 Pala",
    "number",
    "NO",
    "",
    312
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_350_azada",
    "13.4.15 Azada",
    "number",
    "NO",
    "",
    313
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_351_machete",
    "13.4.16 Machete",
    "number",
    "NO",
    "",
    314
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_353_valor_de_compra_sembradora",
    "13.4.17 Valor de compra - Sembradora",
    "number",
    "NO",
    "",
    315
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_354_anos_de_uso_sembradora",
    "13.4.18 Años de uso - Sembradora",
    "number",
    "NO",
    "",
    316
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_355_valor_de_compra_sembradora_para_siembra_dire",
    "13.4.19 Valor de compra - Sembradora para siembra directa",
    "number",
    "NO",
    "",
    317
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_356_anos_de_uso_2_sembradora_para_siembra_direct",
    "13.4.20 Años de uso 2. Sembradora para siembra directa",
    "number",
    "NO",
    "",
    318
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_357_valor_de_compra_3_pulverizador_a_mochila",
    "13.4.21 Valor de compra 3. Pulverizador a mochila",
    "number",
    "NO",
    "",
    319
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_358_anos_de_uso_3_pulverizador_a_mochila",
    "13.4.22 Años de uso 3. Pulverizador a mochila",
    "number",
    "NO",
    "",
    320
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_359_valor_de_compra_4_desgranadora",
    "13.4.23 Valor de compra 4. Desgranadora",
    "number",
    "NO",
    "",
    321
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_360_anos_de_uso_4_desgranadora",
    "13.4.24 Años de uso 4. Desgranadora",
    "number",
    "NO",
    "",
    322
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_361_valor_de_compra_5_pala",
    "13.4.25 Valor de compra 5. Pala",
    "number",
    "NO",
    "",
    323
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_362_anos_de_uso_5_pala",
    "13.4.26 Años de uso 5. Pala",
    "number",
    "NO",
    "",
    324
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_363_valor_de_compra_6_azada_copiar",
    "13.4.27 Valor de compra 6. Azada - Copiar",
    "number",
    "NO",
    "",
    325
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_364_anos_de_uso_azada",
    "13.4.28 Años de uso - Azada",
    "number",
    "NO",
    "",
    326
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_365_valor_de_compra_7_machete",
    "13.4.29 Valor de compra 7. Machete",
    "number",
    "NO",
    "",
    327
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_366_anos_de_uso_7_machete",
    "13.4.30 Años de uso 7. Machete",
    "number",
    "NO",
    "",
    328
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_367_arado",
    "13.4.31 Arado",
    "number",
    "NO",
    "",
    329
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_368_rastra",
    "13.4.32 Rastra",
    "number",
    "NO",
    "",
    330
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_369_carpidora",
    "13.4.33 Carpidora",
    "number",
    "NO",
    "",
    331
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_370_sembradora_convencional",
    "13.4.34 Sembradora convencional",
    "number",
    "NO",
    "",
    332
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_371_sembradora_para_siembra_directa",
    "13.4.35 Sembradora para siembra directa",
    "number",
    "NO",
    "",
    333
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_372_carreta",
    "13.4.36 Carreta",
    "number",
    "NO",
    "",
    334
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_373_carro",
    "13.4.37 Carro",
    "number",
    "NO",
    "",
    335
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_374_rolo_cuchillo",
    "13.4.38 Rolo cuchillo",
    "number",
    "NO",
    "",
    336
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_375_pulverizadora",
    "13.4.39 Pulverizadora",
    "number",
    "NO",
    "",
    337
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_377_valor_de_compra_arado",
    "13.4.40 Valor de compra - Arado",
    "number",
    "NO",
    "",
    338
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_378_anos_de_uso_arado",
    "13.4.41 Años de uso - Arado",
    "number",
    "NO",
    "",
    339
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_379_valor_de_compra_rastra",
    "13.4.42 Valor de compra - Rastra",
    "number",
    "NO",
    "",
    340
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_380_anos_de_uso_rastra",
    "13.4.43 Años de uso - Rastra",
    "number",
    "NO",
    "",
    341
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_381_valor_de_compra_carpidora",
    "13.4.44 Valor de compra - Carpidora",
    "number",
    "NO",
    "",
    342
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_382_anos_de_uso_carpidora",
    "13.4.45 Años de uso - Carpidora",
    "number",
    "NO",
    "",
    343
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_383_valor_de_compra_sembradora_convencional",
    "13.4.46 Valor de compra - Sembradora convencional",
    "number",
    "NO",
    "",
    344
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_384_anos_de_uso_sembradora_convencional",
    "13.4.47 Años de uso - Sembradora convencional",
    "number",
    "NO",
    "",
    345
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_385_valor_de_compra_sembradora_para_siembra_dire",
    "13.4.48 Valor de compra - Sembradora para siembra directa",
    "number",
    "NO",
    "",
    346
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_386_anos_de_uso_sembradora_para_siembra_directa",
    "13.4.49 Años de uso - Sembradora para siembra directa",
    "number",
    "NO",
    "",
    347
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_387_valor_de_compra_carreta",
    "13.4.50 Valor de compra - Carreta",
    "number",
    "NO",
    "",
    348
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_388_anos_de_uso_carreta",
    "13.4.51 Años de uso - Carreta",
    "number",
    "NO",
    "",
    349
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_389_valor_de_compra_carro",
    "13.4.52 Valor de compra - Carro",
    "number",
    "NO",
    "",
    350
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_390_anos_de_uso_carro",
    "13.4.53 Años de uso - Carro",
    "number",
    "NO",
    "",
    351
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_391_valor_de_compra_rolo_cuchillo",
    "13.4.54 Valor de compra - Rolo cuchillo",
    "number",
    "NO",
    "",
    352
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_392_anos_de_uso_rolo_cuchillo",
    "13.4.55 Años de uso - Rolo cuchillo",
    "number",
    "NO",
    "",
    353
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_393_valor_de_compra_pulverizadora",
    "13.4.56 Valor de compra - Pulverizadora",
    "number",
    "NO",
    "",
    354
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_394_anos_de_uso_pulverizadora",
    "13.4.57 Años de uso - Pulverizadora",
    "number",
    "NO",
    "",
    355
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_395_otros_implementos",
    "13.4.58 Otros implementos",
    "radio",
    "NO",
    "excel_col_395_opciones",
    356
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_396_otros_implementos_con_los_que_cuenta",
    "13.4.59 Otros implementos con los que cuenta",
    "multiselect",
    "NO",
    "excel_col_396_opciones",
    357
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_397_cantidad_motobomba",
    "13.4.60 Cantidad - Motobomba",
    "number",
    "NO",
    "",
    358
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_398_valor_de_compra_motobomba",
    "13.4.61 Valor de compra - Motobomba",
    "number",
    "NO",
    "",
    359
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_399_anos_de_uso_motobomba",
    "13.4.62 Años de uso - Motobomba",
    "number",
    "NO",
    "",
    360
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_400_cantidad_tractor",
    "13.4.63 Cantidad - Tractor",
    "number",
    "NO",
    "",
    361
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_401_valor_de_compra_tractor",
    "13.4.64 Valor de compra - Tractor",
    "number",
    "NO",
    "",
    362
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_402_anos_de_uso_tractor",
    "13.4.65 Años de uso - Tractor",
    "number",
    "NO",
    "",
    363
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_403_cantidad_sistema_de_riego",
    "13.4.66 Cantidad - Sistema de riego",
    "number",
    "NO",
    "",
    364
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_404_valor_de_compra_sistema_de_riego",
    "13.4.67 Valor de compra - Sistema de riego",
    "number",
    "NO",
    "",
    365
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_405_anos_de_uso_sistema_de_riego",
    "13.4.68 Años de uso - Sistema de riego",
    "number",
    "NO",
    "",
    366
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_406_cantidad_silos",
    "13.4.69 Cantidad - Silos",
    "number",
    "NO",
    "",
    367
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_407_valor_de_compra_silos",
    "13.4.70 Valor de compra - Silos",
    "number",
    "NO",
    "",
    368
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_408_anos_de_uso_silos",
    "13.4.71 Años de uso - Silos",
    "number",
    "NO",
    "",
    369
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_409_cantidad_galpones",
    "13.4.72 Cantidad - Galpones",
    "number",
    "NO",
    "",
    370
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_410_valor_de_compra_galpones",
    "13.4.73 Valor de compra - Galpones",
    "number",
    "NO",
    "",
    371
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_411_anos_de_uso_galpones",
    "13.4.74 Años de uso - Galpones",
    "number",
    "NO",
    "",
    372
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_412_cantidad_vehiculo_de_transporte",
    "13.4.75 Cantidad - Vehículo de transporte",
    "number",
    "NO",
    "",
    373
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_413_valor_de_compra_vehiculo_de_transporte",
    "13.4.76 Valor de compra - Vehículo de transporte",
    "number",
    "NO",
    "",
    374
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_414_anos_de_uso_vehiculo_de_transporte",
    "13.4.77 Años de uso - Vehículo de transporte",
    "number",
    "NO",
    "",
    375
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_415_cantidad_fosa",
    "13.4.78 Cantidad - Fosa",
    "number",
    "NO",
    "",
    376
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_416_valor_de_compra_fosa",
    "13.4.79 Valor de compra - Fosa",
    "number",
    "NO",
    "",
    377
  ],
  [
    "13. Crédito e implementos productivos / 13.1 Crédito e implementos",
    "excel_417_anos_de_uso_fosa",
    "13.4.80 Años de uso - Fosa",
    "number",
    "NO",
    "",
    378
  ],
  [
    "14. Organización comunitaria / 14.1 Organización",
    "excel_418_fondos_propios",
    "14.1.1 Fondos propios",
    "radio",
    "NO",
    "excel_col_418_opciones",
    379
  ],
  [
    "14. Organización comunitaria / 14.1 Organización",
    "excel_419_servicios_que_brinda_a_los_socios",
    "14.1.2 Servicios que brinda a los socios",
    "multiselect",
    "NO",
    "excel_col_419_opciones",
    380
  ],
  [
    "14. Organización comunitaria / 14.1 Organización",
    "excel_420_otros_servicios_que_brinda_a_los_socios",
    "14.1.3 Otros - Servicios que brinda a los socios",
    "text",
    "NO",
    "",
    381
  ],
  [
    "14. Organización comunitaria / 14.1 Organización",
    "excel_421_tipo_de_organizacion",
    "14.1.4 Tipo de organización",
    "radio",
    "NO",
    "excel_col_421_opciones",
    382
  ],
  [
    "14. Organización comunitaria / 14.1 Organización",
    "excel_422_miembros_que_participan_en_comite",
    "14.1.5 Miembros que participan en Comité",
    "radio",
    "NO",
    "excel_col_422_opciones",
    383
  ],
  [
    "14. Organización comunitaria / 14.1 Organización",
    "excel_423_antiguedad",
    "14.1.6 Antigüedad",
    "text",
    "NO",
    "",
    384
  ],
  [
    "14. Organización comunitaria / 14.1 Organización",
    "excel_424_miembros_que_participan_en_asociacion",
    "14.1.7 Miembros que participan en Asociación",
    "radio",
    "NO",
    "excel_col_424_opciones",
    385
  ],
  [
    "14. Organización comunitaria / 14.1 Organización",
    "excel_425_antiguedad",
    "14.1.8 Antigüedad",
    "text",
    "NO",
    "",
    386
  ],
  [
    "14. Organización comunitaria / 14.1 Organización",
    "excel_426_miembros_que_participan_en_cooperativa",
    "14.1.9 Miembros que participan en Cooperativa",
    "radio",
    "NO",
    "excel_col_426_opciones",
    387
  ],
  [
    "14. Organización comunitaria / 14.1 Organización",
    "excel_427_antiguedad",
    "14.1.10 Antigüedad",
    "text",
    "NO",
    "",
    388
  ],
  [
    "14. Organización comunitaria / 14.1 Organización",
    "excel_428_miembros_que_participan_comision_vecinal",
    "14.1.11 Miembros que participan Comisión vecinal",
    "radio",
    "NO",
    "excel_col_428_opciones",
    389
  ],
  [
    "14. Organización comunitaria / 14.1 Organización",
    "excel_429_antiguedad",
    "14.1.12 Antigüedad",
    "text",
    "NO",
    "",
    390
  ],
  [
    "14. Organización comunitaria / 14.1 Organización",
    "excel_430_miembros_que_participan_en_otros",
    "14.1.13 Miembros que participan en Otros",
    "radio",
    "NO",
    "excel_col_430_opciones",
    391
  ],
  [
    "14. Organización comunitaria / 14.1 Organización",
    "excel_431_antiguedad",
    "14.1.14 Antigüedad",
    "text",
    "NO",
    "",
    392
  ]
];
