#!/usr/bin/env python3
"""Genera los archivos de prueba de tools-comunidad/web/importar.js.

Todo el contenido es FICTICIO (casos y tarjetas inventadas, nombres de jugadores inventados).
Usa el exportador oficial de Anki (paquete `anki`) y `openpyxl`, y `sqlite3` de la
biblioteca estándar para las bases con tamaños de página raros.

Uso (una vez; CI no lo necesita, los archivos quedan en este mismo directorio):
    /tmp/ankienv/bin/python tools-comunidad/fixtures/genera.py

Pesos: todo lo que se guarda aquí debe sumar menos de 150 KB (lo revisa el final del script).
"""
import base64
import json
import os
import shutil
import sqlite3
import sys
import tempfile
import zipfile
import re

from anki.collection import Collection
from anki.generic_pb2 import Empty
from anki.import_export_pb2 import ExportAnkiPackageOptions, ExportLimit
from openpyxl import Workbook

AQUI = os.path.dirname(os.path.abspath(__file__))
TMP = tempfile.mkdtemp(prefix="ankigen-")

# PNG de 1×1 píxel (válido), para la imagen de prueba.
PNG = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
)


def sal(nombre):
    return os.path.join(AQUI, nombre)


def coleccion_nueva(nombre):
    ruta = os.path.join(TMP, nombre + ".anki2")
    col = Collection(ruta)
    return col


def exporta_apkg(col, nombre, legacy):
    """legacy=False → anki21b (zstd, esquema nuevo). legacy=True → collection.anki2."""
    destino = sal(nombre)
    col.export_anki_package(
        out_path=destino,
        options=ExportAnkiPackageOptions(with_scheduling=False, with_deck_configs=False, with_media=True, legacy=legacy),
        limit=ExportLimit(whole_collection=Empty()),
    )
    _repaca_apkg(destino)
    return destino


def _repaca_apkg(ruta):
    """El exportador guarda todo sin comprimir (y el aviso «please update» pesa 51 KB).
    Se reempaqueta: collection.anki21b queda sin comprimir (zstd ya lo está), el resto se deflata."""
    with zipfile.ZipFile(ruta) as z:
        entradas = [(i.filename, z.read(i.filename)) for i in z.infolist()]
    with zipfile.ZipFile(ruta, "w") as z:
        for nombre, datos in entradas:
            tipo = zipfile.ZIP_STORED if nombre in ("collection.anki21b", "media") else zipfile.ZIP_DEFLATED
            z.writestr(zipfile.ZipInfo(nombre), datos, compress_type=tipo)


def exporta_texto(col, nombre):
    destino = sal(nombre)
    col.export_note_csv(
        out_path=destino,
        limit=ExportLimit(whole_collection=Empty()),
        with_html=True,
        with_tags=False,
        with_deck=True,
        with_notetype=True,
        with_guid=False,
    )
    return destino


def nota(col, modelo, did, campos):
    m = col.models.by_name(modelo)
    n = col.new_note(m)
    for k, v in campos.items():
        n[k] = v
    col.add_note(n, did)
    return n


def colección_rica():
    """Mazos, básica, inversa, cloze, submazos, HTML, imagen, IO y texto largo (desborde)."""
    col = coleccion_nueva("rica")
    did_gastro = col.decks.id("Medicina::Gastro")
    did_cardio = col.decks.id("Medicina::Cardio")
    png_path = os.path.join(TMP, "signo.png")
    with open(png_path, "wb") as f:
        f.write(PNG)
    nombre_png = col.media.add_file(png_path)

    nota(col, "Basic", did_gastro, {"Front": "¿Qué es la colecistitis?", "Back": "Inflamación de la vesícula biliar."})
    nota(col, "Basic (and reversed card)", did_gastro, {"Front": "Hipoxia", "Back": "Falta de oxígeno en los tejidos."})
    nota(
        col,
        "Cloze",
        did_cardio,
        {
            "Text": "La {{c1::hipertensión::presión alta}} es un factor de riesgo de {{c2::infarto}}.",
            "Back Extra": "Cloze de prueba.",
        },
    )
    nota(
        col,
        "Basic",
        did_cardio,
        {
            "Front": "Componentes de la <i>cadena</i> CO<sub>2</sub> y m<sup>2</sup>",
            "Back": "<style>p{color:red}</style><ul><li>Primero</li><li>Segundo</li></ul><div>Tercero</div>"
            "Dosis &lt; 5 mg&nbsp;/kg &amp; ya",
        },
    )
    nota(col, "Basic", did_gastro, {"Front": f'<img src="{nombre_png}">', "Back": "Signo de Murphy"})
    nota(
        col,
        "Basic",
        did_gastro,
        {"Front": "Signo de Cullen", "Back": f'<img src="{nombre_png}"> Equimosis periumbilical'},
    )
    nota(
        col,
        "Cloze",
        did_gastro,
        {
            "Text": '<img src="%s"> {{c1::image-occlusion:rect:left=.1:top=.2:width=.3:height=.4:oi=1}}' % nombre_png,
            "Back Extra": "",
        },
    )
    largo = "Texto largo de prueba para forzar páginas de desborde en SQLite. " * 110
    nota(col, "Basic", did_gastro, {"Front": "Texto largo", "Back": largo.strip() + " Fin."})
    return col


