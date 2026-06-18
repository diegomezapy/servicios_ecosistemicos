from __future__ import annotations

import json
import re
import unicodedata
from collections import OrderedDict
from pathlib import Path

import openpyxl


ROOT = Path(__file__).resolve().parents[1]
PROJECT_ROOT = ROOT.parent
OUTPUT_SCHEMA = ROOT / "instrument-schema.js"
OUTPUT_COVERAGE = ROOT / "docs" / "cobertura_instrumento_excel_2026-06-17.md"
OUTPUT_GAS_INSTRUMENT = ROOT / "gas" / "InstrumentGenerated.gs"

APP_INSTRUMENT_VERSION = "2026-03"
SOURCE_COLUMN_START = 4
SOURCE_COLUMN_END = 433


def latest_workbook() -> Path:
    books = sorted(PROJECT_ROOT.glob("*.xlsx"), key=lambda p: p.stat().st_mtime, reverse=True)
    if not books:
      raise FileNotFoundError(f"No se encontraron Excel en {PROJECT_ROOT}")
    return books[0]


def text(value) -> str:
    return "" if value is None else str(value).strip()


def compact(value: str) -> str:
    value = re.sub(r"\s+", " ", text(value).replace("\n", " | ")).strip()
    fixes = {
        "Producion": "Producción",
        "Produccion": "Producción",
        "Donacion": "Donación",
        "Fogon": "Fogón",
        "Parentezco": "Parentesco",
        "Antiguedad": "Antigüedad",
        "Artesania": "Artesanía",
        "Adoble": "Adobe",
        "Cédito": "Crédito",
        "lavivienda": "la vivienda",
        "totoal": "total",
        "mensulaes": "mensuales",
        "guaranies": "guaraníes",
        "Enrevistado": "Entrevistado",
        "Esribir": "Escribir",
        "SÏ": "Sí",
        "respondio": "respondió",
        "Asada": "Azada",
        "Sembra de riego": "Sistema de riego",
        "Sembra para siembra directa": "Sembradora para siembra directa",
        "Foisa": "Fosa",
        "organizacion": "organización",
        "si ": "sí ",
        "artesania_especies": "Artesanía - especies",
        "fuente de credito": "fuente de crédito",
    }
    for src, dst in fixes.items():
        value = value.replace(src, dst)
    value = re.sub(r'Consume\s+"([^"]+)"', lambda m: "Consume " + compact(m.group(1)).lower(), value)
    value = re.sub(r'Vende\s+"([^"]+)"', lambda m: "Vende " + compact(m.group(1)).lower(), value)
    value = re.sub(r'Frecuencia\s+"([^"]+)"', lambda m: "Frecuencia de " + compact(m.group(1)).lower(), value)
    value = re.sub(r'Cantidad\s*\(kg/l\)\s*"([^"]+)"', lambda m: "Cantidad de " + compact(m.group(1)).lower() + " (kg/l)", value)
    value = re.sub(r'Distancia a la redonda, zona de recorrido\.\s*"([^"]+)"', lambda m: "Distancia a la redonda de " + compact(m.group(1)).lower(), value)
    value = re.sub(r'Lugar de recorrido(?:\s+de){0,4}\s*"?([^"]+)"?', lambda m: "Lugar de recorrido de " + compact(m.group(1)).lower(), value)
    value = re.sub(r'Nombre de la estancia \((?:si|sí) aplica\)\s*"?([^"]*)"?', lambda m: "Nombre de la estancia" + (" - " + compact(m.group(1)).lower() if compact(m.group(1)) else ""), value)
    value = re.sub(r'Zona de actividad \(ejemplo zona noroeste\)\s*"?([^"]*)"?', lambda m: "Zona de actividad" + (" - " + compact(m.group(1)).lower() if compact(m.group(1)) else ""), value)
    value = re.sub(r'Observaciones y detalles sobre la actividad de\s+', "Observaciones de ", value)
    value = re.sub(r'Cuánto tiempo dedica en cada ocasión\s+"([^"]+)"', lambda m: "Tiempo dedicado a " + compact(m.group(1)).lower(), value)
    value = re.sub(r'Tiempo que dedica en cada ocasión a la\s+', "Tiempo dedicado a ", value)
    value = value.replace('Recolección de Artesanía', 'Artesanía')
    value = value.replace('Recolección de alimentos alimentos', 'Recolección de alimentos')
    value = re.sub(r'\bde\s+(?:de\s+)+', 'de ', value)
    value = value.replace('  ', ' ')
    return value.strip()


def slug(value: str, fallback: str = "campo") -> str:
    value = compact(value).lower()
    value = unicodedata.normalize("NFD", value)
    value = "".join(ch for ch in value if unicodedata.category(ch) != "Mn")
    value = re.sub(r"[^a-z0-9]+", "_", value).strip("_")
    value = re.sub(r"_+", "_", value)
    return value[:54] or fallback


