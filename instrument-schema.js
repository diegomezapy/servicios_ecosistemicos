(function () {
  var yesNo = [
    { value: 'SI', label: 'Si' },
    { value: 'NO', label: 'No' }
  ];

  var catalogs = {
    comunidad_indigena: [
      { value: 'Takuarita', label: 'Takuarita' },
      { value: "Vy'a Renda", label: "Vy'a Renda" },
      { value: 'Takuarendyju', label: 'Takuarendyju' },
      { value: 'Otros', label: 'Otros' }
    ],
    pueblo: [
      { value: 'Mbya Guarani', label: 'Mbya Guarani' },
      { value: 'Pai Tavytera', label: 'Pai Tavytera' },
      { value: 'Otros', label: 'Otros' }
    ],
    distrito: [
      { value: 'Sargento Jose Felix Lopez', label: 'Sargento Jose Felix Lopez / Puentesino' },
      { value: 'Concepcion', label: 'Concepcion' },
      { value: 'Belen', label: 'Belen' },
      { value: 'Horqueta', label: 'Horqueta' },
      { value: 'Otros', label: 'Otros' }
    ],
    si_no: yesNo,
    disponibilidad: [
      { value: 'Suficiente', label: 'Suficiente' },
      { value: 'Regular', label: 'Regular' },
      { value: 'Insuficiente', label: 'Insuficiente' },
      { value: 'No sabe', label: 'No sabe / no responde' }
    ],
    frecuencia: [
      { value: 'Diaria', label: 'Diaria' },
      { value: 'Semanal', label: 'Semanal' },
      { value: 'Quincenal', label: 'Quincenal' },
      { value: 'Mensual', label: 'Mensual' },
      { value: 'Estacional', label: 'Estacional' },
      { value: 'Ocasional', label: 'Ocasional' },
      { value: 'No realiza', label: 'No realiza' }
    ],
    destino: [
      { value: 'Autoconsumo', label: 'Autoconsumo' },
      { value: 'Venta', label: 'Venta' },
      { value: 'Intercambio', label: 'Intercambio / trueque' },
      { value: 'Uso comunitario', label: 'Uso comunitario' },
      { value: 'Otros', label: 'Otros' }
    ],
    fuente_alimentos: [
      { value: 'Produccion propia', label: 'Produccion propia' },
      { value: 'Compra', label: 'Compra' },
      { value: 'Donacion', label: 'Donacion' },
      { value: 'Trueque', label: 'Trueque' },
      { value: 'Recoleccion', label: 'Recoleccion del entorno' },
      { value: 'Otros', label: 'Otros' }
    ],
    lugar_recurso: [
      { value: 'Comunidad', label: 'Dentro de la comunidad' },
      { value: 'Estancias vecinas', label: 'Estancias vecinas' },
      { value: 'Propiedades Paracel', label: 'Propiedades Paracel' },
      { value: 'Arroyo/rio/naciente', label: 'Arroyo, rio o naciente' },
      { value: 'Mercado/local', label: 'Mercado o comercio local' },
      { value: 'Otros', label: 'Otros' }
    ],
    metodo_coccion: [
      { value: 'Fogon', label: 'Fogon' },
      { value: 'Lena al ras del suelo', label: 'Lena al ras del suelo' },
      { value: 'Lena con tripode', label: 'Lena con cocina/tripode' },
      { value: 'Gas', label: 'Gas' },
      { value: 'Electricidad', label: 'Electricidad' },
      { value: 'Otros', label: 'Otros' }
    ],
    fuente_agua: [
      { value: 'Red comunitaria', label: 'Red comunitaria' },
      { value: 'Pozo', label: 'Pozo' },
      { value: 'Naciente', label: 'Naciente' },
      { value: 'Arroyo', label: 'Arroyo' },
      { value: 'Rio', label: 'Rio' },
      { value: 'Tajamar', label: 'Tajamar' },
      { value: 'Compra', label: 'Compra' },
      { value: 'Otros', label: 'Otros' }
    ],
    uso_madera: [
      { value: 'Cocina', label: 'Cocina' },
      { value: 'Construccion', label: 'Construccion' },
      { value: 'Cercos', label: 'Cercos' },
      { value: 'Herramientas', label: 'Herramientas' },
      { value: 'Venta', label: 'Venta' },
      { value: 'Otros', label: 'Otros' }
    ],
    metodo_madera: [
      { value: 'Hacha', label: 'Hacha' },
      { value: 'Machete', label: 'Machete' },
      { value: 'Motosierra', label: 'Motosierra' },
      { value: 'Compra', label: 'Compra' },
      { value: 'Recoleccion manual', label: 'Recoleccion manual' },
      { value: 'Otros', label: 'Otros' }
    ],
    uso_recursos: [
      { value: 'Alimento', label: 'Alimento' },
      { value: 'Medicina', label: 'Medicina tradicional' },
      { value: 'Artesania', label: 'Artesania' },
      { value: 'Construccion', label: 'Construccion' },
      { value: 'Venta', label: 'Venta' },
      { value: 'Ritual/cultural', label: 'Uso ritual o cultural' },
      { value: 'Otros', label: 'Otros' }
    ],
    estancias: [
      { value: 'Trementina', label: 'Trementina' },
      { value: 'Gavilan', label: 'Gavilan' },
      { value: 'Zanja Moroti', label: 'Zanja Moroti' },
      { value: 'Hermosa', label: 'Hermosa' },
      { value: 'Soledad', label: 'Soledad' },
      { value: 'Recalde Cue', label: 'Recalde Cue' },
      { value: 'Rancho Z', label: 'Rancho Z' },
      { value: 'Mandyju', label: 'Mandyju' },
      { value: 'San Liberato', label: 'San Liberato' },
      { value: 'Otros', label: 'Otros' }
    ],
    tipo_vivienda: [
      { value: 'Material', label: 'Material' },
      { value: 'Madera', label: 'Madera' },
      { value: 'Mixta', label: 'Mixta' },
      { value: 'Precaria', label: 'Precaria' },
      { value: 'Otros', label: 'Otros' }
    ],
    escolaridad: [
      { value: 'Sin instruccion', label: 'Sin instruccion' },
      { value: 'Escolar', label: 'Escolar' },
      { value: 'Nivel medio', label: 'Nivel medio' },
      { value: 'Superior', label: 'Superior' },
      { value: 'Sin edad escolar', label: 'Sin edad escolar' },
      { value: 'No responde', label: 'No responde' }
    ]
  };

  function f(name, label, type, opts) {
    return Object.assign({ name: name, label: label, type: type || 'text' }, opts || {});
  }

  var sections = [
    {
      id: 'identificacion',
      title: 'Identificacion y consentimiento',
      description: 'Datos minimos para ubicar la ficha, versionar el relevamiento y documentar la consulta.',
      fields: [
        f('fecha_relevamiento', 'Fecha del relevamiento', 'date', { required: true }),
        f('encuestador', 'Persona encuestadora', 'text', { required: true }),
        f('comunidad_indigena', 'Comunidad indigena', 'select', { catalog: 'comunidad_indigena', required: true, otherField: 'comunidad_indigena_otro' }),
        f('comunidad_indigena_otro', 'Otra comunidad', 'text', { showWhen: { field: 'comunidad_indigena', contains: 'Otros' } }),
        f('pueblo', 'Pueblo', 'select', { catalog: 'pueblo', otherField: 'pueblo_otro' }),
        f('pueblo_otro', 'Otro pueblo', 'text', { showWhen: { field: 'pueblo', contains: 'Otros' } }),
        f('distrito', 'Distrito', 'select', { catalog: 'distrito', required: true, otherField: 'distrito_otro' }),
        f('distrito_otro', 'Otro distrito', 'text', { showWhen: { field: 'distrito', contains: 'Otros' } }),
        f('lider_comunitario', 'Lider/lideresa de referencia', 'text'),
        f('nombre_representante', 'Nombre del representante de la familia', 'text', { required: true }),
        f('reside_desde', 'Reside en el asentamiento desde', 'number', { min: 1800, max: 2100 }),
        f('comunidades_frecuenta', 'Comunidades que frecuenta', 'text'),
        f('consentimiento', 'Se explico y acepto la consulta previa, libre e informada', 'radio', { catalog: 'si_no', required: true })
      ]
    },
    {
      id: 'ubicacion_vivienda',
      title: 'Ubicacion, vivienda y servicios',
      description: 'Condiciones de vivienda, servicios basicos y coordenadas de la entrevista.',
      fields: [
        f('latitud', 'Latitud', 'number', { step: 'any' }),
        f('longitud', 'Longitud', 'number', { step: 'any' }),
        f('precision_gps', 'Precision GPS estimada (m)', 'number', { step: 'any' }),
        f('referencia_ubicacion', 'Referencia o descripcion de ubicacion', 'textarea'),
        f('tipo_vivienda', 'Tipo de vivienda', 'select', { catalog: 'tipo_vivienda', otherField: 'tipo_vivienda_otro' }),
        f('tipo_vivienda_otro', 'Otro tipo de vivienda', 'text', { showWhen: { field: 'tipo_vivienda', contains: 'Otros' } }),
        f('material_pared', 'Material principal de paredes', 'text'),
        f('material_piso', 'Material principal del piso', 'text'),
        f('material_techo', 'Material principal del techo', 'text'),
        f('luz_electrica', 'Disponibilidad de luz electrica', 'radio', { catalog: 'si_no' }),
        f('cuenta_bano', 'Cuenta con bano', 'radio', { catalog: 'si_no' }),
        f('tipo_desague', 'Tipo de desague sanitario', 'text'),
        f('fuente_agua_hogar', 'Fuente principal de agua del hogar', 'multiselect', { catalog: 'fuente_agua', otherField: 'fuente_agua_hogar_otro' }),
        f('fuente_agua_hogar_otro', 'Otra fuente de agua del hogar', 'text', { showWhen: { field: 'fuente_agua_hogar', contains: 'Otros' } }),
        f('agua_24_horas', 'Tiene agua disponible las 24 horas', 'radio', { catalog: 'si_no' })
      ]
    },
    {
      id: 'alimentos',
      title: 'Alimentos y recursos del entorno',
      description: 'Fuentes, lugares, prioridades y metodos de preparacion de alimentos.',
      fields: [
        f('fuente_alimentos', 'Fuentes de alimentos', 'multiselect', { catalog: 'fuente_alimentos', required: true, otherField: 'fuente_alimentos_otro' }),
        f('fuente_alimentos_otro', 'Otra fuente de alimentos', 'text', { showWhen: { field: 'fuente_alimentos', contains: 'Otros' } }),
        f('lugar_obtencion_alimentos', 'Lugar de obtencion de alimentos', 'multiselect', { catalog: 'lugar_recurso', otherField: 'lugar_obtencion_alimentos_otro' }),
        f('lugar_obtencion_alimentos_otro', 'Otro lugar de obtencion', 'text', { showWhen: { field: 'lugar_obtencion_alimentos', contains: 'Otros' } }),
        f('prioridad_alimentos', 'Orden de prioridad de las fuentes de alimentos', 'textarea', { placeholder: 'Ej.: 1 produccion propia, 2 compra, 3 recoleccion...' }),
        f('metodo_coccion', 'Metodos de coccion de alimentos', 'multiselect', { catalog: 'metodo_coccion', otherField: 'metodo_coccion_otro' }),
        f('metodo_coccion_otro', 'Otro metodo de coccion', 'text', { showWhen: { field: 'metodo_coccion', contains: 'Otros' } }),
        f('observaciones_alimentos', 'Observaciones sobre alimentos', 'textarea')
      ]
    },
    {
      id: 'agua',
      title: 'Agua',
      description: 'Acceso a agua natural y domestica, uso territorial, suficiencia y riesgos.',
      fields: [
        f('fuente_agua_natural', 'Fuentes naturales de agua usadas', 'multiselect', { catalog: 'fuente_agua', otherField: 'fuente_agua_natural_otro' }),
        f('fuente_agua_natural_otro', 'Otra fuente natural de agua', 'text', { showWhen: { field: 'fuente_agua_natural', contains: 'Otros' } }),
        f('fuente_agua_beber', 'Fuente principal de agua para beber', 'multiselect', { catalog: 'fuente_agua' }),
        f('tipo_acceso_agua', 'Tipo de acceso al agua para beber', 'text'),
        f('propiedades_agua', 'Propiedades/estancias visitadas para acceder al agua', 'multiselect', { catalog: 'estancias', otherField: 'propiedades_agua_otro' }),
        f('propiedades_agua_otro', 'Otras propiedades para agua', 'text', { showWhen: { field: 'propiedades_agua', contains: 'Otros' } }),
        f('frecuencia_agua', 'Frecuencia de acceso a fuentes de agua', 'select', { catalog: 'frecuencia' }),
        f('suficiente_agua', 'Percepcion de disponibilidad de agua', 'select', { catalog: 'disponibilidad' }),
        f('cambios_agua', 'Cambios percibidos en acceso/disponibilidad de agua', 'textarea'),
        f('riesgos_agua', 'Riesgos percibidos durante el acceso al agua', 'textarea')
      ]
    },
    {
      id: 'madera',
      title: 'Madera',
      description: 'Uso, especies, metodos, cantidades, lugares y disponibilidad.',
      fields: [
        f('usa_madera', 'Usa madera de origen natural', 'radio', { catalog: 'si_no' }),
        f('lugar_madera', 'Lugar de obtencion de madera', 'multiselect', { catalog: 'lugar_recurso', otherField: 'lugar_madera_otro' }),
        f('lugar_madera_otro', 'Otro lugar de obtencion de madera', 'text', { showWhen: { field: 'lugar_madera', contains: 'Otros' } }),
        f('uso_madera', 'Uso que da a la madera', 'multiselect', { catalog: 'uso_madera', otherField: 'uso_madera_otro' }),
        f('uso_madera_otro', 'Otro uso de la madera', 'text', { showWhen: { field: 'uso_madera', contains: 'Otros' } }),
        f('especies_madera', 'Especies de flora utilizadas como madera', 'textarea'),
        f('metodo_madera', 'Metodos para obtener madera', 'multiselect', { catalog: 'metodo_madera', otherField: 'metodo_madera_otro' }),
        f('metodo_madera_otro', 'Otro metodo para obtener madera', 'text', { showWhen: { field: 'metodo_madera', contains: 'Otros' } }),
        f('cantidad_madera', 'Cantidad de madera utilizada', 'text'),
        f('meses_madera', 'Meses del ano en que accede a madera', 'text'),
        f('dias_semana_madera', 'Dias por semana que accede al recurso', 'number', { min: 0, max: 7 }),
        f('suficiente_madera', 'Percepcion de disponibilidad de madera', 'select', { catalog: 'disponibilidad' }),
        f('propiedades_madera', 'Propiedades/estancias visitadas para acceder a madera', 'multiselect', { catalog: 'estancias', otherField: 'propiedades_madera_otro' }),
        f('propiedades_madera_otro', 'Otras propiedades para madera', 'text', { showWhen: { field: 'propiedades_madera', contains: 'Otros' } }),
        f('cambios_madera', 'Cambios percibidos en acceso/disponibilidad de madera', 'textarea'),
        f('riesgos_madera', 'Riesgos identificados en el acceso a madera', 'textarea')
      ]
    },
    {
      id: 'recursos_no_maderables',
      title: 'Recursos silvestres no maderables',
      description: 'Frutos, semillas, plantas medicinales, fibras y otros recursos.',
      fields: [
        f('recolecta_recursos', 'Recolecta recursos silvestres no maderables', 'radio', { catalog: 'si_no' }),
        f('especies_recursos', 'Especies recolectadas', 'textarea', { placeholder: 'Ej.: guavira, aratiku, mbokaja, plantas medicinales...' }),
        f('uso_recursos', 'Usos de los recursos recolectados', 'multiselect', { catalog: 'uso_recursos', otherField: 'uso_recursos_otro' }),
        f('uso_recursos_otro', 'Otro uso de recursos', 'text', { showWhen: { field: 'uso_recursos', contains: 'Otros' } }),
        f('calendario_recursos', 'Calendario o meses de recoleccion', 'text'),
        f('frecuencia_recursos', 'Frecuencia de acceso', 'select', { catalog: 'frecuencia' }),
        f('cantidad_recursos', 'Cantidad aproximada recolectada por salida', 'text'),
        f('lugar_recursos', 'Lugar de recoleccion', 'multiselect', { catalog: 'lugar_recurso', otherField: 'lugar_recursos_otro' }),
        f('lugar_recursos_otro', 'Otro lugar de recoleccion', 'text', { showWhen: { field: 'lugar_recursos', contains: 'Otros' } }),
        f('propiedades_recursos', 'Propiedades/estancias visitadas', 'multiselect', { catalog: 'estancias', otherField: 'propiedades_recursos_otro' }),
        f('propiedades_recursos_otro', 'Otras propiedades para recoleccion', 'text', { showWhen: { field: 'propiedades_recursos', contains: 'Otros' } }),
        f('suficiente_recursos', 'Percepcion de disponibilidad', 'select', { catalog: 'disponibilidad' }),
        f('cambios_recursos', 'Cambios percibidos', 'textarea')
      ]
    },
    {
      id: 'pesca_caza',
      title: 'Pesca y caza',
      description: 'Practicas de pesca y caza, especies, lugares, destino y percepciones.',
      fields: [
        f('realiza_pesca', 'Realiza pesca', 'radio', { catalog: 'si_no' }),
        f('especies_pesca', 'Especies de peces registradas', 'textarea'),
        f('destino_pesca', 'Destino de la pesca', 'multiselect', { catalog: 'destino' }),
        f('cantidad_pesca', 'Cantidad aproximada de pesca', 'text'),
        f('frecuencia_pesca', 'Frecuencia de pesca', 'select', { catalog: 'frecuencia' }),
        f('distancia_pesca', 'Distancia o zona recorrida para pesca', 'text'),
        f('tiempo_pesca', 'Tiempo dedicado por ocasion a pesca', 'text'),
        f('propiedades_pesca', 'Propiedades/estancias para pesca', 'multiselect', { catalog: 'estancias', otherField: 'propiedades_pesca_otro' }),
        f('propiedades_pesca_otro', 'Otras propiedades para pesca', 'text', { showWhen: { field: 'propiedades_pesca', contains: 'Otros' } }),
        f('cambios_pesca', 'Cambios percibidos en pesca', 'textarea'),
        f('realiza_caza', 'Realiza caza', 'radio', { catalog: 'si_no' }),
        f('especies_caza', 'Especies de fauna terrestre registradas', 'textarea'),
        f('destino_caza', 'Destino de la caza', 'multiselect', { catalog: 'destino' }),
        f('cantidad_caza', 'Cantidad aproximada de caza', 'text'),
        f('frecuencia_caza', 'Frecuencia de caza', 'select', { catalog: 'frecuencia' }),
        f('distancia_caza', 'Distancia o zona recorrida para caza', 'text'),
        f('tiempo_caza', 'Tiempo dedicado por ocasion a caza', 'text'),
        f('propiedades_caza', 'Propiedades/estancias para caza', 'multiselect', { catalog: 'estancias', otherField: 'propiedades_caza_otro' }),
        f('propiedades_caza_otro', 'Otras propiedades para caza', 'text', { showWhen: { field: 'propiedades_caza', contains: 'Otros' } }),
        f('cambios_caza', 'Cambios percibidos en caza', 'textarea')
      ]
    },
    {
      id: 'miel_artesania',
      title: 'Miel y artesania',
      description: 'Recoleccion de miel, insumos de artesania y relacion con el territorio.',
      fields: [
        f('recolecta_miel', 'Recolecta miel', 'radio', { catalog: 'si_no' }),
        f('cantidad_miel', 'Cantidad aproximada de miel', 'text'),
        f('destino_miel', 'Destino de la miel', 'multiselect', { catalog: 'destino' }),
        f('frecuencia_miel', 'Frecuencia de recoleccion de miel', 'select', { catalog: 'frecuencia' }),
        f('distancia_miel', 'Distancia o zona recorrida para miel', 'text'),
        f('propiedades_miel', 'Propiedades/estancias para miel', 'multiselect', { catalog: 'estancias', otherField: 'propiedades_miel_otro' }),
        f('propiedades_miel_otro', 'Otras propiedades para miel', 'text', { showWhen: { field: 'propiedades_miel', contains: 'Otros' } }),
        f('cambios_miel', 'Cambios percibidos en miel', 'textarea'),
        f('realiza_artesania', 'Realiza artesania', 'radio', { catalog: 'si_no' }),
        f('insumos_artesania', 'Insumos usados para artesania', 'textarea'),
        f('destino_artesania', 'Destino de la artesania', 'multiselect', { catalog: 'destino' }),
        f('frecuencia_artesania', 'Frecuencia de actividad artesanal', 'select', { catalog: 'frecuencia' }),
        f('propiedades_artesania', 'Propiedades/estancias para insumos de artesania', 'multiselect', { catalog: 'estancias', otherField: 'propiedades_artesania_otro' }),
        f('propiedades_artesania_otro', 'Otras propiedades para artesania', 'text', { showWhen: { field: 'propiedades_artesania', contains: 'Otros' } }),
        f('observaciones_artesania', 'Observaciones sobre artesania', 'textarea')
      ]
    },
    {
      id: 'produccion_organizacion',
      title: 'Produccion, organizacion social y documentacion',
      description: 'Medios de produccion, roles domesticos, participacion y documentacion personal.',
      fields: [
        f('rubros_agricolas', 'Rubros agricolas o chacra familiar', 'textarea'),
        f('animales_cria', 'Animales de cria o ganaderia familiar', 'textarea'),
        f('canales_venta', 'Canales de venta o intercambio', 'textarea'),
        f('implementos_productivos', 'Implementos e infraestructura productiva', 'textarea'),
        f('participan_mujeres_aty', 'Participan las mujeres en el Aty Guasu', 'radio', { catalog: 'si_no' }),
        f('participacion_mujeres_hogar', 'Participacion de mujeres en decisiones del hogar', 'textarea'),
        f('responsable_cocinar', 'Persona responsable de cocinar en el hogar', 'text'),
        f('responsable_lavar', 'Persona responsable de lavar ropa en el hogar', 'text'),
        f('responsable_limpiar', 'Persona responsable de limpiar la casa', 'text'),
        f('visitas_otras_comunidades', 'Recibe visitas de personas de otras comunidades', 'radio', { catalog: 'si_no' }),
        f('origen_visitantes', 'Comunidad de origen de visitantes', 'text'),
        f('parentesco_visitantes', 'Parentesco o vinculo de visitantes', 'text'),
        f('carnet_indigena', 'Cuenta con carnet indigena', 'radio', { catalog: 'si_no' }),
        f('cedula_identidad', 'Cuenta con cedula de identidad', 'radio', { catalog: 'si_no' }),
        f('alfabetizacion', 'Alfabetizacion', 'radio', { catalog: 'si_no' }),
        f('escolaridad', 'Nivel de escolaridad', 'select', { catalog: 'escolaridad' }),
        f('titulacion_academica', 'Cuenta con titulacion academica', 'radio', { catalog: 'si_no' })
      ]
    },
    {
      id: 'percepcion_cierre',
      title: 'Percepciones, riesgos y cierre',
      description: 'Sintesis de cambios, amenazas, estrategias y recomendaciones locales.',
      fields: [
        f('cambios_generales', 'Cambios generales percibidos desde el relevamiento anterior', 'textarea'),
        f('amenazas_territorio', 'Amenazas, presiones o transformaciones del entorno', 'textarea'),
        f('estrategias_escasez', 'Estrategias si un recurso escasea', 'textarea'),
        f('recomendaciones_comunidad', 'Recomendaciones expresadas por la comunidad/familia', 'textarea'),
        f('observaciones_generales', 'Observaciones generales de la persona encuestadora', 'textarea'),
        f('evidencias_descripcion', 'Descripcion de fotografias, notas o evidencias asociadas', 'textarea')
      ]
    }
  ];

  window.SE_INSTRUMENT = {
    version: '2026-01',
    source: 'Actualizacion de Servicios Ecosistemicos ATP-Paracel 2025 y base Excel asociada',
    catalogs: catalogs,
    sections: sections
  };
})();