def coleccion_3000():  # NO se usa: el exportador real pesa ~175 KB (límite 150 KB); ver sqlite_legacy_p512
    col = coleccion_nueva("tres_mil")
    did = col.decks.id("Medicina::Volumen")
    m = col.models.by_name("Basic")
    for i in range(3000):
        n = col.new_note(m)
        n["Front"] = f"Concepto {i:04d}"
        n["Back"] = f"Definición {i:04d}."
        col.add_note(n, did)
    return col


def xlsx_kahoot_plantilla():
    wb = Workbook()
    ws = wb.active
    ws.title = "Plantilla"
    ws["A1"] = "Instrucciones: no borres el encabezado."
    ws["A2"] = "Máximo 120 caracteres por pregunta."
    ws.append([])
    ws.append([])
    ws.append(
        [
            "Question - max 120 characters",
            "Answer 1 - max 75 characters",
            "Answer 2 - max 75 characters",
            "Answer 3 - max 75 characters",
            "Answer 4 - max 75 characters",
            "Time limit (sec) – max 300",
            "Correct answer(s)",
        ]
    )
    ws.append(["¿Cuál es el antídoto del paracetamol?", "Flumazenil", "N-acetilcisteína", "Naloxona", "Atropina", 20, 2])
    ws.append(["¿Qué vitamina causa escorbuto si falta?", "Vitamina A", "Vitamina C", "Vitamina D", "Vitamina K", 20, 2])
    ws.append(["Elige los signos de meningitis", "Rigidez de nuca", "Ictericia", "Signo de Kernig", "Tos", 30, "1,3"])
    ws.append(["¿Cuál es la fórmula del IMC?", "kg/m", "kg/m²", "m/kg", "kg·m", 20, "kg/m²"])
    p = sal("kahoot_plantilla.xlsx")
    wb.save(p)
    # Celdas de texto en la tabla compartida (t="s"), como las guarda Excel.
    _xlsx_editar(p, _a_compartidas)
    return p


def xlsx_kahoot_reporte():
    wb = Workbook()
    ws = wb.active
    ws.title = "Reporte"
    ws.append(["Kahoot! reporte de la sesión (jugadores inventados)"])
    ws.append([])
    ws.append(["Player", "Question", "Answer 1", "Answer 2", "Answer 3", "Answer 4", "Correct answer(s)", "Points"])
    jugadores = ["Jugadora Ficticia Uno", "Jugador Ficticio Dos", "Persona Inventada Tres"]
    preguntas = [
        ("¿Qué arteria se ocluye en el infarto inferior?", "Coronaria derecha", "Mamaria interna", "Carótida", "Renal", "Coronaria derecha"),
        ("¿Qué hormona baja la glucemia?", "Glucagón", "Insulina", "Cortisol", "Adrenalina", 2),
        ("¿Cuál es el valor normal de la FC en reposo?", "30–50", "60–100", "120–150", "160–200", "2,3"),
    ]
    for j in jugadores:
        for i, (q, a1, a2, a3, a4, c) in enumerate(preguntas):
            ws.append([j, q, a1, a2, a3, a4, c, 1000 - 100 * i])
    hoja2 = wb.create_sheet("Resumen")
    hoja2.append(["Jugador", "Puntos"])
    for j in jugadores:
        hoja2.append([j, 2500])
    p = sal("kahoot_reporte.xlsx")
    wb.save(p)
    # Una celda con fórmula y valor en caché (t="str"), y el resto en línea (inlineStr) como openpyxl.
    _xlsx_editar(p, _celda_str_formula)
    return p