def unique_name(base: str, used: set[str]) -> str:
    base = slug(base)
    name = base
    idx = 2
    while name in used:
        name = f"{base}_{idx}"
        idx += 1
    used.add(name)
    return name


def parse_options(raw: str) -> list[dict[str, str]]:
    raw = compact(raw)
    if not raw or raw.lower() in {"escribir", "escribir ", "seleccionar", "esribir"}:
        return []
    matches = list(re.finditer(r"(?<!\d)(\d+)\s*(?:[:→=])\s*([^|]+?)(?=(?:\s*\|\s*\d+\s*(?:[:→=]))|$)", raw))
    options = []
    for match in matches:
        code = match.group(1).strip()
        label = compact(match.group(2))
        label = re.sub(r"\s+", " ", label).strip(" .;\t")
        if not label:
            continue
        if code == "1" and label.lower() in {"si", "sí", "si cuenta con producción ganadera", "si cuenta con este tipo de ganado"}:
            label = "Sí"
        if code == "2" and label.lower() in {"no", "no cuenta con producción ganadera", "no cuenta con este tipo de ganado"}:
            label = "No"
        label = label[0].upper() + label[1:] if label else label
        value = f"{code}: {label}"
        options.append({"value": value, "label": value})
    seen = set()
    deduped = []
    for option in options:
        if option["value"] in seen:
            continue
        seen.add(option["value"])
        deduped.append(option)
    return deduped


def is_numeric_field(label: str, instruction: str) -> bool:
    blob = f"{label} {instruction}".lower()
    if "meses del año" in blob:
        return False
    numeric_words = [
        "cantidad", "kg", "litro", "hectárea", "hectarea", "superficie",
        "volumen", "precio", "ingreso", "gasto", "guaran", "años", "dias",
        "días", "valor", "total", "piezas", "dormitorio", "cuánto vendió",
    ]
    return any(word in blob for word in numeric_words)


def is_long_text(label: str, instruction: str) -> bool:
    blob = f"{label} {instruction}".lower()
    return any(word in blob for word in [
        "observaciones", "descripción", "descripcion", "forma en que",
        "riesgo", "zona de actividad", "especies", "detalle",
    ])


def section_definitions():
    definitions = OrderedDict([
        ("identificacion", {"title": "1. Identificación de la ficha", "description": "Datos de comunidad, hogar, entrevistado y ubicación de la ficha.", "icon": "clipboard"}),
        ("alimentos", {"title": "2. Alimentación, cocción y medicamentos", "description": "Fuentes, lugares, prioridades de alimentos, cocción y acceso a medicamentos.", "icon": "leaf"}),
        ("conectividad", {"title": "3. Conectividad y bienes del hogar", "description": "Comunicación, señal, compañía telefónica y electrodomésticos.", "icon": "phone"}),
        ("vivienda", {"title": "4. Vivienda y saneamiento", "description": "Tipo de vivienda, materiales, luz, baño y desagüe sanitario.", "icon": "home"}),
        ("agua", {"title": "5. Agua del hogar y fuentes naturales", "description": "Agua para el hogar, consumo, acceso a fuentes naturales y cambios percibidos.", "icon": "water"}),
        ("madera", {"title": "6. Madera de origen natural", "description": "Obtención, uso, frecuencia, disponibilidad y riesgos asociados a la madera.", "icon": "tree"}),
        ("recursos", {"title": "7. Recursos naturales no maderables", "description": "Frutos, semillas, plantas y otros recursos del entorno natural.", "icon": "sprout"}),
        ("actividades", {"title": "8. Pesca, caza, artesanía y miel", "description": "Actividades de aprovechamiento, consumo, venta, recorrido y detalle operativo.", "icon": "activity"}),
        ("genero", {"title": "9. Género, cuidados y visitas", "description": "Participación, roles del hogar, crianza y vínculos con otras comunidades.", "icon": "users"}),
        ("tierra_ingresos", {"title": "10. Uso de tierra e ingresos", "description": "Superficie por uso productivo y fuentes de ingreso del hogar.", "icon": "chart"}),
        ("agricultura", {"title": "11. Producción agrícola y asistencia técnica", "description": "Cultivos, producción, destino, comercialización y asistencia técnica.", "icon": "wheat"}),
        ("ganaderia", {"title": "12. Producción ganadera", "description": "Tipos de ganado, destino, venta, ingresos y gastos por rubro.", "icon": "layers"}),
        ("credito_implementos", {"title": "13. Crédito e implementos productivos", "description": "Crédito, fuentes, implementos manuales, tracción animal y otros activos.", "icon": "tool"}),
        ("organizacion", {"title": "14. Organización comunitaria", "description": "Fondos propios, servicios, tipo de organización, participación y antigüedad.", "icon": "network"}),
    ])
    for section_id, definition in definitions.items():
        definition["id"] = section_id
    return definitions


