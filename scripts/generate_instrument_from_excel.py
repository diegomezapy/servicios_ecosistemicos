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

APP_INSTRUMENT_VERSION = "2026-04"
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
        ("identificacion", {"title": "1. Datos generales y elegibilidad", "description": "Datos mínimos, residencia de 12 meses y ubicación de la ficha.", "icon": "clipboard"}),
        ("generales", {"title": "2. Datos generales del hogar", "description": "Vivienda, materiales, luz, baño y desagüe sanitario, separados del bloque de recursos.", "icon": "home"}),
        ("alimentacion_medicina", {"title": "3. Alimentos, cocción y medicina", "description": "Origen de alimentos, uso de leña o carbón y medicina natural, con preguntas condicionadas.", "icon": "leaf"}),
        ("recursos_entorno", {"title": "4. Recursos del entorno", "description": "Agua natural, madera, productos para trabajar y recursos usados en comunidades o estancias.", "icon": "tree"}),
    ])
    for section_id, definition in definitions.items():
        definition["id"] = section_id
    return definitions


RANGE_SECTIONS = [
    (4, 7, "identificacion", "1.1 Datos de ficha"),
    (8, 35, "alimentacion_medicina", "3.1 Alimentos, cocción y medicina"),
    (45, 59, "generales", "2.1 Vivienda y saneamiento"),
    (60, 93, "recursos_entorno", "4.1 Agua natural"),
    (94, 115, "recursos_entorno", "4.2 Madera y materiales naturales"),
    (116, 197, "recursos_entorno", "4.3 Otros recursos del entorno"),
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
    add_catalog("tiempo_residencia_hogar", ["1: 12 meses o más", "2: Menos de 12 meses"])
    add_catalog("comunidad_indigena", ["1: Takuarita", "2: Vy'a Renda", "3: Takuarendyju", "4: Otra comunidad"])
    add_catalog("meses", ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"])
    add_catalog("fuente_alimentos", [
        "1: Compra",
        "2: Donación o intercambio",
        "3: Recolección, pesca, caza o frutos silvestres",
        "4: Producción propia del hogar o huerta",
        "5: Otro origen (especificar)",
    ])
    add_catalog("lugar_recursos", [
        "1: Dentro de la comunidad",
        "2: Otra comunidad",
        "3: Estancia cercana",
        "4: Monte, bosque o campo natural",
        "5: Arroyo, río, tajamar o naciente",
        "6: Comercio o mercado",
        "7: Otro lugar (especificar)",
    ])
    add_catalog("metodo_coccion", [
        "1: Leña",
        "2: Carbón",
        "3: Gas",
        "4: Electricidad",
        "5: No cocina habitualmente en la vivienda",
        "6: Otro método (especificar)",
    ])
    add_catalog("medicina_medicamentos", [
        "1: Puesto de salud, farmacia o servicio médico",
        "2: Compra por cuenta propia",
        "3: Donación o intercambio",
        "4: Medicina natural recolectada del entorno",
        "5: Medicina natural cultivada o producida en la casa",
        "6: Otro medio (especificar)",
    ])
    add_catalog("frecuencia_simple", [
        "1: Todos o casi todos los días",
        "2: Varias veces por semana",
        "3: Una vez por semana",
        "4: Algunas veces al mes",
        "5: Solo en temporada o cuando falta",
        "6: Otro ritmo (especificar)",
    ])
    add_catalog("cambio_disponibilidad", [
        "1: Hay más disponibilidad",
        "2: Hay menos disponibilidad",
        "3: Se mantiene igual",
        "4: No sabe o no responde",
    ])
    add_catalog("tipo_vivienda", [
        "1: Casa",
        "2: Rancho",
        "3: Departamento",
        "4: Pieza de inquilinato",
        "5: Vivienda improvisada",
        "6: Otro tipo (especificar)",
    ])
    add_catalog("material_pared", [
        "1: Estaqueo",
        "2: Adobe",
        "3: Madera",
        "4: Ladrillo",
        "5: Bloque de cemento",
        "6: Tronco de palma",
        "7: Cartón, hule o madera de embalaje",
        "8: No tiene pared",
        "9: Otro material (especificar)",
    ])
    add_catalog("material_techo", [
        "1: Teja",
        "2: Paja",
        "3: Fibrocemento",
        "4: Chapa de zinc",
        "5: Tablilla de madera",
        "6: Hormigón armado, losa o bovedilla",
        "7: Tronco de palma",
        "8: Cartón, hule o madera de embalaje",
        "9: Otro material (especificar)",
    ])
    add_catalog("disponibilidad_luz_electrica", [
        "1: Red eléctrica",
        "2: Batería",
        "3: Panel solar",
        "4: Generador comunitario o propio",
        "5: No dispone",
        "6: Otro sistema (especificar)",
    ])
    add_catalog("tipo_desague", [
        "1: Red de alcantarillado",
        "2: Cámara séptica o pozo ciego",
        "3: Letrina",
        "4: Superficie, zanja, arroyo o río",
        "5: No tiene baño o desagüe",
        "6: Otro sistema (especificar)",
    ])
    add_catalog("productos_trabajo", [
        "1: Madera",
        "2: Fibras, hojas o semillas",
        "3: Barro, arcilla, piedra o ripio",
        "4: Plantas, frutos o productos naturales",
        "5: Otro producto o material (especificar)",
    ])
    add_catalog("material_piso", parse_options(meta[51]["instruction"]))
    add_catalog("fuente_agua_natural", [
        "1: Pozo común",
        "2: Pozo en el terreno propio",
        "3: Arroyo",
        "4: Río",
        "5: Manantial o naciente",
        "6: Captación de lluvia",
        "7: Tajamar",
        "8: Compra",
        "9: Otro tipo (especificar)",
    ])
    add_catalog("uso_agua_natural", [
        "1: Consumo",
        "2: Cocción",
        "3: Riego",
        "4: Animales",
        "5: Higiene personal",
        "6: Lavado de ropa",
        "7: Otro uso (especificar)",
    ])

    eligible_show = {"field": "reside_desde", "contains": "1: 12 meses o más"}
    food_followup_show = {"field": "fuente_alimentos", "containsAny": [
        "1: Compra",
        "2: Donación o intercambio",
        "3: Recolección, pesca, caza o frutos silvestres",
        "5: Otro origen (especificar)",
    ]}
    food_natural_show = {"field": "fuente_alimentos", "contains": "3: Recolección, pesca, caza o frutos silvestres"}
    medicine_natural_show = {"field": "medio_obtencion_medicina", "contains": "4: Medicina natural recolectada del entorno"}
    cooking_wood_show = {"field": "metodo_coccion", "containsAny": ["1: Leña", "2: Carbón"]}
    natural_material_show = {"any": [
        {"field": "material_pared", "containsAny": ["3: Madera", "6: Tronco de palma", "7: Cartón, hule o madera de embalaje", "9: Otro material (especificar)"]},
        {"field": "material_techo", "containsAny": ["2: Paja", "5: Tablilla de madera", "7: Tronco de palma", "8: Cartón, hule o madera de embalaje", "9: Otro material (especificar)"]},
    ]}

    def show_after_eligibility(*rules):
        return {"showWhenAll": [eligible_show] + list(rules)}

    field("identificacion", "1.1 Datos mínimos", "fecha_relevamiento", "Fecha del relevamiento", "date", required=True, help_text="Registrar la fecha efectiva de la entrevista.")
    field("identificacion", "1.1 Datos mínimos", "encuestador", "Persona encuestadora", "text", required=True, help_text="Nombre de quien levanta la información.")
    field("identificacion", "1.1 Datos mínimos", "comunidad_indigena", "Comunidad indígena", "radio", "comunidad_indigena", [4], True, "Usar botones; si no aparece, marcar Otra comunidad y especificar.")
    field("identificacion", "1.1 Datos de ficha", "comunidad_indigena_otro", "Otra comunidad indígena (especificar)", "text", cols=[], showWhen={"field": "comunidad_indigena", "contains": "4: Otra comunidad"})
    field("identificacion", "1.1 Datos mínimos", "nombre_representante", "Nombre de la persona que responde", "text", cols=[5], required=True)
    field("identificacion", "1.1 Datos mínimos", "reside_desde", "¿La persona que responde vive en esta vivienda desde hace 12 meses o más?", "radio", "tiempo_residencia_hogar", [6], True, "Si responde menos de 12 meses, no corresponde continuar la encuesta porque no puede comparar disponibilidad de recursos del último año.")
    field("identificacion", "1.2 Mapa de ubicación de la ficha", "latitud", "Latitud de la ficha", "number", cols=[433], step="any", help_text="Se puede cargar por GPS o moviendo el PIN en el mapa.", **show_after_eligibility())
    field("identificacion", "1.2 Mapa de ubicación de la ficha", "longitud", "Longitud de la ficha", "number", cols=[432], step="any", help_text="Se puede cargar por GPS o moviendo el PIN en el mapa.", **show_after_eligibility())
    field("identificacion", "1.2 Mapa de ubicación de la ficha", "foto_ficha", "Foto de la finca o vivienda", "photo", help_text="Adjuntar una foto solo si corresponde como evidencia de campo.", **show_after_eligibility())

    field("generales", "2.1 Vivienda y servicios básicos", "tipo_vivienda", "Tipo de vivienda", "radio", "tipo_vivienda", [45], False, "Casa: vivienda independiente. Rancho: vivienda rural sencilla con materiales tradicionales. Departamento: unidad dentro de una construcción compartida. Vivienda improvisada: construcción precaria o temporal.", **show_after_eligibility())
    field("generales", "2.1 Vivienda y servicios básicos", "tipo_vivienda_otro", "Otro tipo de vivienda (especificar)", "text", cols=[46], **show_after_eligibility({"field": "tipo_vivienda", "contains": "6: Otro tipo (especificar)"}))
    field("generales", "2.1 Vivienda y servicios básicos", "cantidad_piezas_hogar", "Cantidad de piezas de uso exclusivo del hogar", "number", cols=[47], **show_after_eligibility())
    field("generales", "2.1 Vivienda y servicios básicos", "cantidad_dormitorios", "Cantidad de piezas usadas como dormitorio", "number", cols=[48], **show_after_eligibility())
    field("generales", "2.1 Vivienda y servicios básicos", "material_pared", "Material principal de las paredes", "radio", "material_pared", [49], False, "Estaqueo: estructura de varas o estacas con barro u otro relleno. Adobe: bloque de barro secado al sol. Tronco de palma: madera de palma usada como pared. Madera de embalaje: tablas reutilizadas.", **show_after_eligibility())
    field("generales", "2.1 Vivienda y servicios básicos", "material_pared_otro", "Otro material principal de paredes (especificar)", "text", cols=[50], **show_after_eligibility({"field": "material_pared", "contains": "9: Otro material (especificar)"}))
    field("generales", "2.1 Vivienda y servicios básicos", "material_piso", "Material principal del piso", "radio", "material_piso", [51], False, meta[51]["instruction"], **show_after_eligibility())
    field("generales", "2.1 Vivienda y servicios básicos", "material_piso_otro", "Otro material principal del piso (especificar)", "text", cols=[52], **show_after_eligibility({"field": "material_piso", "contains": "9: Otro (especificar)"}))
    field("generales", "2.1 Vivienda y servicios básicos", "material_techo", "Material principal del techo", "radio", "material_techo", [53], False, "Paja, tablilla de madera, tronco de palma o madera de embalaje se consideran materiales naturales o reutilizados y requieren preguntar de dónde se obtuvieron.", **show_after_eligibility())
    field("generales", "2.1 Vivienda y servicios básicos", "material_techo_otro", "Otro material principal del techo (especificar)", "text", cols=[54], **show_after_eligibility({"field": "material_techo", "contains": "9: Otro material (especificar)"}))
    field("generales", "2.1 Vivienda y servicios básicos", "disponibilidad_luz_electrica", "Disponibilidad de luz eléctrica", "radio", "disponibilidad_luz_electrica", [55], False, "Dato general del hogar; no forma parte del bloque de recursos del entorno.", **show_after_eligibility())
    field("generales", "2.1 Vivienda y servicios básicos", "disponibilidad_luz_electrica_otro", "Otro sistema de luz eléctrica (especificar)", "text", cols=[56], **show_after_eligibility({"field": "disponibilidad_luz_electrica", "contains": "6: Otro sistema (especificar)"}))
    field("generales", "2.1 Vivienda y servicios básicos", "cuenta_bano", "Cuenta con baño", "radio", "si_no", [57], False, "", **show_after_eligibility())
    field("generales", "2.1 Vivienda y servicios básicos", "tipo_desague", "Tipo de desagüe sanitario", "radio", "tipo_desague", [58], False, "Opciones simplificadas para facilitar la respuesta en campo.", **show_after_eligibility())
    field("generales", "2.1 Vivienda y servicios básicos", "tipo_desague_otro", "Otro tipo de desagüe sanitario (especificar)", "text", cols=[59], **show_after_eligibility({"field": "tipo_desague", "contains": "6: Otro sistema (especificar)"}))

    field("alimentacion_medicina", "3.1 Alimentos diarios", "fuente_alimentos", "¿De qué forma consigue sus alimentos diarios?", "ranked_multiselect", "fuente_alimentos", [8, 9, 10, 11, 16, 17, 18, 19], True, "Marcar en orden de importancia. Si solo es producción propia del hogar o huerta, no se abren preguntas de origen externo.", **show_after_eligibility())
    field("alimentacion_medicina", "3.1 Alimentos diarios", "fuente_alimentos_otro", "Otro origen de alimentos (especificar)", "text", cols=[12], **show_after_eligibility({"field": "fuente_alimentos", "contains": "5: Otro origen (especificar)"}))
    field("alimentacion_medicina", "3.1 Alimentos diarios", "lugar_obtencion_alimentos", "¿Dónde consigue los alimentos que no produce en su hogar?", "ranked_multiselect", "lugar_recursos", [13, 14], False, "Responder solo cuando compra, recibe, intercambia, recolecta, pesca o caza. No preguntar por huerta o producción propia del hogar.", **show_after_eligibility(food_followup_show))
    field("alimentacion_medicina", "3.1 Alimentos diarios", "lugar_obtencion_alimentos_otro", "Otro lugar de obtención de alimentos (especificar)", "text", cols=[15], **show_after_eligibility({"field": "lugar_obtencion_alimentos", "contains": "7: Otro lugar (especificar)"}))
    field("alimentacion_medicina", "3.1 Alimentos diarios", "alimentos_entorno_detalle", "¿Qué alimentos obtiene del entorno?", "textarea", cols=[], help_text="Ejemplos: pescado, carne de caza, frutos, miel, plantas, semillas u otros alimentos silvestres.", **show_after_eligibility(food_natural_show))
    field("alimentacion_medicina", "3.1 Alimentos diarios", "frecuencia_alimentos_entorno", "¿Cada cuánto obtiene esos alimentos del entorno?", "radio", "frecuencia_simple", cols=[], **show_after_eligibility(food_natural_show))
    field("alimentacion_medicina", "3.1 Alimentos diarios", "cambio_alimentos_entorno", "En el último año, ¿cambió la disponibilidad de esos alimentos?", "radio", "cambio_disponibilidad", cols=[], **show_after_eligibility(food_natural_show))

    field("alimentacion_medicina", "3.2 Cocción de alimentos", "metodo_coccion", "Métodos de cocción de alimentos en orden de uso", "ranked_multiselect", "metodo_coccion", [20, 21, 22, 23, 24, 26, 27, 28, 29, 30], False, "Opciones simples. Si marca leña o carbón, se pregunta de dónde obtiene la madera o carbón.", **show_after_eligibility())
    field("alimentacion_medicina", "3.2 Cocción de alimentos", "metodo_coccion_otro", "Otro método de cocción (especificar)", "text", cols=[25, 31], **show_after_eligibility({"field": "metodo_coccion", "contains": "6: Otro método (especificar)"}))
    field("alimentacion_medicina", "3.2 Cocción de alimentos", "lugar_obtencion_madera_coccion", "¿Dónde consigue la leña o el carbón para cocinar?", "ranked_multiselect", "lugar_recursos", cols=[], help_text="No mencionar propietarios ni empresas durante la pregunta; registrar el lugar declarado por la persona.", **show_after_eligibility(cooking_wood_show))
    field("alimentacion_medicina", "3.2 Cocción de alimentos", "frecuencia_madera_coccion", "¿Cada cuánto consigue leña o carbón?", "radio", "frecuencia_simple", cols=[], **show_after_eligibility(cooking_wood_show))
    field("alimentacion_medicina", "3.2 Cocción de alimentos", "cambio_madera_coccion", "En el último año, ¿cambió la disponibilidad de leña o carbón?", "radio", "cambio_disponibilidad", cols=[], **show_after_eligibility(cooking_wood_show))

    field("alimentacion_medicina", "3.3 Medicamentos y medicina natural", "medio_obtencion_medicina", "Medios de obtención de medicamentos o medicina", "multiselect", "medicina_medicamentos", [32, 33, 34], False, "Si marca medicina natural recolectada, se abren preguntas de lugar, frecuencia y qué se recolecta.", **show_after_eligibility())
    field("alimentacion_medicina", "3.3 Medicamentos y medicina natural", "medio_obtencion_medicina_otro", "Otro medio de obtención de medicamentos o medicina (especificar)", "text", cols=[35], **show_after_eligibility({"field": "medio_obtencion_medicina", "contains": "6: Otro medio (especificar)"}))
    field("alimentacion_medicina", "3.3 Medicamentos y medicina natural", "medicina_natural_detalle", "¿Qué medicina natural recolecta?", "textarea", cols=[], help_text="Registrar plantas, partes usadas o nombre local cuando la persona lo conozca.", **show_after_eligibility(medicine_natural_show))
    field("alimentacion_medicina", "3.3 Medicamentos y medicina natural", "lugar_medicina_natural", "¿Dónde recolecta la medicina natural?", "ranked_multiselect", "lugar_recursos", cols=[], **show_after_eligibility(medicine_natural_show))
    field("alimentacion_medicina", "3.3 Medicamentos y medicina natural", "frecuencia_medicina_natural", "¿Cada cuánto recolecta medicina natural?", "radio", "frecuencia_simple", cols=[], **show_after_eligibility(medicine_natural_show))
    field("alimentacion_medicina", "3.3 Medicamentos y medicina natural", "cambio_medicina_natural", "En el último año, ¿cambió la disponibilidad de medicina natural?", "radio", "cambio_disponibilidad", cols=[], **show_after_eligibility(medicine_natural_show))

    field("recursos_entorno", "4.1 Agua natural", "usa_agua_natural", "¿Usa agua de fuentes naturales?", "radio", "si_no", [75], False, "Fuente natural: arroyo, río, naciente, tajamar, pozo común, lluvia u otra fuente no provista por red domiciliaria.", **show_after_eligibility())
    natural_water_show = {"field": "usa_agua_natural", "contains": "1: Sí"}
    field("recursos_entorno", "4.1 Agua natural", "fuente_agua_natural", "Tipo de fuente natural de agua utilizada", "multiselect", "fuente_agua_natural", [76], help_text="Marcar todas las fuentes usadas.", **show_after_eligibility(natural_water_show))
    field("recursos_entorno", "4.1 Agua natural", "fuente_agua_natural_otro", "Otro tipo de fuente natural de agua (especificar)", "text", cols=[77], **show_after_eligibility({"field": "fuente_agua_natural", "contains": "9: Otro tipo (especificar)"}))
    field("recursos_entorno", "4.1 Agua natural", "uso_agua_natural", "¿Para qué utiliza el agua de la fuente natural?", "multiselect", "uso_agua_natural", [78], **show_after_eligibility(natural_water_show))
    field("recursos_entorno", "4.1 Agua natural", "frecuencia_agua", "Frecuencia de acceso al agua natural", "radio", "frecuencia_simple", [79], **show_after_eligibility(natural_water_show))
    field("recursos_entorno", "4.1 Agua natural", "tiempo_agua_natural", "Tiempo diario dedicado a obtener agua natural", "text", cols=[80], help_text="Registrar tiempo aproximado declarado por la persona.", **show_after_eligibility(natural_water_show))
    field("recursos_entorno", "4.1 Agua natural", "cantidad_agua_natural_litros", "Cantidad diaria de agua natural utilizada (litros)", "number", cols=[81], **show_after_eligibility(natural_water_show))
    field("recursos_entorno", "4.1 Agua natural", "meses_acceso_agua_natural", "Meses de acceso a la fuente de agua natural", "multiselect", "meses", [82], **show_after_eligibility(natural_water_show))
    field("recursos_entorno", "4.1 Agua natural", "agua_natural_suficiente", "La cantidad disponible es suficiente", "radio", "si_no", [84], **show_after_eligibility(natural_water_show))
    field("recursos_entorno", "4.1 Agua natural", "cambios_agua", "En el último año, ¿cambió la disponibilidad de agua natural?", "radio", "cambio_disponibilidad", [85], **show_after_eligibility(natural_water_show))

    field("recursos_entorno", "4.2 Materiales naturales de vivienda", "origen_material_vivienda", "¿Dónde consiguió los materiales naturales o reutilizados de pared o techo?", "ranked_multiselect", "lugar_recursos", cols=[], help_text="Preguntar solo si la vivienda usa paja, madera, tronco de palma, cartón, hule, madera de embalaje u otro material natural/reutilizado.", **show_after_eligibility(natural_material_show))
    field("recursos_entorno", "4.2 Materiales naturales de vivienda", "detalle_material_vivienda", "¿Qué material natural o reutilizado consiguió?", "textarea", cols=[], help_text="Registrar madera, paja, tronco, ripio, barro, piedra, cartón, hule u otro material mencionado.", **show_after_eligibility(natural_material_show))
    field("recursos_entorno", "4.2 Materiales naturales de vivienda", "cambio_material_vivienda", "En el último año, ¿cambió la disponibilidad de esos materiales?", "radio", "cambio_disponibilidad", cols=[], **show_after_eligibility(natural_material_show))

    field("recursos_entorno", "4.3 Otros recursos y productos para trabajar", "usa_recursos_fuera_comunidad", "¿Obtiene recursos naturales en otra comunidad o en estancias cercanas?", "radio", "si_no", cols=[7], help_text="Incluye alimentos, madera, agua, plantas medicinales, fibras, barro, piedra u otros recursos usados fuera del predio o comunidad principal.", **show_after_eligibility())
    outside_resources_show = {"field": "usa_recursos_fuera_comunidad", "contains": "1: Sí"}
    field("recursos_entorno", "4.3 Otros recursos y productos para trabajar", "lugares_recursos_fuera_comunidad", "¿En qué lugares obtiene esos recursos?", "ranked_multiselect", "lugar_recursos", cols=[], **show_after_eligibility(outside_resources_show))
    field("recursos_entorno", "4.3 Otros recursos y productos para trabajar", "detalle_recursos_fuera_comunidad", "¿Qué recursos obtiene fuera de su comunidad o en estancias?", "textarea", cols=[], **show_after_eligibility(outside_resources_show))
    field("recursos_entorno", "4.3 Otros recursos y productos para trabajar", "productos_para_trabajar", "¿Obtiene del entorno algún material o producto para trabajar o producir?", "multiselect", "productos_trabajo", cols=[], help_text="No incluir cultivos propios de huerta o chacra; registrar solo productos o materiales que obtiene del entorno.", **show_after_eligibility())
    product_work_show = {"field": "productos_para_trabajar", "containsAny": ["1: Madera", "2: Fibras, hojas o semillas", "3: Barro, arcilla, piedra o ripio", "4: Plantas, frutos o productos naturales", "5: Otro producto o material (especificar)"]}
    field("recursos_entorno", "4.3 Otros recursos y productos para trabajar", "productos_para_trabajar_otro", "Otro producto o material para trabajar (especificar)", "text", cols=[], **show_after_eligibility({"field": "productos_para_trabajar", "contains": "5: Otro producto o material (especificar)"}))
    field("recursos_entorno", "4.3 Otros recursos y productos para trabajar", "lugar_productos_para_trabajar", "¿Dónde obtiene esos productos o materiales?", "ranked_multiselect", "lugar_recursos", cols=[], **show_after_eligibility(product_work_show))
    field("recursos_entorno", "4.3 Otros recursos y productos para trabajar", "frecuencia_productos_para_trabajar", "¿Cada cuánto obtiene esos productos o materiales?", "radio", "frecuencia_simple", cols=[], **show_after_eligibility(product_work_show))
    field("recursos_entorno", "4.3 Otros recursos y productos para trabajar", "cambio_productos_para_trabajar", "En el último año, ¿cambió la disponibilidad de esos productos o materiales?", "radio", "cambio_disponibilidad", cols=[], **show_after_eligibility(product_work_show))

    def fallback_field(col: int, visibility: dict | None = None):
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
        extra = visibility or {}
        field(section_id, subsection, name, label, field_type, catalog, [col], help_text=raw_instruction, **extra)

    def detail_visibility_for_col(col: int) -> dict | None:
        if 88 <= col <= 93:
            return show_after_eligibility(natural_water_show)
        if 95 <= col <= 115:
            return show_after_eligibility(cooking_wood_show)
        if 117 <= col <= 133:
            return show_after_eligibility(product_work_show)
        if 135 <= col <= 146:
            return show_after_eligibility(food_natural_show)
        if 148 <= col <= 159:
            return show_after_eligibility(outside_resources_show)
        if 161 <= col <= 172:
            return show_after_eligibility(food_natural_show)
        if 174 <= col <= 184:
            return show_after_eligibility(product_work_show)
        if 186 <= col <= 197:
            return show_after_eligibility(product_work_show)
        return None

    # Version 2026-04: no se agrega fallback masivo de columnas Excel.
    # La revision metodologica pidio concentrar el instrumento en origen,
    # disponibilidad y uso de recursos, separando datos generales y evitando
    # preguntas productivas/generales que no aportan a ese objetivo.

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
        "updatedAt": "2026-07-07",
        "notes": [
            "Instrumento focalizado desde el Excel operativo completo.",
            "Versión concentrada en disponibilidad, origen y uso de alimentos, medicina natural, agua, madera y productos del entorno.",
            "Los datos generales quedan separados del bloque de recursos del entorno.",
            "Si la persona no vive en la vivienda desde hace 12 meses o más, no corresponde continuar la encuesta.",
            "Todas las opciones se presentan como botones; no se usan listas desplegables.",
            "Las preguntas de prioridad usan el orden de marcación para guardar 1°, 2°, 3°...",
            "Las preguntas de seguimiento se muestran solo cuando la respuesta anterior lo justifica.",
            "No se menciona a actores externos específicos dentro de las preguntas u opciones del instrumento.",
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
        f"- Columnas incluidas por el formulario focalizado: `{len(covered)}`",
        f"- Columnas no incluidas por decisión metodológica o por quedar fuera del alcance focalizado: `{len(missing)}`",
        "- Columnas técnicas excluidas del relevamiento: `2 ObjectID`, `3 CreationDate`.",
        "- Las coordenadas `x` e `y` del Excel se registran como `longitud` y `latitud`, editables con el PIN del mapa.",
        "- No se usan listas desplegables: las categorías se muestran como botones radio, opción múltiple o prioridad por orden de marcación.",
        "",
        "## Columnas no incluidas en la versión focalizada",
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