def _xlsx_editar(ruta, fn):
    with zipfile.ZipFile(ruta) as z:
        datos = {n: z.read(n) for n in z.namelist()}
    datos = fn(datos)
    with zipfile.ZipFile(ruta, "w", zipfile.ZIP_DEFLATED) as z:
        for n, b in datos.items():
            z.writestr(n, b)


def _desescapa(t):
    return t.replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", '"').replace("&amp;", "&")


def _escapa(t):
    return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def _a_compartidas(datos):
    """Pasa las celdas inlineStr de todas las hojas a una tabla de cadenas compartida."""
    textos = []
    idx = {}
    hojas = [n for n in datos if re.match(r"xl/worksheets/sheet\d+\.xml$", n)]
    patron = re.compile(r'<c r="([A-Z]+\d+)"( s="\d+")? t="inlineStr"><is><t>([^<]*)</t></is></c>')
    for h in hojas:
        def cambia(m):
            t = _desescapa(m.group(3))
            if t not in idx:
                idx[t] = len(textos)
                textos.append(t)
            return '<c r="%s"%s t="s"><v>%d</v></c>' % (m.group(1), m.group(2) or "", idx[t])
        datos[h] = patron.sub(cambia, datos[h].decode("utf8")).encode("utf8")
    sst = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
           '<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="%d" uniqueCount="%d">'
           % (len(textos), len(textos)))
    sst += "".join("<si><t>%s</t></si>" % _escapa(t) for t in textos) + "</sst>"
    datos["xl/sharedStrings.xml"] = sst.encode("utf8")
    ct = datos["[Content_Types].xml"].decode("utf8")
    ct = ct.replace("</Types>", '<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/></Types>')
    datos["[Content_Types].xml"] = ct.encode("utf8")
    rels = datos["xl/_rels/workbook.xml.rels"].decode("utf8")
    rels = rels.replace("</Relationships>", '<Relationship Id="rIdSST1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/></Relationships>')
    datos["xl/_rels/workbook.xml.rels"] = rels.encode("utf8")
    return datos


def _celda_str_formula(datos):
    """En la hoja «Reporte», la respuesta correcta de la primera pregunta es una fórmula con valor de texto."""
    h = "xl/worksheets/sheet1.xml"
    xml = datos[h].decode("utf8")
    xml, n = re.subn(
        r'<c r="G4"([^>]*)><is><t>Coronaria derecha</t></is></c>',
        r'<c r="G4" t="str"><f>"Coronaria derecha"</f><v>Coronaria derecha</v></c>',
        xml,
    )
    if n != 1:
        raise SystemExit("No se encontró G4 en la hoja Reporte")
    datos[h] = xml.encode("utf8")
    return datos


def xlsx_dos_columnas():
    wb = Workbook()
    ws = wb.active
    ws.title = "Hoja1"
    ws.append(["Pregunta", "Respuesta"])
    ws.append(["¿Qué es la disnea?", "Sensación subjetiva de falta de aire."])
    ws.append(["¿Qué es la ictericia?", "Coloración amarilla por bilirrubina."])
    ws.append(["¿Qué es la poliuria?", "Volumen de orina mayor de lo habitual."])
    p = sal("dos_columnas.xlsx")
    wb.save(p)
    return p


def xlsx_brainscape():
    wb = Workbook()
    ws = wb.active
    ws.title = "Deck"
    ws.append(["Q. Prompt", "Q. Body", "A. Body"])
    ws.append(["Fiebre", "Temperatura mayor de 38 °C", "Respuesta inflamatoria o infección."])
    ws.append(["Epistaxis", None, "Sangrado nasal."])
    ws.append([None, "¿Qué es la hemoptisis?", "Expectoración de sangre desde vías respiratorias."])
    p = sal("brainscape.xlsx")
    wb.save(p)
    return p