RANGE_SECTIONS = [
    (4, 7, "identificacion", "1.1 Datos de ficha"),
    (8, 35, "alimentos", "2.1 Alimentación y cocción"),
    (36, 44, "conectividad", "3.1 Comunicación y bienes"),
    (45, 59, "vivienda", "4.1 Vivienda y saneamiento"),
    (60, 93, "agua", "5.1 Agua"),
    (94, 115, "madera", "6.1 Madera"),
    (116, 133, "recursos", "7.1 Recursos no maderables"),
    (134, 197, "actividades", "8.1 Actividades de aprovechamiento"),
    (198, 217, "genero", "9.1 Género y visitas"),
    (218, 234, "tierra_ingresos", "10.1 Tierra e ingresos"),
    (235, 290, "agricultura", "11.1 Agricultura y asistencia"),
    (291, 334, "ganaderia", "12.1 Ganadería"),
    (335, 417, "credito_implementos", "13.1 Crédito e implementos"),
    (418, 431, "organizacion", "14.1 Organización"),
    (432, 433, "identificacion", "1.2 Mapa de ubicación de la ficha"),
]


def range_section(col: int) -> tuple[str, str]:
    for start, end, section, subsection in RANGE_SECTIONS:
        if start <= col <= end:
            return section, subsection
    return "identificacion", "1.1 Datos de ficha"


