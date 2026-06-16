(function () {
  window.SE_HISTORICAL_MAP = {
    version: '2026-06-16',
    title: 'Relevamiento anterior ATP-Paracel 2025',
    summary: '86 registros historicos tomados en tres comunidades indigenas.',
    sourceRecords: 'Base Excel ATP-Paracel, hoja Encuesta general, columna Comunidad Indigena.',
    sourceGis: 'GIS PARACEL (NICO) / Comunidades Paracel / Comunidades Componente Indigenas / Comunidades_Indigenas_Paracel.shp',
    crs: 'Centroides convertidos desde EPSG:32721 a WGS84.',
    totalRecords: 86,
    featureCollection: {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {
            id: 'takuarita',
            comunidad: 'Takuarita',
            registros: 46,
            distrito: 'Sgto. Jose Felix Lopez',
            departamento: 'Concepcion',
            pueblo: 'Ava Guarani',
            familia: 'Guarani',
            viviendasGis: 25,
            gisNombre: 'TAKUARITA',
            gisComunidad: 'TAKUARITA',
            labelDx: 24,
            labelDy: -38,
            color: '#0f766e'
          },
          geometry: { type: 'Point', coordinates: [-56.982794, -22.573013] }
        },
        {
          type: 'Feature',
          properties: {
            id: 'vya-renda',
            comunidad: "Vy'a Renda",
            registros: 36,
            distrito: 'Concepcion',
            departamento: 'Concepcion',
            pueblo: 'Mbya',
            familia: 'Guarani',
            viviendasGis: 24,
            gisNombre: "VY'A RENDA BOQUERON",
            gisComunidad: "VY'A RENDA BOQUERON",
            labelDx: -254,
            labelDy: -104,
            color: '#0891b2'
          },
          geometry: { type: 'Point', coordinates: [-56.854989, -22.867575] }
        },
        {
          type: 'Feature',
          properties: {
            id: 'takuarendyju',
            comunidad: 'Takuarendyju',
            registros: 4,
            distrito: 'Concepcion',
            departamento: 'Concepcion',
            pueblo: 'Mbya',
            familia: 'Guarani',
            viviendasGis: 24,
            gisNombre: 'TAKUARENDYJU',
            gisComunidad: "VY'A RENDA BOQUERON",
            labelDx: -254,
            labelDy: -24,
            color: '#d99a18'
          },
          geometry: { type: 'Point', coordinates: [-56.854636, -22.87548] }
        }
      ]
    }
  };
})();