def sqlite_legacy_p512(ruta_zip):
    """Esquema legacy con página de 512 bytes y 3 000 notas: árbol de varios niveles."""
    ruta = os.path.join(TMP, "p512.db")
    # 3 000 notas + 3 000 cartas en páginas de 512 bytes: el árbol tiene al menos tres niveles.
    if os.path.exists(ruta):
        os.remove(ruta)
    con = sqlite3.connect(ruta)
    con.execute("PRAGMA page_size=512")
    con.execute("VACUUM")
    con.executescript(
        """
        CREATE TABLE col (id integer primary key, crt integer, mod integer, scm integer, ver integer,
          dty integer, usn integer, ls integer, conf text, models text, decks text, dconf text, tags text);
        CREATE TABLE notes (id integer primary key, guid text, mid integer, mod integer, usn integer,
          tags text, flds text, sfld integer, csum integer, flags integer, data text);
        CREATE TABLE cards (id integer primary key, nid integer, did integer, ord integer, mod integer,
          usn integer, type integer, queue integer, due integer, ivl integer, factor integer, reps integer,
          lapses integer, left integer, odue integer, odid integer, flags integer, data text);
        """
    )
    decks = {"1": {"name": "Default"}, "2": {"name": "Medicina::Volumen"}}
    con.execute("INSERT INTO col VALUES (1,0,0,0,11,0,0,0,'{}','{}',?,'{}','{}')", (json.dumps(decks),))
    base = 1700000000000
    for i in range(3000):
        flds = f"Concepto {i:04d}\x1fDefinición {i:04d}."
        con.execute(
            "INSERT INTO notes VALUES (?,?,?,?,0,'',?,0,0,0,'')",
            (base + i, f"g{i:05d}", 1, 0, flds),
        )
        con.execute(
            "INSERT INTO cards VALUES (?,?,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,'')",
            (base + 100000 + i, base + i),
        )
    con.commit()
    con.close()
    with open(ruta, "rb") as f:
        datos = f.read()
    with zipfile.ZipFile(ruta_zip, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("collection.anki2", datos)
    return len(datos)


def sqlite_legacy_p64k(ruta_zip):
    """Página de 65 536 bytes (en el encabezado se codifica como 1)."""
    ruta = os.path.join(TMP, "p64k.db")
    if os.path.exists(ruta):
        os.remove(ruta)
    con = sqlite3.connect(ruta)
    con.execute("PRAGMA page_size=65536")
    con.execute("VACUUM")
    con.executescript(
        """
        CREATE TABLE col (id integer primary key, crt integer, mod integer, scm integer, ver integer,
          dty integer, usn integer, ls integer, conf text, models text, decks text, dconf text, tags text);
        CREATE TABLE notes (id integer primary key, guid text, mid integer, mod integer, usn integer,
          tags text, flds text, sfld integer, csum integer, flags integer, data text);
        CREATE TABLE cards (id integer primary key, nid integer, did integer, ord integer, mod integer,
          usn integer, type integer, queue integer, due integer, ivl integer, factor integer, reps integer,
          lapses integer, left integer, odue integer, odid integer, flags integer, data text);
        """
    )
    decks = {"1": {"name": "Default"}, "2": {"name": "Medicina::Gastro"}}
    con.execute("INSERT INTO col VALUES (1,0,0,0,11,0,0,0,'{}','{}',?,'{}','{}')", (json.dumps(decks),))
    for i, (f, r) in enumerate([("Pág. grande", "Una sola página de 64 KB."), ("Segunda", "Otra nota.")]):
        con.execute("INSERT INTO notes VALUES (?,?,?,?,0,'',?,0,0,0,'')", (i + 1, f"p{i}", 1, 0, f + "\x1f" + r))
        con.execute("INSERT INTO cards VALUES (?,?,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,'')", (i + 1, i + 1))
    con.commit()
    con.close()
    with open(ruta, "rb") as f:
        datos = f.read()
    with zipfile.ZipFile(ruta_zip, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("collection.anki2", datos)


def main():
    rica = colección_rica()
    exporta_apkg(rica, "rica_nuevo.apkg", legacy=False)
    exporta_apkg(rica, "rica_legacy.apkg", legacy=True)
    exporta_texto(rica, "rica_texto.txt")
    rica.close()

    sqlite_legacy_p512(sal("tres_mil_p512.apkg"))
    sqlite_legacy_p64k(sal("p64k_legacy.apkg"))

    xlsx_kahoot_plantilla()
    xlsx_kahoot_reporte()
    xlsx_dos_columnas()
    xlsx_brainscape()

    total = 0
    for n in sorted(os.listdir(AQUI)):
        if n.endswith(".py") or not os.path.isfile(sal(n)):
            continue
        t = os.path.getsize(sal(n))
        total += t
        print(f"{n:28s} {t:8d} B")
    print(f"TOTAL {total} B")
    if total >= 150 * 1024:
        sys.exit("Los fixtures pasan de 150 KB")
    shutil.rmtree(TMP, ignore_errors=True)


if __name__ == "__main__":
    main()