def build():
    workbook = latest_workbook()
    wb = openpyxl.load_workbook(workbook, read_only=True, data_only=True)
    ws = wb["Encuesta general"]
    meta = {
        col: {
            "instruction": compact(ws.cell(1, col).value),
            "label": compact(ws.cell(2, col).value),
        }
        for col in range(1, ws.max_column + 1)
    }

    sections = section_definitions()
    for section in sections.values():
        section["fields"] = []

    catalogs: OrderedDict[str, list[dict[str, str]]] = OrderedDict()
    used_cols: set[int] = set()
    used_names: set[str] = set()
    coverage = []

    def add_catalog(name: str, options: list[str] | list[dict[str, str]]):
        normalized = []
        for option in options:
            if isinstance(option, dict):
                value = option["value"]
                label = option.get("label", value)
            else:
                value = label = compact(option)
            normalized.append({"value": value, "label": label})
        seen = set()
        unique = []
        for item in normalized:
            if item["value"] in seen:
                continue
            seen.add(item["value"])
            unique.append(item)
        catalogs[name] = unique

    def cat_from_cols(name: str, cols: list[int], extra: list[str] | None = None, coded: bool = False):
        options = []
        for col in cols:
            label = compact(meta[col]["label"])
            if not label:
                continue
            if label.lower().startswith("otro"):
                continue
            if coded:
                options.append(label)
            else:
                options.append(label)
        for item in extra or []:
            options.append(item)
        add_catalog(name, options)

    def field(
        section_id: str,
        subsection: str,
        name: str,
        label: str,
        field_type: str = "text",
        catalog: str = "",
        cols: list[int] | None = None,
        required: bool = False,
        help_text: str = "",
        **extra,
    ):
        nonlocal used_cols
        name = unique_name(name, used_names)
        cols = cols or []
        for col in cols:
            used_cols.add(col)
        item = {
            "name": name,
            "label": compact(label),
            "type": field_type,
            "required": bool(required),
            "subsection": subsection,
            "source_columns": cols,
        }
        if catalog:
            item["catalog"] = catalog
        if help_text:
            item["help"] = compact(help_text)
        for key, value in extra.items():
            if value not in (None, "", []):
                item[key] = value
        sections[section_id]["fields"].append(item)
        coverage.append({
            "field": name,
            "label": item["label"],
            "section": sections[section_id]["title"],
            "subsection": subsection,
            "columns": cols,
        })
        return item

    add_catalog("si_no", ["1: Sí", "2: No"])
    add_catalog("si_no_no_atencion", ["1: Sí", "2: No", "3: No ha prestado atención"])
    add_catalog("realiza_no_realiza", ["1: Realiza", "2: No realiza"])
    add_catalog("comunidad_indigena", ["1: Takuarita", "2: Vy'a Renda", "3: Takuarendyju", "4: Otra comunidad"])
    add_catalog("meses", ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"])
    add_catalog("fuente_alimentos", [
        "1: Producción propia", "2: Compra", "3: Donación", "4: Trueque",
        "5: Recolección del entorno", "6: Otro (especificar)",
    ])
    add_catalog("lugar_obtencion_alimentos", [
        "1: Su comunidad", "2: Estancias vecinas", "3: Propiedades Paracel",
        "4: Mercado o comercio local", "5: Arroyo/río/naciente", "6: Otro (especificar)",
    ])
    add_catalog("metodo_coccion", [
        "1: Fogón", "2: Leña al ras del suelo", "3: Leña con cocina/trípode",
        "4: Fogón en alto", "5: Cocina", "6: Carbón", "7: Otro (especificar)",
    ])
    add_catalog("cambio_agua", ["Mayor disponibilidad", "Menor disponibilidad", "No detectado"])
    add_catalog("fuente_agua_natural", [
        "1: Pozo común", "2: Pozo en el terreno propio", "3: Arroyo", "4: Río",
        "5: Manantial / naciente", "6: Captación de lluvia", "7: Tajamar",
        "8: Compra", "9: Otro (especificar)",
    ])
    add_catalog("uso_agua_natural", [
        "1: Consumo", "2: Cocción", "3: Riego", "4: Animales",
        "5: Higiene personal", "6: Lavado de ropa", "7: Otro (especificar)",
    ])

    cat_from_cols("medicina_medicamentos", [32, 33, 34], ["Otros"])
    cat_from_cols("electrodomesticos", [39, 40, 41, 42, 43], ["Otros"])
    cat_from_cols("metodo_obtencion_madera", [101, 102, 103], ["Otros"])
    cat_from_cols("cultivos_agricolas", [236, 237, 238, 239, 240, 241, 242])
    cat_from_cols("asistencia_tecnica_entidades", [270, 271, 272, 273, 274, 275], ["Otros"])
    cat_from_cols("tipos_ganado", [292, 293, 294, 295, 296, 297])
    cat_from_cols("implementos_manual", [345, 346, 347, 348, 349, 350, 351])
    cat_from_cols("implementos_traccion_animal", [367, 368, 369, 370, 371, 372, 373, 374, 375])

    field("identificacion", "1.1 Datos de ficha", "fecha_relevamiento", "Fecha del relevamiento", "date", required=True, help_text="Registrar la fecha efectiva de la entrevista.")
    field("identificacion", "1.1 Datos de ficha", "encuestador", "Persona encuestadora", "text", required=True, help_text="Nombre de quien levanta la información.")
    field("identificacion", "1.1 Datos de ficha", "comunidad_indigena", "Comunidad indígena", "radio", "comunidad_indigena", [4], True, "Usar botones; si no aparece, marcar Otra comunidad y especificar.")
    field("identificacion", "1.1 Datos de ficha", "comunidad_indigena_otro", "Otra comunidad indígena (especificar)", "text", cols=[], showWhen={"field": "comunidad_indigena", "contains": "4: Otra comunidad"})
    field("identificacion", "1.1 Datos de ficha", "nombre_representante", "Nombre del representante de la familia", "text", cols=[5], required=True)
    field("identificacion", "1.1 Datos de ficha", "reside_desde", "Reside en el asentamiento de la comunidad desde", "text", cols=[6])
    field("identificacion", "1.1 Datos de ficha", "comunidades_frecuenta", "Otra comunidad que frecuenta", "multiselect", "comunidad_indigena", [7], False, "Marcar todas las comunidades que frecuenta.")
    field("identificacion", "1.1 Datos de ficha", "comunidades_frecuenta_otro", "Otra comunidad que frecuenta (especificar)", "text", cols=[], showWhen={"field": "comunidades_frecuenta", "contains": "4: Otra comunidad"})
    field("identificacion", "1.2 Mapa de ubicación de la ficha", "latitud", "Latitud de la ficha", "number", cols=[433], step="any", help_text="Se puede cargar por GPS o moviendo el PIN en el mapa.")
    field("identificacion", "1.2 Mapa de ubicación de la ficha", "longitud", "Longitud de la ficha", "number", cols=[432], step="any", help_text="Se puede cargar por GPS o moviendo el PIN en el mapa.")
    field("identificacion", "1.2 Mapa de ubicación de la ficha", "foto_ficha", "Foto de la FINCA", "photo", help_text="Adjuntar una foto cuando corresponda a la evidencia de campo.")

    field("alimentos", "2.1 Fuentes y prioridad de alimentos", "fuente_alimentos", "Fuentes de alimentos en orden de importancia", "ranked_multiselect", "fuente_alimentos", [8, 9, 10, 11, 16, 17, 18, 19], True, "Marcar primero la fuente más importante; cada marca recibe número de prioridad.")
    field("alimentos", "2.1 Fuentes y prioridad de alimentos", "fuente_alimentos_otro", "Otro - fuente de alimento", "text", cols=[12], showWhen={"field": "fuente_alimentos", "contains": "6: Otro (especificar)"})
    field("alimentos", "2.2 Lugar y prioridad de obtención de alimentos", "lugar_obtencion_alimentos", "Lugar de obtención de alimentos en orden de importancia", "ranked_multiselect", "lugar_obtencion_alimentos", [13, 14], False, "Marcar primero el lugar más importante; el número indica prioridad.")
    field("alimentos", "2.2 Lugar y prioridad de obtención de alimentos", "lugar_obtencion_alimentos_otro", "Otro - lugar de obtención de alimentos", "text", cols=[15], showWhen={"field": "lugar_obtencion_alimentos", "contains": "6: Otro (especificar)"})
    field("alimentos", "2.3 Método y prioridad de cocción", "metodo_coccion", "Métodos de cocción de alimentos en orden de uso", "ranked_multiselect", "metodo_coccion", [20, 21, 22, 23, 24, 26, 27, 28, 29, 30], False, "Incluye Carbón y registra prioridad por orden de marcación.")
    field("alimentos", "2.3 Método y prioridad de cocción", "metodo_coccion_otro", "Otro - método de cocción de alimentos", "text", cols=[25, 31], showWhen={"field": "metodo_coccion", "contains": "7: Otro (especificar)"})
    field("alimentos", "2.4 Medicamentos y medicina", "medio_obtencion_medicina", "Medios de obtención de medicamentos o medicina", "multiselect", "medicina_medicamentos", [32, 33, 34], False, "Marcar todos los medios usados.")
    field("alimentos", "2.4 Medicamentos y medicina", "medio_obtencion_medicina_otro", "Otros - medio de obtención de medicamentos o medicina", "text", cols=[35])

    field("conectividad", "3.1 Comunicación", "miembro_hogar_celular", "Miembro del hogar con celular", "radio", "si_no", [36])
    field("conectividad", "3.1 Comunicación", "buena_senal", "Buena señal", "radio", "si_no", [37])
    add_catalog("compania_telefonica", parse_options(meta[38]["instruction"]))
    field("conectividad", "3.1 Comunicación", "compania_telefonica", "Compañía telefónica", "radio", "compania_telefonica", [38])
    field("conectividad", "3.2 Bienes del hogar", "electrodomesticos_hogar", "Electrodomésticos con los que cuenta el hogar", "multiselect", "electrodomesticos", [39, 40, 41, 42, 43])
    field("conectividad", "3.2 Bienes del hogar", "electrodomesticos_otro", "Otros - electrodomésticos", "text", cols=[44])

    for col, name, label, req in [
        (45, "tipo_vivienda", "Tipo de vivienda", False),
        (49, "material_pared", "Material principal de las paredes", False),
        (51, "material_piso", "Material principal del piso", False),
        (53, "material_techo", "Material principal del techo", False),
        (55, "disponibilidad_luz_electrica", "Disponibilidad de luz eléctrica", False),
        (58, "tipo_desague", "Tipo de desagüe sanitario", False),
    ]:
        cat = name
        add_catalog(cat, parse_options(meta[col]["instruction"]))
        ftype = "multiselect" if name == "material_pared" else "radio"
        field("vivienda", "4.1 Características de la vivienda", name, label, ftype, cat, [col], req)
    field("vivienda", "4.1 Características de la vivienda", "tipo_vivienda_otro", "Otro - tipo de vivienda", "text", cols=[46])
    field("vivienda", "4.1 Características de la vivienda", "cantidad_piezas_hogar", "Cantidad de piezas de uso exclusivo del hogar", "number", cols=[47])
    field("vivienda", "4.1 Características de la vivienda", "cantidad_dormitorios", "Cantidad de piezas usadas como dormitorio", "number", cols=[48])
    field("vivienda", "4.1 Características de la vivienda", "material_pared_otro", "Otro - material principal de las paredes", "text", cols=[50])
    field("vivienda", "4.1 Características de la vivienda", "material_piso_otro", "Otro - material principal del piso", "text", cols=[52])
    field("vivienda", "4.1 Características de la vivienda", "material_techo_otro", "Otro - material principal del techo", "text", cols=[54])
    field("vivienda", "4.1 Características de la vivienda", "disponibilidad_luz_electrica_otro", "Otro - disponibilidad de luz eléctrica", "text", cols=[56])
    field("vivienda", "4.2 Saneamiento", "cuenta_bano", "Cuenta con baño", "radio", "si_no", [57])
    field("vivienda", "4.2 Saneamiento", "tipo_desague_otro", "Otro - tipo de desagüe sanitario", "text", cols=[59])

    for col, name, label in [
        (60, "fuente_agua_hogar", "Fuente principal de agua del hogar"),
        (63, "sistema_abastecimiento_agua_hogar", "Sistema de abastecimiento de agua del hogar"),
        (65, "fuente_agua_beber", "Fuente principal de agua para beber"),
        (67, "tipo_acceso_agua", "El agua que beben llega a través de"),
        (69, "agua_obtenida_de", "Agua obtenida de"),
    ]:
        add_catalog(name, parse_options(meta[col]["instruction"]))
        field("agua", "5.1 Agua del hogar y para beber", name, label, "radio", name, [col])
    field("agua", "5.1 Agua del hogar y para beber", "fuente_agua_hogar_otro", "Otro - fuente principal de agua del hogar", "text", cols=[61])
    field("agua", "5.1 Agua del hogar y para beber", "agua_24_horas", "Disponibilidad de agua las 24 horas", "radio", "si_no", [62])
    field("agua", "5.1 Agua del hogar y para beber", "sistema_abastecimiento_agua_hogar_otro", "Otro - sistema de abastecimiento de agua del hogar", "text", cols=[64])
    field("agua", "5.1 Agua del hogar y para beber", "fuente_agua_beber_otro", "Otro - fuente principal de agua para beber", "text", cols=[66])
    field("agua", "5.1 Agua del hogar y para beber", "tipo_acceso_agua_otro", "Otro - el agua que beben llega a través de", "text", cols=[68])
    field("agua", "5.1 Agua del hogar y para beber", "agua_obtenida_de_otro", "Otros - agua obtenida de", "text", cols=[70])
    add_catalog("transporte_almacenamiento_agua", [
        "1: Extracción de agua de tajamar/naciente/arroyo con transporte en bidones",
        "2: Agua de lluvia en aljibes o estructuras edificadas para su almacenamiento",
        "3: Otro (especificar)",
    ])
    field("agua", "5.2 Transporte y almacenamiento", "transporte_almacenamiento_agua", "Métodos de transporte y almacenamiento de agua", "multiselect", "transporte_almacenamiento_agua", [71, 72])
    field("agua", "5.2 Transporte y almacenamiento", "transporte_almacenamiento_agua_otro", "Otro - transporte y almacenamiento de agua", "text", cols=[73])
    add_catalog("medio_transporte_agua", parse_options(meta[74]["instruction"]))
    field("agua", "5.2 Transporte y almacenamiento", "medio_transporte_agua", "Medio de transporte del agua", "radio", "medio_transporte_agua", [74])
    field("agua", "5.3 Fuentes naturales de agua", "usa_agua_natural", "Uso de agua de fuentes naturales", "radio", "si_no", [75])
    natural_water_show = {"field": "usa_agua_natural", "contains": "1: Sí"}
    field("agua", "5.3 Fuentes naturales de agua", "fuente_agua_natural", "Tipo de fuente natural de agua utilizada", "multiselect", "fuente_agua_natural", [76], help_text="Incluye Pozo en el terreno propio y permite Otro.", showWhen=natural_water_show)
    field("agua", "5.3 Fuentes naturales de agua", "fuente_agua_natural_otro", "Otro - fuente natural de agua", "text", cols=[77], showWhen=natural_water_show)
    field("agua", "5.3 Fuentes naturales de agua", "uso_agua_natural", "Para qué utiliza el agua de la fuente natural", "multiselect", "uso_agua_natural", [78], showWhen=natural_water_show)
    add_catalog("frecuencia_agua_natural", parse_options(meta[79]["instruction"]))
    add_catalog("tiempo_agua_natural", parse_options(meta[80]["instruction"]))
    field("agua", "5.3 Fuentes naturales de agua", "frecuencia_agua", "Frecuencia de acceso al agua natural", "radio", "frecuencia_agua_natural", [79], showWhen=natural_water_show)
    field("agua", "5.3 Fuentes naturales de agua", "tiempo_agua_natural", "Tiempo diario dedicado a obtener agua natural", "radio", "tiempo_agua_natural", [80], showWhen=natural_water_show)
    field("agua", "5.3 Fuentes naturales de agua", "cantidad_agua_natural_litros", "Cantidad diaria de agua natural utilizada (litros)", "number", cols=[81], showWhen=natural_water_show)
    field("agua", "5.3 Fuentes naturales de agua", "meses_acceso_agua_natural", "Meses de acceso a la fuente de agua natural", "multiselect", "meses", [82], showWhen=natural_water_show)
    field("agua", "5.3 Fuentes naturales de agua", "frecuencia_semanal_agua_natural", "Frecuencia semanal de acceso al recurso agua", "number", cols=[83], showWhen=natural_water_show)
    field("agua", "5.3 Fuentes naturales de agua", "agua_natural_suficiente", "La cantidad disponible es suficiente", "radio", "si_no", [84], showWhen=natural_water_show)
    field("agua", "5.4 Cambios, riesgos y acceso externo", "cambios_agua", "Cambios percibidos en acceso/disponibilidad de agua", "radio", "cambio_agua", [85])
    add_catalog("atribucion_cambio_agua", parse_options(meta[86]["instruction"]))
    field("agua", "5.4 Cambios, riesgos y acceso externo", "atribucion_cambio_agua", "A qué atribuye el cambio en la disponibilidad de agua", "radio", "atribucion_cambio_agua", [86])
    field("agua", "5.4 Cambios, riesgos y acceso externo", "atribucion_cambio_agua_otro", "Otro - atribución del cambio en la disponibilidad de agua", "text", cols=[87])

    # Add a few high-value manual fields before falling back to exact Excel-column fields.
    field("madera", "6.1 Uso y obtención", "usa_madera", "Uso de madera de origen natural", "radio", "si_no", [94])
    field("madera", "6.1 Uso y obtención", "metodo_madera", "Métodos que utiliza para obtener madera", "multiselect", "metodo_obtencion_madera", [101, 102, 103])
    field("madera", "6.1 Uso y obtención", "metodo_madera_otro", "Otro - métodos que utiliza para obtener la madera", "text", cols=[104])
    field("recursos", "7.1 Recolección del entorno", "recolecta_recursos_entorno", "Recolecta frutos, semillas o plantas del entorno natural", "radio", "si_no", [116])
    field("agricultura", "11.1 Cultivos agrícolas", "tiene_cultivos_agricolas", "Tiene cultivos agrícolas temporales, permanentes y/o forestales", "radio", "si_no", [235])
    field("agricultura", "11.1 Cultivos agrícolas", "cultivos_agricolas", "Cultivos agrícolas", "multiselect", "cultivos_agricolas", [236, 237, 238, 239, 240, 241, 242])
    field("agricultura", "11.2 Asistencia técnica", "recibio_asistencia_tecnica", "Recibió asistencia técnica", "radio", "si_no", [269])
    field("agricultura", "11.2 Asistencia técnica", "entidades_asistencia_tecnica", "Entidades de las que recibió asistencia técnica", "multiselect", "asistencia_tecnica_entidades", [270, 271, 272, 273, 274, 275])
    field("agricultura", "11.2 Asistencia técnica", "entidades_asistencia_tecnica_otro", "Otros - entidades de las que recibió asistencia técnica", "text", cols=[276])
    field("ganaderia", "12.1 Producción ganadera", "produccion_ganadera", "Producción ganadera", "radio", "si_no", [291])
    field("ganaderia", "12.1 Producción ganadera", "tipos_ganado", "Tipos de ganado con los que cuenta", "multiselect", "tipos_ganado", [292, 293, 294, 295, 296, 297])
    field("credito_implementos", "13.1 Crédito agropecuario", "accedio_credito_agropecuario", "Accedió a un crédito con fines agropecuarios", "radio", "si_no", [335])
    field("credito_implementos", "13.2 Implementos manuales", "implementos_manual_seleccion", "Implementos e infraestructura manual con los que cuenta", "multiselect", "implementos_manual", [352])
    field("credito_implementos", "13.3 Implementos de tracción animal", "implementos_traccion_animal_seleccion", "Implementos e infraestructura de tracción animal con los que cuenta", "multiselect", "implementos_traccion_animal", [376])

    activity_starts = {
        134: ("realiza_pesca", "Pesca", "actividades", "8.1 Pesca"),
        147: ("realiza_caza", "Caza", "actividades", "8.2 Caza"),
        160: ("realiza_recoleccion_alimentos", "Recolección de alimentos", "actividades", "8.3 Recolección de alimentos"),
        173: ("realiza_artesania", "Artesanía", "actividades", "8.4 Artesanía"),
        185: ("recolecta_miel", "Recolección de miel", "actividades", "8.5 Recolección de miel"),
    }
    for col, (name, label, sec, subsec) in activity_starts.items():
        field(sec, subsec, name, label, "radio", "realiza_no_realiza", [col])

    def fallback_field(col: int):
        if col in used_cols or col in {1, 2, 3}:
            return
        raw_label = compact(meta[col]["label"])
        raw_instruction = compact(meta[col]["instruction"])
        if not raw_label and not raw_instruction:
            return
        section_id, subsection = range_section(col)
        label = raw_label or raw_instruction or f"Columna Excel {col}"
        options = parse_options(raw_instruction)
        field_type = "text"
        catalog = ""
        if "meses del año" in label.lower() or "meses del año" in raw_instruction.lower():
            field_type = "multiselect"
            catalog = "meses"
        elif options:
            catalog = f"excel_col_{col}_opciones"
            add_catalog(catalog, options)
            field_type = "radio"
            if any(word in label.lower() for word in ["servicios que brinda", "otros implementos con los que cuenta"]):
                field_type = "multiselect"
        elif is_numeric_field(label, raw_instruction):
            field_type = "number"
        elif is_long_text(label, raw_instruction):
            field_type = "textarea"
        name = f"excel_{col}_{slug(label)}"
        extra = {"showWhen": natural_water_show} if 88 <= col <= 93 else {}
        field(section_id, subsection, name, label, field_type, catalog, [col], help_text=raw_instruction, **extra)

    for col in range(SOURCE_COLUMN_START, SOURCE_COLUMN_END + 1):
        fallback_field(col)

    # Number fields within numbered sections/subsections.
    for section_index, section in enumerate(sections.values(), start=1):
        subsection_order: OrderedDict[str, int] = OrderedDict()
        counters: dict[str, int] = {}
        for item in section["fields"]:
            sub = item["subsection"]
            if sub not in subsection_order:
                subsection_order[sub] = len(subsection_order) + 1
            sub_index = subsection_order[sub]
            counters[sub] = counters.get(sub, 0) + 1
            item["number"] = f"{section_index}.{sub_index}.{counters[sub]}"
        section["subsections"] = [{"title": title, "number": f"{section_index}.{idx}"} for title, idx in subsection_order.items()]

    instrument = {
        "version": APP_INSTRUMENT_VERSION,
        "source": f"{workbook.name} / hoja Encuesta general / columnas {SOURCE_COLUMN_START}-{SOURCE_COLUMN_END}",
        "updatedAt": "2026-06-17",
        "notes": [
            "Instrumento generado desde el Excel operativo completo.",
            "Todas las opciones se presentan como botones; no se usan listas desplegables.",
            "Las preguntas de prioridad usan el orden de marcación para guardar 1°, 2°, 3°...",
            "Campos solicitados para eliminar no se incluyen como preguntas visibles.",
        ],
        "catalogs": catalogs,
        "sections": list(sections.values()),
    }

    js = (
        "(function () {\n"
        "  window.SE_INSTRUMENT = "
        + json.dumps(instrument, ensure_ascii=False, indent=2)
        + ";\n"
        "})();\n"
    )
    OUTPUT_SCHEMA.write_text(js, encoding="utf-8")

    gas_fields = []
    order = 1
    for section in instrument["sections"]:
        for item in section["fields"]:
            gas_fields.append([
                f"{section['title']} / {item.get('subsection', '')}",
                item["name"],
                f"{item.get('number', '')} {item['label']}".strip(),
                item.get("type", "text"),
                "SI" if item.get("required") else "NO",
                item.get("catalog", ""),
                order,
            ])
            order += 1
    gas = (
        "// Generado automaticamente por scripts/generate_instrument_from_excel.py.\n"
        "// Fuente: Excel operativo de servicios ecosistemicos, hoja Encuesta general.\n"
        f"var SE_GENERATED_INSTRUMENT_VERSION = '{APP_INSTRUMENT_VERSION}';\n"
        "var SE_GENERATED_INSTRUMENT_FIELDS = "
        + json.dumps(gas_fields, ensure_ascii=False, indent=2)
        + ";\n"
    )
    OUTPUT_GAS_INSTRUMENT.write_text(gas, encoding="utf-8")

    covered = sorted(col for col in used_cols if SOURCE_COLUMN_START <= col <= SOURCE_COLUMN_END)
    missing = [col for col in range(SOURCE_COLUMN_START, SOURCE_COLUMN_END + 1) if col not in used_cols]
    lines = [
        "# Cobertura del instrumento desde Excel",
        "",
        f"- Fuente: `{workbook.name}`",
        "- Hoja: `Encuesta general`",
        f"- Columnas operativas revisadas: `{SOURCE_COLUMN_START}-{SOURCE_COLUMN_END}`",
        f"- Columnas cubiertas por el formulario: `{len(covered)}`",
        f"- Columnas sin pregunta visible: `{len(missing)}`",
        "- Columnas técnicas excluidas del relevamiento: `2 ObjectID`, `3 CreationDate`.",
        "- Las coordenadas `x` e `y` del Excel se registran como `longitud` y `latitud`, editables con el PIN del mapa.",
        "- No se usan listas desplegables: las categorías se muestran como botones radio, opción múltiple o prioridad por orden de marcación.",
        "",
        "## Columnas sin cobertura",
        "",
    ]
    if missing:
        for col in missing:
            lines.append(f"- Columna {col}: {meta[col]['label'] or meta[col]['instruction']}")
    else:
        lines.append("- Ninguna columna operativa quedó sin cobertura.")
    lines.extend(["", "## Mapeo de campos", ""])
    for item in coverage:
        if not item["columns"]:
            continue
        col_text = ", ".join(str(col) for col in item["columns"])
        lines.append(f"- `{item['field']}` | {item['section']} | {item['subsection']} | columnas Excel: {col_text} | {item['label']}")
    OUTPUT_COVERAGE.write_text("\n".join(lines) + "\n", encoding="utf-8")

    print(json.dumps({
        "workbook": str(workbook),
        "fields": sum(len(section["fields"]) for section in sections.values()),
        "catalogs": len(catalogs),
        "covered_columns": len(covered),
        "missing_columns": missing,
        "schema": str(OUTPUT_SCHEMA),
        "coverage": str(OUTPUT_COVERAGE),
        "gas_instrument": str(OUTPUT_GAS_INSTRUMENT),
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    build()
